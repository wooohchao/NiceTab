import { Button } from 'antd';
import styled from 'styled-components';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import WorkbenchIcon from '~/entrypoints/options/components/WorkbenchIcon';
import { useWorkbenchNavigation } from './WorkbenchNavigation';

const BackButton = styled(Button)`
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  min-width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 8px;
  border: 0;
  background: transparent;
  color: var(--muted);
  .nicetab-btn-icon {
    display: contents;
  }
  &.popup-icon-button {
    width: 32px;
    min-width: 32px;
    height: 32px;
    min-height: 32px;
    padding: 6px;
  }
  &:disabled {
    color: var(--muted);
    opacity: 0.32;
  }
`;

/** Local parent navigation takes priority over the workbench's route history. */
export default function WorkbenchBackButton({
  onBack,
  disabled,
  className = '',
}: {
  onBack?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const { $fmt } = useIntlUtls();
  const navigation = useWorkbenchNavigation();
  return (
    <BackButton
      type="text"
      className={`workbench-back icon-btn ${className}`}
      icon={<WorkbenchIcon name="back" />}
      aria-label={$fmt('common.back')}
      title={$fmt('common.back')}
      disabled={disabled || (!onBack && !navigation.canGoBack)}
      onClick={onBack || navigation.goBack}
    />
  );
}
