import React, { useEffect, useRef, useState } from 'react';
import { theme, Input } from 'antd';
import type { InputProps, InputRef } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import styled from 'styled-components';
import {
  StyledEllipsis,
  StyledActionIconBtn,
} from '~/entrypoints/common/style/Common.styled';

const StyledWrapper = styled.div<{
  $maxWidth?: string | number;
  $fontSize?: string | number;
  $height?: string | number;
}>`
  @layer woootab-legacy {
    height: ${props => `${props.$height || 24}px`};
    display: flex;
    align-items: center;
    max-width: ${props => (props.$maxWidth ? `${props.$maxWidth}px` : '100%')};
    gap: 4px;
    .text-readonly {
      font-size: ${props => props.$fontSize || 14}px;
      ${StyledEllipsis}
    }
    input {
      width: 100%;
    }
  }
`;

type CustomStyleProps = {
  maxWidth?: string | number;
  fontSize?: string | number;
  iconSize?: string | number;
  height?: string | number;
};

export default function EditInput({
  type = 'text',
  value,
  visible = true,
  disabled,
  maxLength = 40,
  maxWidth,
  fontSize = 14,
  iconSize = 16,
  height = 24,
  onValueChange,
  renderReadonly,
  renameIcon,
  renameClassName,
  stopPropagation = true,
  onEditingStatusChange,
  onCompositionStart,
  onCompositionEnd,
  ...otherProps
}: InputProps &
  CustomStyleProps & {
    value: string;
    renderReadonly?: (value: string) => React.ReactNode;
    renameIcon?: React.ReactNode;
    renameClassName?: string;
    visible?: boolean;
    onValueChange?: (value?: string) => unknown;
    onEditingStatusChange?: (status: boolean) => void;
    stopPropagation?: boolean;
  }) {
  const { token } = theme.useToken();
  const { $fmt } = useIntlUtls();
  const inputRef = useRef<InputRef>(null);
  const isComposingRef = useRef(false);
  const pendingBlurRef = useRef(false);
  const committedRef = useRef(false);
  const [innerValue, setInnerValue] = useState(value);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const onFocus = () => {
    setIsEditing(true);
    onEditingStatusChange?.(true);
  };
  const commitValue = () => {
    if (committedRef.current) return;
    committedRef.current = true;
    pendingBlurRef.current = false;
    const newValue = inputRef?.current?.input?.value || '';
    const finish = () => {
      setSaving(false);
      setSaveFailed(false);
      setInnerValue(newValue);
      setIsEditing(false);
      onEditingStatusChange?.(false);
    };
    const failed = () => {
      // The caller reports the storage/API error; keep this draft available for retry.
      committedRef.current = false;
      setSaving(false);
      setSaveFailed(true);
      inputRef.current?.focus();
    };
    try {
      const result = onValueChange?.(newValue);
      if (result instanceof Promise) {
        setSaving(true);
        void result.then(finish, failed);
      } else finish();
    } catch {
      failed();
    }
  };
  const onBlur = () => {
    if (isComposingRef.current) {
      pendingBlurRef.current = true;
      return;
    }
    commitValue();
  };
  const onPressEnter: InputProps['onPressEnter'] = e => {
    // 确认输入法候选的 Enter 不能卸载编辑框，229 覆盖候选结束先于 keydown 的顺序。
    if (
      isComposingRef.current ||
      e.nativeEvent.isComposing ||
      e.nativeEvent.keyCode === 229
    ) {
      return;
    }
    commitValue();
  };
  const handleClick = (e: React.MouseEvent) => {
    stopPropagation && e.stopPropagation();
    if (disabled) return;
    committedRef.current = false;
    setSaveFailed(false);
    isComposingRef.current = false;
    pendingBlurRef.current = false;
    setIsEditing(true);
    onEditingStatusChange?.(true);
    setTimeout(() => {
      inputRef?.current?.focus();
      inputRef?.current?.select(); // 全选文本
    }, 10);
  };

  useEffect(() => {
    setInnerValue(value);
  }, [value]);
  return (
    <StyledWrapper
      className="edit-input-wrapper"
      $maxWidth={maxWidth}
      $fontSize={fontSize}
      $height={height}
    >
      {isEditing ? (
        <Input
          ref={inputRef}
          size="small"
          defaultValue={innerValue}
          maxLength={maxLength}
          variant={isEditing ? 'outlined' : 'borderless'}
          readOnly={!isEditing || saving}
          aria-busy={saving}
          status={saveFailed ? 'error' : undefined}
          draggable={false}
          onFocus={onFocus}
          onBlur={onBlur}
          onPressEnter={onPressEnter}
          onCompositionStart={e => {
            isComposingRef.current = true;
            onCompositionStart?.(e);
          }}
          onCompositionEnd={e => {
            isComposingRef.current = false;
            onCompositionEnd?.(e);
            if (pendingBlurRef.current) commitValue();
          }}
          {...otherProps}
        />
      ) : (
        <>
          {renderReadonly ? (
            renderReadonly(innerValue)
          ) : (
            <span className="text-readonly" title={innerValue}>
              {innerValue}
            </span>
          )}
          {visible && (
            <StyledActionIconBtn
              as="button"
              type="button"
              className={`rename-button ${renameClassName || ''}`}
              aria-label={$fmt('common.edit')}
              $size={iconSize}
              $hoverColor={token.colorPrimaryHover}
              title={$fmt('common.edit')}
              disabled={disabled}
              onClick={handleClick}
            >
              {renameIcon || <EditOutlined />}
            </StyledActionIconBtn>
          )}
        </>
      )}
    </StyledWrapper>
  );
}
