import { useEffect, useRef, useState } from 'react';
import { Alert, Button, theme } from 'antd';
import {
  FolderOpenOutlined,
  FileOutlined,
  CheckSquareOutlined,
  AppstoreOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CopyOutlined,
  LayoutOutlined,
  BlockOutlined,
} from '@ant-design/icons';
import styled from 'styled-components';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import type { ContextSendScope } from '~/entrypoints/common/contextSend';
import {
  SEND_RECENT_SCOPE,
  type RecentGroupPicker,
} from '~/entrypoints/common/recentGroupPicker';

const icons = {
  page: FileOutlined,
  selected: CheckSquareOutlined,
  group: AppstoreOutlined,
  other: CopyOutlined,
  left: ArrowLeftOutlined,
  right: ArrowRightOutlined,
  window: LayoutOutlined,
  allWindows: BlockOutlined,
} satisfies Record<ContextSendScope, typeof FileOutlined>;

const Panel = styled.main`
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  padding: 16px;
  box-sizing: border-box;
  font-size: 14px;
  header,
  footer,
  .scope-button {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  header {
    padding: 12px;
    border-radius: 14px;
  }
  .folder {
    padding: 10px;
    border-radius: 11px;
    font-size: 21px;
    color: #fff;
    background: #673ab7;
  }
  .details {
    min-width: 0;
  }
  h1,
  .source,
  .category {
    margin: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .category,
  .source,
  footer {
    font-size: 12px;
  }
  h1 {
    font-size: 18px;
    font-weight: 600;
    line-height: 26px;
  }
  .source {
    margin: 10px 2px 14px;
  }
  .scope-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .scope-button {
    min-height: 44px;
    height: auto;
    border-radius: 10px;
    padding: 8px 12px;
    white-space: normal;
    text-align: start;
    box-shadow: none;
  }
  .scope-button:not(:disabled) .anticon {
    color: var(--accent);
  }
  .scope-button:not(:disabled):hover {
    background: var(--tint);
  }
  .scope-button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
  .count {
    margin-inline-start: auto;
    padding: 1px 6px;
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    border-radius: 6px;
  }
  footer {
    margin-top: 12px;
    justify-content: space-between;
  }
  @media (max-width: 370px) {
    .scope-list {
      grid-template-columns: 1fr;
    }
  }
`;

export default function RecentGroupActions({
  data,
  close,
}: {
  data: RecentGroupPicker;
  close: () => void;
}) {
  const { $fmt } = useIntlUtls();
  const { token } = theme.useToken();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const dialog = panel.current?.closest('dialog');
    const cancel = (event: Event) => {
      event.preventDefault();
      if (!sending.current) close();
    };
    dialog?.addEventListener('cancel', cancel);
    return () => dialog?.removeEventListener('cancel', cancel);
  }, [close]);
  const send = async (scope: ContextSendScope) => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError(false);
    try {
      const saved = await browser.runtime.sendMessage({
        type: SEND_RECENT_SCOPE,
        target: data.target,
        scope,
      });
      if (saved === true) {
        close();
        return;
      }
    } catch {
      // 扩展重新加载或请求失败时保留选择框。
    }
    sending.current = false;
    setBusy(false);
    setError(true);
  };
  const muted = { color: token.colorTextSecondary };
  const style = {
    color: token.colorText,
    background: token.colorBgContainer,
    '--accent': token.colorPrimary,
    '--tint': token.colorPrimaryBg,
  };
  return (
    <Panel ref={panel} style={style}>
      <header
        style={{
          background: `linear-gradient(110deg, ${token.colorPrimaryBg}, ${token.colorFillQuaternary})`,
        }}
      >
        <FolderOpenOutlined className="folder" aria-hidden />
        <div className="details">
          <div className="category" style={muted}>
            {$fmt('common.sendTo')} · {data.tagName}
          </div>
          <h1 title={data.groupName}>{data.groupName || $fmt('common.sendTabs')}</h1>
        </div>
      </header>
      <p className="source" style={muted} title={data.sourceTitle}>
        {$fmt('common.recentGroupSource')} · {data.sourceTitle}
      </p>
      {error && (
        <Alert
          role="alert"
          type="error"
          showIcon
          message={$fmt('common.recentGroupSendFailed')}
        />
      )}
      <div className="scope-list" role="group" aria-label={$fmt('common.actions')}>
        {(Object.keys(icons) as ContextSendScope[]).map(scope => {
          const action = data.actions.find(item => item.scope === scope);
          if (!action) return null;
          const Icon = icons[scope];
          return (
            <Button
              key={scope}
              className="scope-button"
              disabled={busy || !action.count}
              onClick={() => void send(scope)}
            >
              <Icon aria-hidden />
              <span>{$fmt(`common.recentScope.${scope}`)}</span>
              <span className="count" style={{ background: token.colorFillTertiary }}>
                {action.count}
              </span>
            </Button>
          );
        })}
      </div>
      <footer style={muted}>
        <span>{$fmt('common.recentGroupActionHint')}</span>
        <Button type="text" disabled={busy} onClick={close}>
          {$fmt('common.close')} · Esc
        </Button>
      </footer>
    </Panel>
  );
}
