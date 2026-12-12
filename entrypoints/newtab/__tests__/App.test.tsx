// @vitest-environment happy-dom
import { StrictMode, type PropsWithChildren } from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { Tabs } from 'wxt/browser';
import App from '../App';

const { getSettings } = vi.hoisted(() => ({ getSettings: vi.fn() }));
vi.mock('~/entrypoints/common/storage', () => ({ settingsUtils: { getSettings } }));
vi.mock('~/entrypoints/common/components/Root', () => ({
  default: ({ children, pageContext }: PropsWithChildren<{ pageContext: string }>) => (
    <div data-testid="root" data-context={pageContext}>
      {children}
    </div>
  ),
}));
vi.mock('~/entrypoints/options/App', () => ({
  default: ({ nativeNewTab }: { nativeNewTab?: boolean }) => (
    <h1 data-testid="workbench" data-memory={String(nativeNewTab)}>
      Workbench
    </h1>
  ),
}));
vi.mock('~/entrypoints/nice-newtab/App', () => ({
  default: () => <h1>Custom new tab</h1>,
}));
vi.mock('~/entrypoints/options/workspace.css', () => ({}));
vi.mock('~/entrypoints/options/opendesign/index.css', () => ({}));
vi.mock('~/entrypoints/options/opendesign/bridge.css', () => ({}));

beforeEach(() => {
  fakeBrowser.reset();
  const append = document.head.appendChild.bind(document.head);
  vi.spyOn(document.head, 'appendChild').mockImplementation(node =>
    node instanceof HTMLScriptElement && node.src.endsWith('/opendesign/text-overflow.js')
      ? node
      : append(node),
  );
  getSettings.mockReset();
  getSettings.mockResolvedValue({ newTabDisplay: 'homePage', language: 'zh-CN' });
  vi.spyOn(browser.i18n, 'getUILanguage').mockReturnValue('zh-CN');
  vi.spyOn(browser.tabs, 'getCurrent').mockResolvedValue({ id: 42 } as Tabs.Tab);
  vi.spyOn(browser.tabs, 'update').mockResolvedValue({ id: 42 } as Tabs.Tab);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it.each([
  ['zh-CN', '新标签页'],
  ['zh-TW', '新分頁'],
  ['en-US', 'New Tab'],
  ['ru-RU', 'Новая вкладка'],
])('工作台原地渲染，%s 浏览器保留原生新标签页名称 %s', async (locale, title) => {
  vi.mocked(browser.i18n.getUILanguage).mockReturnValue(locale);
  const url = location.href;
  render(<App />);
  await screen.findByTestId('workbench');
  expect(screen.getByTestId('workbench').dataset.memory).toBe('true');
  expect(screen.getByTestId('root').dataset.context).toBe('optionsPage');
  expect(document.title).toBe(title);
  expect(location.href).toBe(url);
  expect(browser.tabs.update).not.toHaveBeenCalled();
});
it('定制新标签页同样原地渲染，不通过跳转占用地址栏', async () => {
  getSettings.mockResolvedValue({ newTabDisplay: 'niceNewtab' });
  render(<App />);
  await screen.findByText('Custom new tab');
  expect(screen.getByTestId('root').dataset.context).toBe('newtabPage');
  expect(browser.tabs.update).not.toHaveBeenCalled();
});
it('保留浏览器原生页面选项，严格模式不会重复导航', async () => {
  getSettings.mockResolvedValue({ newTabDisplay: 'default' });
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  await waitFor(() => expect(browser.tabs.update).toHaveBeenCalledTimes(1));
  expect(browser.tabs.update).toHaveBeenCalledWith(42, { url: 'chrome://new-tab-page/' });
  expect(screen.queryByTestId('workbench')).toBeNull();
});
it('等待设置时不抢输入框焦点、不添加地址跳转', async () => {
  let finish!: (value: { newTabDisplay: string }) => void;
  getSettings.mockReturnValue(
    new Promise(resolve => {
      finish = resolve;
    }),
  );
  const active = document.activeElement;
  render(<App />);
  expect(document.activeElement).toBe(active);
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(browser.tabs.update).not.toHaveBeenCalled();
  finish({ newTabDisplay: 'homePage' });
  await screen.findByTestId('workbench');
});
