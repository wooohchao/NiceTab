import type { ReactNode, KeyboardEvent } from 'react';

export interface WorkbenchSidebarItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  count?: number;
}

/** Frozen prototype navigation; callers retain their existing route and filter state. */
export default function WorkbenchSidebarNav({
  items,
  selectedKey,
  onSelect,
}: {
  items: WorkbenchSidebarItem[];
  selectedKey: string;
  onSelect: (key: string) => void;
}) {
  const navigate = (event: KeyboardEvent<HTMLElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const buttons = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    ];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? buttons.length - 1
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
            buttons.length;
    event.preventDefault();
    buttons[next]?.focus();
  };
  return (
    <nav
      className="admin-side-nav"
      role="menu"
      aria-orientation="vertical"
      onKeyDown={navigate}
    >
      {items.map(item => (
        <button
          key={item.key}
          type="button"
          role="menuitem"
          className={`admin-side-link ${selectedKey === item.key ? 'active' : ''}`}
          aria-current={selectedKey === item.key ? 'page' : undefined}
          onClick={() => onSelect(item.key)}
        >
          {item.icon}
          <span>{item.label}</span>
          {item.count !== undefined && <span className="side-count">{item.count}</span>}
        </button>
      ))}
    </nav>
  );
}
