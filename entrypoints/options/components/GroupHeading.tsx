import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { bindGroupDrag, type GroupReorder } from './groupDrag';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import WorkbenchIcon from './WorkbenchIcon';

type GroupHeadingProps = {
  reorder?: GroupReorder;
  className: string;
  name: string;
  collapsed: boolean;
  onToggle: () => void;
  onOpen?: () => void;
  children: ReactNode;
};

export default function GroupHeading({
  className,
  name,
  collapsed,
  reorder,
  onToggle,
  onOpen,
  children,
}: GroupHeadingProps) {
  const { $fmt } = useIntlUtls();
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const showActions = phase === 'open';
  const trigger = useRef<HTMLButtonElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const actionsId = useId();
  const label = `${$fmt('common.actions')}: ${name}`;

  useEffect(() => {
    const button = trigger.current;
    if (button && reorder) return bindGroupDrag(button, reorder, name);
  }, [reorder, name]);

  // 收起时立即停止交互，等实际过渡结束再卸载。减弱动态效果时直接卸载。
  useLayoutEffect(() => {
    const row = actions.current;
    if (!row) return;
    row.inert = !showActions;
    if (showActions) return;
    const transition = row.getAnimations?.()[0];
    if (!transition) {
      setPhase('closed');
      return;
    }
    const finish = () => setPhase('closed');
    transition.addEventListener('finish', finish);
    transition.addEventListener('cancel', finish);
    return () => {
      transition.removeEventListener('finish', finish);
      transition.removeEventListener('cancel', finish);
    };
  }, [showActions]);

  useEffect(() => {
    if (!showActions) return;
    // 等点击目标确定后再收起，避免下方卡片在按下鼠标时移位。
    function closeOutside(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      if (
        trigger.current?.contains(event.target) ||
        actions.current?.contains(event.target)
      )
        return;
      if (!event.target.closest('.workbench-action-menu')) setPhase('closing');
    }
    document.addEventListener('click', closeOutside, true);
    return () => document.removeEventListener('click', closeOutside, true);
  }, [showActions]);

  return (
    <>
      <div
        className={`group-heading ${className}`}
        onClick={event => {
          if (!event.defaultPrevented && !(event.target as Element).closest('button'))
            onOpen?.();
        }}
      >
        <div className="group-identity">
          <button
            type="button"
            className="group-collapse"
            aria-expanded={!collapsed}
            aria-label={`${$fmt(collapsed ? 'common.expand' : 'common.collapse')} ${name}`}
            onClick={onToggle}
          >
            <WorkbenchIcon name="chevron" />
          </button>
          <button
            ref={trigger}
            type="button"
            className="group-action-trigger"
            aria-label={label}
            title={label}
            aria-expanded={showActions}
            aria-controls={showActions ? actionsId : undefined}
            onClick={() => setPhase(showActions ? 'closing' : 'open')}
          >
            <WorkbenchIcon name="folder" className="group-folder-icon" />
          </button>
          <button
            type="button"
            className="group-toggle"
            aria-label={`${$fmt('workspace.openGroup')} ${name}`}
            disabled={!onOpen}
            onClick={onOpen}
            title={name}
          >
            <h2>{name}</h2>
          </button>
        </div>
      </div>
      {phase !== 'closed' && (
        <div
          ref={actions}
          id={actionsId}
          className="group-action-row"
          data-expanded={showActions}
          role="group"
          aria-label={label}
        >
          <div className="group-action-strip">{children}</div>
        </div>
      )}
    </>
  );
}
