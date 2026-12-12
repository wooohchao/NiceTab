// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import DndComponent from '../DndComponent';

const { targets } = vi.hoisted(() => ({
  targets: [] as Parameters<typeof dropTargetForElements>[0][],
}));
vi.mock('@atlaskit/pragmatic-drag-and-drop/element/adapter', () => ({
  draggable: () => () => {},
  dropTargetForElements: (options: Parameters<typeof dropTargetForElements>[0]) => {
    targets.push(options);
    return () => {};
  },
}));
vi.mock('~/entrypoints/common/hooks/global', () => ({
  eventEmitter: { emit: vi.fn() },
  useIntlUtls: () => ({ $fmt: (key: string) => key }),
}));
vi.mock('~/entrypoints/common/utils', () => ({
  classNames: (...values: unknown[]) => values.filter(Boolean).join(' '),
}));

afterEach(() => {
  cleanup();
  targets.length = 0;
  vi.restoreAllMocks();
});

describe('卡片网格拖放位置', () => {
  it.each([
    ['horizontal', 10, 30, 6],
    ['horizontal', 190, 30, 7],
    ['vertical', 100, 5, 6],
    ['vertical', 100, 55, 7],
  ] as const)('%s 在 (%s, %s) 处放下时插入位置为 %s', (axis, x, y, targetIndex) => {
    const key = Symbol('tabs');
    const onDrop = vi.fn();
    render(
      <DndComponent
        axis={axis}
        dndKey={key}
        canDrag
        mainField="tabId"
        data={{ index: 6, tabId: 'target', groupId: 'g', dndKey: key }}
        onDrop={onDrop}
      >
        <div>Target</div>
      </DndComponent>,
    );
    const target = targets[0];
    vi.spyOn(target.element, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 200, 60),
    );
    const input = {
      clientX: x,
      clientY: y,
      pageX: x,
      pageY: y,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      button: 0,
      buttons: 1,
    };
    const source = {
      element: document.createElement('div'),
      dragHandle: null,
      data: { index: 0, tabId: 'source', groupId: 'g', dndKey: key },
    };
    const data = target.getData!({ element: target.element, source, input });
    const self = {
      element: target.element,
      data,
      dropEffect: 'move' as const,
      isActiveDueToStickiness: false,
    };
    target.onDrop!({
      source,
      self,
      location: {
        initial: { input, dropTargets: [] },
        previous: { dropTargets: [] },
        current: { input, dropTargets: [self] },
      },
    });
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(onDrop).toHaveBeenCalledWith(
      expect.objectContaining({ sourceIndex: 0, targetIndex }),
    );
  });
});
