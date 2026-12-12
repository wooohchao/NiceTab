// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Tabs } from 'wxt/browser';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import SiteIconEditor from '../SiteIconEditor';

const api = vi.hoisted(() => ({
  get: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
  getTab: vi.fn(),
}));
vi.mock('wxt/browser', () => ({ browser: { tabs: { get: api.getTab } } }));
vi.mock('../Favicon', () => ({ default: () => <span /> }));
vi.mock('~/entrypoints/common/siteIconImages', () => ({
  BUILTIN_ICON_SYMBOLS: ['★', '♥'],
  createBuiltinIcon: (index: number) => `data:image/png;base64,icon${index}`,
  normalizeUploadedIcon: vi.fn(),
}));
vi.mock('~/entrypoints/common/siteIcons', () => ({
  canCustomizePageUrl: (url: string) => url.startsWith('https://'),
  getSiteIconState: api.get,
  saveIconRule: api.save,
  deleteIconRule: api.remove,
  watchSiteIconState: () => () => {},
  validateIconPattern: (_scope: string, pattern: string) =>
    pattern.startsWith('https://'),
  getMatchingIconRule: (rules: any[], url: string) =>
    rules.find(rule => rule.scope === 'page' && rule.pattern === url) ||
    rules.find(rule => rule.scope === 'site' && url.startsWith(rule.pattern)),
}));
const target = {
  id: 42,
  url: 'https://example.com/row?q=1#route',
  title: 'Fixed row target',
} as Tabs.Tab;
beforeEach(() => {
  api.get.mockResolvedValue({ rules: [] });
  api.getTab.mockResolvedValue(target);
  api.save.mockResolvedValue({ rules: [] });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
const mount = (close = vi.fn()) =>
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <SiteIconEditor target={target} onClose={close} />
    </IntlProvider>,
  );

it('取消预选的图标不写规则', async () => {
  const close = vi.fn();
  mount(close);
  fireEvent.click(await screen.findByRole('button', { name: 'Icon 1' }));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(close).toHaveBeenCalledTimes(1);
  expect(api.save).not.toHaveBeenCalled();
});

it.each([
  ['storage-failed', 'Local save failed. Please retry.'],
  [
    'icon-blocked',
    'The browser did not accept this icon, possibly due to the page security policy. This change was reverted and the rule was not saved.',
  ],
])('保存失败 %s 仍保留目标和选择，重试成功；不会改用活动页', async (code, errorText) => {
  api.save.mockRejectedValueOnce(new Error(code)).mockResolvedValueOnce({ rules: [] });
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'Icon 2' }));
  await waitFor(() =>
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Save icon' }).disabled,
    ).toBe(false),
  );
  fireEvent.click(screen.getByRole('button', { name: 'This page' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save icon' }));
  await screen.findByText(errorText);
  expect(api.save).toHaveBeenLastCalledWith({
    tabId: 42,
    expectedUrl: target.url,
    scope: 'page',
    pattern: target.url,
    iconDataUrl: 'data:image/png;base64,icon1',
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save icon' }));
  await screen.findByText('Icon saved');
  expect(api.save).toHaveBeenCalledTimes(2);
});

it('删除当前页面规则显示仍继承站点规则，不谎称默认图标', async () => {
  const site = {
    id: 'site',
    scope: 'site',
    pattern: 'https://example.com',
    iconDataUrl: 'data:image/png;base64,site',
  };
  const page = {
    id: 'page',
    scope: 'page',
    pattern: target.url,
    iconDataUrl: 'data:image/png;base64,page',
  };
  api.get.mockResolvedValue({ rules: [page, site] });
  api.remove.mockResolvedValue({ rules: [site] });
  mount();
  const remove = await screen.findByRole<HTMLButtonElement>('button', {
    name: 'Delete current rule / restore default',
  });
  await waitFor(() => expect(remove.disabled).toBe(false));
  fireEvent.click(remove);
  await screen.findByText('Using the next matching rule.');
  expect(api.remove).toHaveBeenCalledWith({
    id: 'page',
    tabId: 42,
    expectedUrl: target.url,
  });
  expect(screen.getByText('Entire site · https://example.com')).toBeTruthy();
});

it('管理未命中的规则并修改custom地址，保存携带原ID替换而非遗留旧规则', async () => {
  const rule = {
    id: 'custom-old',
    scope: 'custom',
    pattern: 'https://other.example/*',
    iconDataUrl: 'data:image/png;base64,old',
  };
  api.get.mockResolvedValue({ rules: [rule] });
  mount();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Edit rule: https://other.example/*' }),
  );
  fireEvent.change(screen.getByRole('textbox', { name: 'URL pattern' }), {
    target: { value: 'https://other.example/news/*' },
  });
  await waitFor(() =>
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Save icon' }).disabled,
    ).toBe(false),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Save icon' }));
  await waitFor(() =>
    expect(api.save).toHaveBeenCalledWith({
      tabId: 42,
      expectedUrl: target.url,
      scope: 'custom',
      pattern: 'https://other.example/news/*',
      iconDataUrl: rule.iconDataUrl,
      editingRuleId: 'custom-old',
    }),
  );
});

it('编辑规则后切换范围明确新增，不能携带原ID删除其他范围', async () => {
  const rule = {
    id: 'custom-old',
    scope: 'custom',
    pattern: 'https://other.example/*',
    iconDataUrl: 'data:image/png;base64,old',
  };
  api.get.mockResolvedValue({ rules: [rule] });
  mount();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Edit rule: https://other.example/*' }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'This page' }));
  expect(
    screen.getByText('Save a rule for this scope; rules in other scopes are kept.'),
  ).toBeTruthy();
  await waitFor(() =>
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Save icon' }).disabled,
    ).toBe(false),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Save icon' }));
  await waitFor(() =>
    expect(api.save).toHaveBeenCalledWith({
      tabId: 42,
      expectedUrl: target.url,
      scope: 'page',
      pattern: target.url,
      iconDataUrl: rule.iconDataUrl,
    }),
  );
});

it('可以直接删除当前URL未命中的保存规则，保留其他规则', async () => {
  const rule = {
    id: 'other-site',
    scope: 'site',
    pattern: 'https://other.example',
    iconDataUrl: 'data:image/png;base64,old',
  };
  const kept = {
    id: 'kept',
    scope: 'site',
    pattern: 'https://kept.example',
    iconDataUrl: 'data:image/png;base64,kept',
  };
  api.get.mockResolvedValue({ rules: [rule, kept] });
  api.remove.mockResolvedValue({ rules: [kept] });
  mount();
  const button = await screen.findByRole<HTMLButtonElement>('button', {
    name: 'Delete rule: https://other.example',
  });
  await waitFor(() => expect(button.disabled).toBe(false));
  fireEvent.click(button);
  await screen.findByText('Rule deleted.');
  expect(api.remove).toHaveBeenCalledWith({
    id: 'other-site',
    tabId: 42,
    expectedUrl: target.url,
  });
  expect(
    screen.queryByRole('button', { name: 'Delete rule: https://other.example' }),
  ).toBeNull();
  expect(
    screen.getByRole('button', { name: 'Delete rule: https://kept.example' }),
  ).toBeTruthy();
});

it('恢复未保存的图标仅清除选择，不写入或删除已保存规则', async () => {
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'Icon 1' }));
  const restore = screen.getByRole<HTMLButtonElement>('button', {
    name: 'Delete current rule / restore default',
  });
  await waitFor(() => expect(restore.disabled).toBe(false));
  expect(screen.getByText('Selected icon')).toBeTruthy();
  fireEvent.click(restore);
  expect(
    screen.getByRole<HTMLButtonElement>('button', { name: 'Save icon' }).disabled,
  ).toBe(true);
  expect(
    screen.getByRole('button', { name: 'Icon 1' }).getAttribute('aria-pressed'),
  ).toBe('false');
  expect(api.save).not.toHaveBeenCalled();
  expect(api.remove).not.toHaveBeenCalled();
});
