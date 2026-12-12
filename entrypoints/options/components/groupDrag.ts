import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import {
  draggable,
  dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/element/set-custom-native-drag-preview';

const groupDragKey = Symbol('workbench-group');

export type GroupReorder = {
  id: string;
  parentId: string;
  index: number;
  canDrag?: boolean;
  onDrop: (sourceId: string, after: boolean) => void;
};

const groupSelector = '.group-section, .bookmark-section';

// 分组高度不同。只移动内容，外层命中区域保持不变，避免让位后反复切换落点。
function previewPosition(source: HTMLElement, target: HTMLElement, after: boolean) {
  const list = target.closest('#groups, .bookmark-content')!;
  const start = source.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const distance = start.height + parseFloat(getComputedStyle(source).marginBottom);
  const shifted: HTMLElement[] = [];
  const move = (section: HTMLElement, offset: number) => {
    section.style.setProperty('--group-offset', `${offset}px`);
    section.classList.add('group-shifting');
    shifted.push(section);
  };
  const sections = [...list.querySelectorAll<HTMLElement>(groupSelector)];
  const from = sections.indexOf(source);
  const to = sections.indexOf(target);
  const between = after ? sections.slice(from + 1, to + 1) : sections.slice(to, from);
  between.forEach(section => move(section, after ? -distance : distance));
  move(source, after ? end.bottom - start.bottom : end.top - start.top);
  return () => {
    shifted.forEach(section => {
      section.style.removeProperty('--group-offset');
      section.classList.remove('group-shifting');
    });
  };
}

export function bindGroupDrag(button: HTMLElement, reorder: GroupReorder, name: string) {
  const section = button.closest<HTMLElement>(groupSelector)!;
  const { id, parentId, index, canDrag = true, onDrop } = reorder;
  let reset: (() => void) | undefined;
  const clear = () => {
    reset?.();
    reset = undefined;
  };
  const finish = () => section.classList.remove('group-dragging');
  return combine(
    canDrag
      ? draggable({
          element: button,
          getInitialData: () => ({ dndKey: groupDragKey, id, parentId, index, section }),
          onGenerateDragPreview: ({ nativeSetDragImage }) =>
            setCustomNativeDragPreview({
              nativeSetDragImage,
              render({ container }) {
                const badge = document.createElement('div');
                badge.className = 'group-drag-badge';
                badge.append(button.querySelector('svg')!.cloneNode(true), name);
                container.appendChild(badge);
              },
            }),
          onDragStart: () => section.classList.add('group-dragging'),
          onDrop: finish,
        })
      : () => {},
    dropTargetForElements({
      element: section,
      canDrop: ({ source: { data } }) =>
        data.dndKey === groupDragKey && data.parentId === parentId && data.id !== id,
      getData: ({ source }) => ({ after: Number(source.data.index) < index }),
      onDragEnter: ({ source, self }) => {
        reset = previewPosition(
          source.data.section as HTMLElement,
          section,
          Boolean(self.data.after),
        );
      },
      onDragLeave: clear,
      onDrop: ({ source, self }) => {
        clear();
        onDrop(String(source.data.id), Boolean(self.data.after));
      },
    }),
    clear,
    finish,
  );
}
