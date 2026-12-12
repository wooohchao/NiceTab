// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import type { ContextType, PropsWithChildren } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GlobalContext } from '~/entrypoints/common/hooks/global';
import { enUS } from '~/entrypoints/common/locale/modules';
import { settingsUtils } from '~/entrypoints/common/storage';
import { ENUM_SETTINGS_PROPS } from '~/entrypoints/common/constants';
import TabGroup from '../TabGroup';

const { openSaved } = vi.hoisted(() => ({ openSaved: vi.fn() }));
vi.mock('~/entrypoints/common/components/OpenModeMenu', async original => ({
  ...(await original<typeof import('~/entrypoints/common/components/OpenModeMenu')>()),
  useOpenSavedTabs: () => openSaved,
}));
vi.mock('~/entrypoints/common/storage', () => ({
  settingsUtils: { settings: {} },
  tabListUtils: { copyLinks: vi.fn(() => ''), getInitialTabGroup: vi.fn(() => ({})) },
}));
vi.mock('../hooks/treeData', async () => {
  const { createContext } = await import('react');
  return { HomeContext: createContext({ treeDataHook: {} }) };
});
vi.mock('../hooks/multiSelection', () => ({ default: () => {} }));
vi.mock('../MoveToModal', () => ({ default: () => null }));
vi.mock('~/entrypoints/common/components/DndComponent', () => ({
  default: ({ children }: PropsWithChildren) => children,
  idleState: { type: 'idle' },
}));
vi.mock('~/entrypoints/common/components/DropComponent', () => ({
  default: ({ children }: PropsWithChildren) => children,
}));
vi.mock('~/entrypoints/common/components/Favicon', () => ({
  default: () => <span className="favicon-box">Site icon</span>,
}));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  settingsUtils.settings = {};
  openSaved.mockResolvedValue({ processedIds: ['tab-1'], failedIds: [] });
});
const tab = { tabId: 'tab-1', title: 'Example page', url: 'https://example.test/path' };
const mount = (props: Partial<React.ComponentProps<typeof TabGroup>> = {}) => {
  const onRestore = vi.fn();
  const onChange = vi.fn();
  const view = render(
    <IntlProvider locale="en-US" messages={enUS}>
      <GlobalContext.Provider
        value={
          {
            themeTypeConfig: { type: 'light' },
            $message: { success: vi.fn(), error: vi.fn() },
          } as unknown as ContextType<typeof GlobalContext>
        }
      >
        <TabGroup
          groupId="group-1"
          groupName="My group"
          createTime=""
          tabList={[tab]}
          canDrag={false}
          onRestore={onRestore}
          onChange={onChange}
          {...props}
        />
      </GlobalContext.Provider>
    </IntlProvider>,
  );
  return { ...view, onRestore, onChange };
};
it.each(['.tab-card', '.card-main', '.favicon-box', '.site-domain', '.site-name'])(
  '点击 %s 只打开一次标签',
  async selector => {
    const { container } = mount();
    const target = await waitFor(() => {
      const e = container.querySelector(selector);
      expect(e).not.toBeNull();
      return e!;
    });
    fireEvent.click(target);
    await waitFor(() => expect(openSaved).toHaveBeenCalledTimes(1));
  },
);
it('卡片只保留右上角更多菜单，不显示删除和选择框', async () => {
  const { container, onRestore } = mount();
  await screen.findByRole('link', { name: 'Example page' });
  expect(container.querySelector('.tab-card .btn-remove')).toBeNull();
  expect(container.querySelector('.tab-card input')).toBeNull();
  expect(container.querySelector('.group-checkbox')).toBeNull();
  expect(container.querySelectorAll('.tab-card-actions button')).toHaveLength(1);
  fireEvent.click(container.querySelector('.tab-card .btn-more')!);
  expect(await screen.findByRole('menu')).toBeTruthy();
  expect(openSaved).not.toHaveBeenCalled();
  expect(onRestore).not.toHaveBeenCalled();
});
it('卡片菜单中的复制不会通过弹层冒泡打开标签', async () => {
  const { container } = mount();
  await screen.findByRole('link', { name: 'Example page' });
  fireEvent.click(container.querySelector('.tab-card .btn-more')!);
  fireEvent.click(await screen.findByRole('menuitem', { name: /Copy/ }));
  expect(openSaved).not.toHaveBeenCalled();
});
it('分组菜单操作不会冒泡打开分组', async () => {
  const { container, onRestore, onChange } = mount();
  fireEvent.click(container.querySelector('.group-identity button[aria-label="More"]')!);
  fireEvent.click(await screen.findByRole('menuitem', { name: /Lock/ }));
  expect(onChange).toHaveBeenCalledWith({ isLocked: true });
  expect(onRestore).not.toHaveBeenCalled();
});

