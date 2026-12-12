import WorkbenchIcon from './WorkbenchIcon';

export function SidebarStatus({
  icon,
  locked,
  starred,
}: {
  icon: 'grid' | 'folder' | 'inbox';
  locked: boolean;
  starred: boolean;
}) {
  return (
    <span className="sidebar-status" aria-hidden="true">
      {locked && <WorkbenchIcon name="lock" className="status-lock" />}
      {starred && <WorkbenchIcon name="star" className="status-star" />}
      {!locked && !starred && <WorkbenchIcon name={icon} />}
    </span>
  );
}

export default function SidebarToggle({
  kind,
  active,
  label,
  name,
  disabled,
  onToggle,
}: {
  kind: 'lock' | 'star';
  active: boolean;
  label: string;
  name: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={`sidebar-toggle sidebar-${kind}`}
      title={label}
      aria-label={`${label}: ${name}`}
      aria-pressed={active}
      disabled={disabled}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
      }}
      onClick={event => {
        event.stopPropagation();
        onToggle();
      }}
    >
      <WorkbenchIcon name={kind === 'lock' && !active ? 'unlock' : kind} />
    </button>
  );
}
