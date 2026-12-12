// @vitest-environment happy-dom
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { getFaviconUrl, getInitialFaviconUrl } from '~/entrypoints/common/utils/favicon';
import Favicon from '../Favicon';
import { SITE_ICON_STORAGE_KEY } from '~/entrypoints/common/siteIcons';

vi.mock('~/entrypoints/common/utils/favicon', async importOriginal => ({
  ...(await importOriginal<typeof import('~/entrypoints/common/utils/favicon')>()),
  getInitialFaviconUrl: vi.fn(),
  getFaviconUrl: vi.fn(),
}));

afterEach(async () => {
  cleanup();
  await browser.storage.local.remove(SITE_ICON_STORAGE_KEY);
  vi.resetAllMocks();
});

it('已跳过的原图和随后失效的回退图都排除，换了新地址后重新展示原图', async () => {
  const page = 'https://site.test/page';
  const original = 'https://site.test/old.png';
  const cached = 'https://cdn.test/cached.png';
  const alternate = 'https://cdn.test/alternate.png';
  const updated = 'https://site.test/new.png';
  vi.mocked(getInitialFaviconUrl)
    .mockResolvedValueOnce(cached)
    .mockResolvedValueOnce(updated);
  vi.mocked(getFaviconUrl).mockResolvedValue(alternate);
  const view = render(<Favicon pageUrl={page} favIconUrl={original} />);
  const image = () => view.container.querySelector('img.img-favicon');
  await waitFor(() => expect(image()?.getAttribute('src')).toBe(cached));
  fireEvent.error(image()!);
  await waitFor(() => expect(image()?.getAttribute('src')).toBe(alternate));
  expect(getFaviconUrl).toHaveBeenCalledWith(page, 32, [original, cached], original);
  view.rerender(<Favicon pageUrl={page} favIconUrl={updated} />);
  await waitFor(() => expect(image()?.getAttribute('src')).toBe(updated));
  fireEvent.error(image()!);
  await waitFor(() => expect(image()?.getAttribute('src')).toBe(alternate));
  expect(getFaviconUrl).toHaveBeenLastCalledWith(page, 32, [updated], undefined);
});

it('探测返回的兜底图自身加载失败时结束加载，不再探测', async () => {
  const fallback = browser.runtime.getURL('/icon/favicon-default.png');
  vi.mocked(getFaviconUrl).mockResolvedValue(fallback);
  const { container } = render(<Favicon pageUrl="https://site.test/page" />);
  const image = await waitFor(() => {
    const element = container.querySelector('img.img-favicon');
    expect(element?.getAttribute('src')).toBe(fallback);
    return element!;
  });
  fireEvent.error(image);
  expect(getFaviconUrl).toHaveBeenCalledTimes(1);
  expect(container.querySelector('.img-loading')).toBeNull();
});

it('页面与保存列表共用规则图标，删除规则后忽略自定义候选并恢复独立原图', async () => {
  const page = 'https://custom-icon.test/work?q=1#route';
  const original = 'https://custom-icon.test/original.png';
  const custom =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jPZkAAAAASUVORK5CYII=';
  const state = {
    rules: [
      {
        id: 'site',
        scope: 'site',
        pattern: 'https://custom-icon.test',
        iconDataUrl: custom,
      },
    ],
    originalFavicons: { [page]: original },
    knownIcons: [custom],
  };
  await browser.storage.local.set({ [SITE_ICON_STORAGE_KEY]: state });
  vi.mocked(getInitialFaviconUrl).mockResolvedValue(original);
  const view = render(
    <>
      <Favicon pageUrl={page} favIconUrl={custom} />
      <Favicon pageUrl={page} />
    </>,
  );
  const sources = () =>
    [...view.container.querySelectorAll('.img-favicon')].map(e => e.getAttribute('src'));
  await waitFor(() => expect(sources()).toEqual([custom, custom]));
  expect(getInitialFaviconUrl).not.toHaveBeenCalled();
  expect(getFaviconUrl).not.toHaveBeenCalled();
  await browser.storage.local.set({ [SITE_ICON_STORAGE_KEY]: { ...state, rules: [] } });
  await waitFor(() => expect(sources()).toEqual([original, original]));
  expect(getInitialFaviconUrl).toHaveBeenCalledWith(page, original);
});

it('读取图标缓存尚未结束时立即展示本地图标，不显示转圈', async () => {
  vi.mocked(getInitialFaviconUrl).mockReturnValue(new Promise<string>(() => {}));
  const { container } = render(
    <Favicon pageUrl="https://slow.test/page" favIconUrl="https://slow.test/icon.png" />,
  );
  await waitFor(() => expect(getInitialFaviconUrl).toHaveBeenCalled());
  expect(container.querySelector('.img-loading')).toBeNull();
  expect(container.querySelector('.favicon-placeholder')?.getAttribute('src')).toBe(
    browser.runtime.getURL('/icon/favicon-default.png'),
  );
});

it('远程图片加载和失败恢复期间保持本地占位，图片完成后再替换', async () => {
  const original = 'https://slow.test/original.png';
  const recovered = 'https://cdn.test/recovered.png';
  vi.mocked(getInitialFaviconUrl).mockResolvedValue(original);
  let finish!: (value: string) => void;
  vi.mocked(getFaviconUrl).mockReturnValue(
    new Promise(resolve => {
      finish = resolve;
    }),
  );
  const { container } = render(
    <Favicon pageUrl="https://slow.test/page" favIconUrl={original} />,
  );
  const image = () => container.querySelector('img.img-favicon')!;
  await waitFor(() => expect(image()?.getAttribute('src')).toBe(original));
  expect(container.querySelector('.favicon-placeholder')).not.toBeNull();
  fireEvent.error(image());
  expect(container.querySelector('.img-loading')).toBeNull();
  expect(container.querySelector('.favicon-placeholder')).not.toBeNull();
  finish(recovered);
  await waitFor(() => expect(image()?.getAttribute('src')).toBe(recovered));
  expect(container.querySelector('.favicon-placeholder')).not.toBeNull();
  fireEvent.load(image());
  expect(container.querySelector('.favicon-placeholder')).toBeNull();
  expect(image().classList.contains('loading')).toBe(false);
});

export default {};
