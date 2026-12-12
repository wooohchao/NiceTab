import type { SVGProps } from 'react';

const icons = {
  'header-search': 'header-search',
  'header-sync': 'header-sync',
  'header-settings': 'header-settings',
  'header-more': 'header-more',
  open: 'open',
  grid: 'grid',
  bookmark: 'bookmark',
  camera: 'camera',
  import: 'import',
  trash: 'trash',
  windows: 'windows',
  folder: 'folder',
  more: 'more',
  'plus-square': 'row-plus',
  plus: 'row-plus',
  search: 'row-search',
  'search-input': 'search',
  sort: 'row-sort',
  panel: 'panel',
  list: 'row-list',
  star: 'row-star',
  edit: 'edit',
  lock: 'lock',
  unlock: 'unlock',
  chevron: 'chevron',
  back: 'row-back',
  settings: 'settings',
  sync: 'sync',
  help: 'help',
  cloud: 'cloud',
  clock: 'clock',
  inbox: 'inbox',
  pin: 'pin',
  globe: 'globe',
  close: 'close',
} as const;

/** Geometric glyphs from the frozen workbench, with square drawing bounds. */
export default function WorkbenchIcon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      className={`icon workbench-icon ${props.className || ''}`}
    >
      {name === 'plus-square' ? (
        <>
          <rect
            x="2.1"
            y="2.1"
            width="19.8"
            height="19.8"
            rx="4"
            fill="var(--purple)"
            stroke="none"
          />
          <path d="M12 7v10M7 12h10" stroke="#fff" />
        </>
      ) : (
        <use href={`/opendesign/icons.svg#i-${icons[name]}`} />
      )}
    </svg>
  );
}
