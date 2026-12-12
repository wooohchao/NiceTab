// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { RecentGroupPicker } from '~/entrypoints/common/recentGroupPicker';
import { SEND_RECENT_SCOPE } from '~/entrypoints/common/recentGroupPicker';
import App from '../App';

const close = vi.fn();
const scopes = [
  'window',
  'group',
  'selected',
  'page',
  'other',
  'left',
  'right',
  'allWindows',
] as const;
vi.mock('~/entrypoints/common/hooks/global', () => ({
  useIntlUtls: () => ({ $fmt: (key: string) => key, locale: 'zh-CN' }),
}));
const data: RecentGroupPicker = {
  type: 'woootab:recent-group:open',
  sourceTitle: 'Original page',
  tagName: 'Staging Area',
  groupName: 'cloud',
  target: { targetTagId: '0', targetGroupId: 'g6' },
  actions: scopes.map(scope => ({ scope, count: scope === 'selected' ? 0 : 1 })),
};
function show() {
  render(
    <dialog open>
      <App data={data} close={close} />
    </dialog>,
  );
}
beforeEach(() => {
  fakeBrowser.reset();
  close.mockClear();
  vi.spyOn(browser.runtime, 'sendMessage').mockResolvedValue(true);
  vi.spyOn(browser.tabs, 'remove').mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('鼠标移动、移出和窗口失焦均不关闭固定框，八种操作保持可见', async () => {
  show();
  const button = await screen.findByRole('button', { name: 'common.recentScope.page 1' });
  expect(screen.getByRole('heading', { name: 'cloud' })).toBeTruthy();
  expect(screen.getByText('common.recentGroupSource · Original page')).toBeTruthy();
  for (let i = 0; i < 40; i++)
    fireEvent.mouseMove(button, {
      clientX: 80 + Math.sin(i) * 8,
      clientY: 30 + Math.cos(i) * 8,
    });
  fireEvent.mouseLeave(button);
  fireEvent.blur(window);
  expect(
    screen
      .getAllByRole('button')
      .filter(item => item.textContent?.startsWith('common.recentScope.')),
  ).toHaveLength(8);
  expect(
    (
      screen.getByRole('button', {
        name: 'common.recentScope.selected 0',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  expect(vi.mocked(browser.runtime.sendMessage)).not.toHaveBeenCalled();
  expect(browser.tabs.remove).not.toHaveBeenCalled();
});
it.each(scopes.filter(scope => scope !== 'selected'))(
  '点击 %s 后只提交目标与范围，成功时只关闭页内弹窗',
  async scope => {
    show();
    fireEvent.click(
      screen.getByRole('button', { name: 'common.recentScope.' + scope + ' 1' }),
    );
    await waitFor(() => expect(close).toHaveBeenCalledOnce());
    expect(browser.runtime.sendMessage).toHaveBeenCalledTimes(1);
    expect(browser.runtime.sendMessage).toHaveBeenCalledWith({
      type: SEND_RECENT_SCOPE,
      target: data.target,
      scope,
    });
    expect(browser.tabs.remove).not.toHaveBeenCalled();
  },
);
it('保存失败保留操作框并允许重试，不关闭来源或操作框', async () => {
  vi.mocked(browser.runtime.sendMessage).mockResolvedValue(false);
  show();
  const button = await screen.findByRole('button', { name: 'common.recentScope.page 1' });
  fireEvent.click(button);
  await screen.findByText('common.recentGroupSendFailed');
  await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
  expect(browser.tabs.remove).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
});
it('等待写入时连续点击只提交一次', async () => {
  let finish!: (value: boolean) => void;
  vi.mocked(browser.runtime.sendMessage).mockImplementation(
    () =>
      new Promise(resolve => {
        finish = resolve;
      }),
  );
  show();
  const button = await screen.findByRole('button', { name: 'common.recentScope.page 1' });
  fireEvent.click(button);
  fireEvent.click(button);
  await waitFor(() =>
    expect(vi.mocked(browser.runtime.sendMessage)).toHaveBeenCalledTimes(1),
  );
  expect(browser.tabs.remove).not.toHaveBeenCalled();
  await act(async () => finish(true));
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
});

it.each(['Escape', 'close'])('%s 关闭弹窗，不发送、关闭或重命名网页', async via => {
  const title = document.title;
  show();
  if (via === 'Escape')
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  else fireEvent.click(screen.getByRole('button', { name: /common.close/ }));
  expect(close).toHaveBeenCalledOnce();
  expect(browser.runtime.sendMessage).not.toHaveBeenCalled();
  expect(browser.tabs.remove).not.toHaveBeenCalled();
  expect(document.title).toBe(title);
});
