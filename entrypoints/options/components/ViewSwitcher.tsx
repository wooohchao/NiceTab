import WorkbenchIcon from './WorkbenchIcon';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
export default function ViewSwitcher({
  value,
  onChange,
}: {
  value: 'grid' | 'list';
  onChange: (view: 'grid' | 'list') => void;
}) {
  const { $fmt } = useIntlUtls();
  return (
    <div className="workspace-view-switch view-switch">
      {(['grid', 'list'] as const).map(view => (
        <button
          type="button"
          key={view}
          className={`workspace-row-control icon-btn ${value === view ? 'active' : ''}`}
          aria-label={$fmt(view === 'grid' ? 'workspace.gridView' : 'workspace.listView')}
          aria-pressed={value === view}
          onClick={() => onChange(view)}
        >
          <WorkbenchIcon name={view === 'grid' ? 'grid' : 'list'} />
        </button>
      ))}
    </div>
  );
}