it('分组操作集中在左侧，不再留下右侧按钮或选择框', () => {
  const { container } = mount();
  expect(container.querySelector('.group-header-actions')).toBeNull();
  const identity = container.querySelector('.group-identity')!;
  expect(identity.querySelector('button[aria-label="More"]')).not.toBeNull();
  expect(identity.querySelector('.group-collapse')).not.toBeNull();
  expect(identity.querySelector('input')).toBeNull();
});

it('删除控件沿用删除流程，不打开标签', async () => {
  const { container } = mount();
  await screen.findByRole('link', { name: 'Example page' });
  fireEvent.click(container.querySelector('.tab-card .btn-more')!);
  fireEvent.click(await screen.findByRole('menuitem', { name: /Remove/ }));
  expect(openSaved).not.toHaveBeenCalled();
});
it.each(['.group-heading', '.group-identity', '.group-count', '.group-toggle'])(
  '点击分组 %s 打开一次，右侧不再显示打开按钮',
  async selector => {
    const { container, onRestore } = mount();
    fireEvent.click(container.querySelector(selector)!);
    expect(onRestore).toHaveBeenCalledTimes(1);
    expect(container.querySelector('.open-group')).toBeNull();
  },
);
it('折叠、锁定、选择操作不误打开分组', async () => {
  const { container, onRestore, onChange } = mount();
  fireEvent.click(container.querySelector('.group-collapse')!);
  expect(container.querySelector('.group-collapse')?.getAttribute('aria-expanded')).toBe(
    'false',
  );
  fireEvent.click(container.querySelector('.group-lock-toggle')!);
  expect(onChange).toHaveBeenCalledWith({ isLocked: true });
  expect(container.querySelector('.group-checkbox input')).toBeNull();
  expect(onRestore).not.toHaveBeenCalled();
});
it('空分组及不允许打开的分组不执行打开', () => {
  const { container, onRestore } = mount({ tabList: [] });
  fireEvent.click(container.querySelector('.group-heading')!);
  fireEvent.click(container.querySelector('.group-toggle')!);
  expect(onRestore).not.toHaveBeenCalled();
});
it('不允许恢复的分组，整行和名称均不能打开', () => {
  const { container, onRestore } = mount({ allowGroupActions: ['star'] });
  fireEvent.click(container.querySelector('.group-heading')!);
  fireEvent.click(container.querySelector('.group-toggle')!);
  expect(onRestore).not.toHaveBeenCalled();
});

it('锁定分组仍可打开，但菜单中的删除和移动禁用', async () => {
  const { container, onRestore } = mount({ isLocked: true });
  fireEvent.click(container.querySelector('.group-heading')!);
  expect(onRestore).toHaveBeenCalledTimes(1);
  await screen.findByRole('link', { name: 'Example page' });
  fireEvent.click(container.querySelector('.tab-card .btn-more')!);
  const remove = await screen.findByRole('menuitem', { name: /Remove/ });
  expect(remove.getAttribute('aria-disabled')).toBe('true');
  const move = screen.getByRole('menuitem', { name: /Move/ });
  expect(move.getAttribute('aria-disabled')).toBe('true');
});
it('整卡打开保留前台／静默修饰键设置', async () => {
  settingsUtils.settings = { [ENUM_SETTINGS_PROPS.SILENT_OPEN_TAB_MODIFIER_KEY]: 'alt' };
  const { container } = mount();
  await screen.findByRole('link', { name: 'Example page' });
  fireEvent.click(container.querySelector('.tab-card')!, { altKey: true });
  await waitFor(() => expect(openSaved).toHaveBeenCalledTimes(1));
  expect(openSaved.mock.calls[0][0][0].active).toBe(false);
});
