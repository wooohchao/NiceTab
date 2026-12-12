// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  dropTargetForElements,
  monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import type { DragData } from '~/entrypoints/common/components/DndComponent';
import CardDropGrid, { getCardDropIndex } from '../CardDropGrid';

const { targets, monitors } = vi.hoisted(() => ({
  targets: [] as Parameters<typeof dropTargetForElements>[0][],
  monitors: [] as Parameters<typeof monitorForElements>[0][],
}));
vi.mock('@atlaskit/pragmatic-drag-and-drop/element/adapter', () => ({
  dropTargetForElements: (options: Parameters<typeof dropTargetForElements>[0]) => {
    targets.push(options);
    return () => {};
  },
  monitorForElements: (options: Parameters<typeof monitorForElements>[0]) => {
    monitors.push(options);
    return () => {};
  },
}));
afterEach(() => {
  cleanup();
  targets.length = 0;
  monitors.length = 0;
  vi.unstubAllGlobals();
});

const input = {
  clientX: 20,
  clientY: 20,
  pageX: 20,
  pageY: 20,
  button: 0,
  buttons: 1,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
};
const location = {
  initial: { input, dropTargets: [] },
  previous: { dropTargets: [] },
  current: { input, dropTargets: [] },
};

describe('卡片拖放', () => {
  const geometry = {
    left: 0,
    top: 0,
    width: 200,
    height: 72,
    columnGap: 12,
    rowGap: 12,
    columns: 3,
    count: 7,
  };
  it('同组向后跨行拖动，插入位置沿用原数组删除前的索引', () => {
    expect(getCardDropIndex({ ...geometry, sourceIndex: 0, x: 80, y: 120 })).toBe(4);
  });
  it('跨组落在卡片左右半边时分别前插、后插，行末和末尾留空也可落下', () => {
    expect(getCardDropIndex({ ...geometry, x: 20, y: 20 })).toBe(0);
    expect(getCardDropIndex({ ...geometry, x: 180, y: 20 })).toBe(1);
    expect(getCardDropIndex({ ...geometry, x: 900, y: 20 })).toBe(3);
    expect(getCardDropIndex({ ...geometry, x: 500, y: 200 })).toBe(7);
  });
  it('空分组和单行列表使用相同的插入规则', () => {
    expect(getCardDropIndex({ ...geometry, count: 0, x: 90, y: 30 })).toBe(0);
    expect(
      getCardDropIndex({ ...geometry, columns: 1, sourceIndex: 3, x: 90, y: 30 }),
    ).toBe(0);
  });
  it('锁定目标拒绝落下，并隔离原生书签和保存列表的数据', () => {
    const key = Symbol('cards');
    render(
      <CardDropGrid<DragData>
        dndKey={key}
        data={{ index: 0 }}
        canDrop={source => source.groupId !== 'locked'}
        onDrop={vi.fn()}
      >
        <div />
      </CardDropGrid>,
    );
    const canDrop = targets[0].canDrop!;
    const payload = (dndKey: symbol, groupId: string): Parameters<typeof canDrop>[0] => ({
      source: {
        element: document.createElement('div'),
        dragHandle: null,
        data: { dndKey, groupId },
      },
      input,
      element: targets[0].element,
    });
    expect(canDrop(payload(key, 'locked'))).toBe(false);
    expect(canDrop(payload(Symbol('bookmarks'), 'normal'))).toBe(false);
    expect(canDrop(payload(key, 'normal'))).toBe(true);
  });
  it('取消拖动清除占位并恢复原卡片，取消操作不写入数据', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const key = Symbol('cards'),
      onDrop = vi.fn();
    const { container } = render(
      <CardDropGrid dndKey={key} data={{ index: 0, groupId: 'a' }} onDrop={onDrop}>
        <div style={{ display: 'grid', gridTemplateColumns: '200px 200px' }}>
          <div data-card-drag-item="">
            <div>Alpha</div>
          </div>
          <div data-card-drag-item="">
            <div>Beta</div>
          </div>
        </div>
      </CardDropGrid>,
    );
    const element = container.querySelector('[data-card-drag-item]') as HTMLElement;
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 200, 72),
    );
    const source = {
      element,
      dragHandle: null,
      data: { dndKey: key, index: 0, groupId: 'a' },
    };
    monitors[0].onDragStart!({ source, location });
    expect(container.querySelector('.card-drop-placeholder')?.textContent).toBe('Alpha');
    expect(element.style.opacity).toBe('0');
    monitors[0].onDrop!({ source, location });
    expect(container.querySelector('.card-drop-placeholder')).toBeNull();
    expect(element.getAttribute('style')).toBe('');
    expect(onDrop).not.toHaveBeenCalled();
  });
});
