import { useEffect, useRef, type ReactElement } from 'react';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import {
  dropTargetForElements,
  monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import type { DragData } from '~/entrypoints/common/components/DndComponent';

/** Stable grid slots prevent the placeholder from chasing cards as they move. */
export function getCardDropIndex({
  x,
  y,
  left,
  top,
  width,
  height,
  columnGap,
  rowGap,
  columns,
  count,
  sourceIndex,
}: {
  x: number;
  y: number;
  left: number;
  top: number;
  width: number;
  height: number;
  columnGap: number;
  rowGap: number;
  columns: number;
  count: number;
  sourceIndex?: number;
}) {
  const row = Math.max(0, Math.floor((y - top) / (height + rowGap)));
  const column = Math.max(
    0,
    Math.min(columns - 1, Math.floor((x - left) / (width + columnGap))),
  );
  const after =
    sourceIndex === undefined && x - left - column * (width + columnGap) > width / 2;
  const slot = Math.min(
    count - (sourceIndex === undefined ? 0 : 1),
    row * columns + column + (after ? 1 : 0),
  );
  return sourceIndex !== undefined && slot > sourceIndex ? slot + 1 : slot;
}

/** Only card collections use this live placeholder; tree and settings drag stay unchanged. */
export default function CardDropGrid<T extends DragData>({
  dndKey,
  data,
  canDrop = true,
  onDrop,
  children,
}: {
  dndKey: symbol;
  data: Pick<T, 'index' | 'groupId' | 'dndKey'>;
  canDrop?: boolean | ((source: T) => boolean);
  onDrop: (args: {
    sourceData: T;
    targetData: T;
    sourceIndex: number;
    targetIndex: number;
  }) => void;
  children: ReactElement;
}) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef({ data, canDrop, onDrop });
  latest.current = { data, canDrop, onDrop };
  const suppressClick = useRef(false);

  useEffect(() => {
    const grid = root.current?.firstElementChild as HTMLElement | null;
    if (!grid) return;
    let cards: HTMLElement[] = [];
    let sourceElement: HTMLElement | undefined;
    let draggedElement: HTMLElement;
    let geometry: {
      width: number;
      height: number;
      columnGap: number;
      rowGap: number;
      columns: number;
    };
    let sourceIndex: number | undefined;
    let slot: number | null = null;
    let placeholder: HTMLElement | undefined;
    const styles = new Map<HTMLElement, string>();
    const animations = new Map<HTMLElement, Animation>();
    const remember = (element: HTMLElement) => {
      if (!styles.has(element)) styles.set(element, element.style.cssText);
    };
    const arrange = (index: number | null) => {
      if (index === slot) return;
      const positions = new Map(cards.map(card => [card, card.getBoundingClientRect()]));
      animations.forEach(animation => animation.cancel());
      animations.clear();
      slot = index;
      const visible = cards.filter(card => card !== sourceElement);
      const insertion =
        index !== null && sourceIndex !== undefined && index > sourceIndex
          ? index - 1
          : index;
      visible.forEach((card, i) => {
        remember(card);
        card.style.order = String(insertion !== null && i >= insertion ? i + 1 : i);
      });
      if (index === null) placeholder?.remove();
      else {
        if (!placeholder) {
          placeholder = document.createElement('div');
          placeholder.className = 'card-drop-placeholder';
          placeholder.setAttribute('aria-hidden', 'true');
          placeholder.setAttribute('inert', '');
          const preview = draggedElement.firstElementChild?.cloneNode(true) as
            | HTMLElement
            | undefined;
          if (preview) {
            preview.classList.add('card-drop-preview');
            [preview, ...preview.querySelectorAll('[id]')].forEach(node =>
              node.removeAttribute('id'),
            );
            placeholder.appendChild(preview);
          }
          placeholder.style.height = `${geometry.height}px`;
        }
        placeholder.style.order = String(insertion);
        grid.appendChild(placeholder);
      }
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        visible.forEach(card => {
          const before = positions.get(card)!;
          const after = card.getBoundingClientRect();
          if (before.x !== after.x || before.y !== after.y) {
            animations.set(
              card,
              card.animate(
                [
                  {
                    transform: `translate(${before.x - after.x}px, ${before.y - after.y}px)`,
                  },
                  { transform: 'translate(0, 0)' },
                ],
                { duration: 140, easing: 'ease-out' },
              ),
            );
          }
        });
      }
    };
    const reset = () => {
      animations.forEach(animation => animation.cancel());
      animations.clear();
      placeholder?.remove();
      placeholder = undefined;
      styles.forEach((style, element) => {
        element.style.cssText = style;
      });
      styles.clear();
      grid.classList.remove('card-grid-dragging');
      slot = null;
    };
    const allowed = (source: T) => {
      const permission = latest.current.canDrop;
      return (
        source.dndKey === dndKey &&
        (typeof permission === 'function' ? permission(source) : permission)
      );
    };
    const start = (source: {
      element: HTMLElement;
      data: Record<string | symbol, unknown>;
    }) => {
      reset();
      draggedElement = source.element;
      cards = [...grid.children].filter(child =>
        child.hasAttribute('data-card-drag-item'),
      ) as HTMLElement[];
      const first =
        cards[0]?.getBoundingClientRect() || source.element.getBoundingClientRect();
      const style = getComputedStyle(grid);
      geometry = {
        width: first.width,
        height: first.height,
        columnGap: parseFloat(style.columnGap) || 0,
        rowGap: parseFloat(style.rowGap) || 0,
        columns: style.gridTemplateColumns.split(' ').length,
      };
      sourceElement = cards.includes(source.element) ? source.element : undefined;
      sourceIndex = sourceElement ? cards.indexOf(sourceElement) : undefined;
      grid.classList.add('card-grid-dragging');
      if (sourceElement) {
        remember(sourceElement);
        Object.assign(sourceElement.style, {
          position: 'absolute',
          width: `${first.width}px`,
          height: `${first.height}px`,
          opacity: '0',
          pointerEvents: 'none',
        });
        arrange(sourceIndex!);
      }
    };
    const indexAt = (input: { clientX: number; clientY: number }) => {
      const bounds = grid.getBoundingClientRect();
      return getCardDropIndex({
        ...geometry,
        x: input.clientX,
        y: input.clientY,
        left: bounds.left,
        top: bounds.top,
        count: cards.length,
        sourceIndex,
      });
    };
    const cleanup = combine(
      monitorForElements({
        canMonitor: ({ source }) => source.data.dndKey === dndKey,
        onDragStart: ({ source }) => {
          suppressClick.current = true;
          start(source);
        },
        onDrop: () => {
          reset();
          // The release click belongs to the drag, not the card's Open action.
          setTimeout(() => {
            suppressClick.current = false;
          }, 0);
        },
      }),
      dropTargetForElements({
        element: grid,
        canDrop: ({ source }) => allowed(source.data as T),
        getData: ({ input }) => ({
          ...latest.current.data,
          index: geometry ? indexAt(input) : 0,
        }),
        onDragEnter: ({ location }) => arrange(indexAt(location.current.input)),
        onDrag: ({ location }) => arrange(indexAt(location.current.input)),
        onDragLeave: () => arrange(null),
        onDrop: ({ source, self, location }) => {
          if (location.current.dropTargets[0]?.element !== grid) return;
          latest.current.onDrop({
            sourceData: source.data as T,
            targetData: self.data as T,
            sourceIndex: Number(source.data.index),
            targetIndex: Number(self.data.index),
          });
        },
      }),
    );
    return () => {
      cleanup();
      reset();
    };
  }, [dndKey]);

  return (
    <div
      ref={root}
      className="card-drop-zone"
      onClickCapture={event => {
        if (suppressClick.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {children}
    </div>
  );
}
