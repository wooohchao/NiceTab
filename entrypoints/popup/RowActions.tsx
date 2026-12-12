import {
  CloseOutlined,
  CoffeeOutlined,
  PictureOutlined,
  RightOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import { StyledRowActions } from './App.styled';

interface RowActionsProps {
  onChangeIcon?: () => void;
  onToggle?: () => void;
  expanded?: boolean;
  iconDisabled?: boolean;
  onDiscard: () => void;
  discardDisabled?: boolean;
  onRemove: () => void;
}

export default function RowActions({
  onChangeIcon,
  onToggle,
  expanded,
  iconDisabled,
  onDiscard,
  discardDisabled,
  onRemove,
}: RowActionsProps) {
  const { $fmt } = useIntlUtls();
  return (
    <StyledRowActions
      className="popup-row-actions"
      onClick={event => event.stopPropagation()}
    >
      {onChangeIcon ? (
        <button
          type="button"
          className="row-change-icon popup-icon-button"
          title={$fmt(iconDisabled ? 'siteIcons.unsupported' : 'siteIcons.change')}
          aria-label={$fmt('siteIcons.change')}
          disabled={iconDisabled}
          onClick={onChangeIcon}
        >
          <PictureOutlined />
        </button>
      ) : onToggle ? (
        <button
          type="button"
          className="row-collapse popup-icon-button popup-collapse"
          title={$fmt(expanded ? 'common.collapse' : 'common.expand')}
          aria-label={$fmt(expanded ? 'common.collapse' : 'common.expand')}
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {expanded ? <DownOutlined /> : <RightOutlined />}
        </button>
      ) : (
        <span aria-hidden="true" className="action-placeholder" />
      )}
      <button
        type="button"
        className="row-discard popup-icon-button"
        title={$fmt('common.hibernate')}
        aria-label={$fmt('common.hibernate')}
        disabled={discardDisabled}
        onClick={onDiscard}
      >
        <CoffeeOutlined />
      </button>
      <button
        type="button"
        className="row-remove popup-icon-button"
        title={$fmt('common.remove')}
        aria-label={$fmt('common.remove')}
        onClick={onRemove}
      >
        <CloseOutlined />
      </button>
    </StyledRowActions>
  );
}
