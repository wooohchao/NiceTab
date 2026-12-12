// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSiteIconDocument } from '../siteIconDocument';

const tick = () => new Promise(resolve => setTimeout(resolve, 0));
let controller: ReturnType<typeof createSiteIconDocument>;
afterEach(() => {
  controller?.dispose();
  document.head.innerHTML = '';
});

describe('网页favicon应用和恢复', () => {
  it('保留多种原始图标属性，规则移除后原样恢复', () => {
    document.head.innerHTML =
      '<link rel="shortcut icon" type="image/x-icon" sizes="32x32" href="/original.ico"><link rel="icon" href="https://other.test/original.png">';
    const attributes = () =>
      [...document.querySelectorAll('link')].map(link =>
        Object.fromEntries([...link.attributes].map(attr => [attr.name, attr.value])),
      );
    const original = attributes();
    controller = createSiteIconDocument(document, vi.fn());
    controller.apply('data:image/png;base64,custom');
    expect(
      [...document.querySelectorAll('link')].every(
        link => link.getAttribute('href') === 'data:image/png;base64,custom',
      ),
    ).toBe(true);
    controller.apply('');
    expect(attributes()).toEqual(original);
  });
  it('网站主动换favicon仍保持选择，恢复时取网站最新原图', async () => {
    document.head.innerHTML = '<link rel="icon" href="https://site.test/old.png">';
    const report = vi.fn();
    controller = createSiteIconDocument(document, report);
    controller.apply('data:image/png;base64,custom');
    const link = document.querySelector('link')!;
    link.href = 'https://site.test/new.png';
    await tick();
    expect(link.getAttribute('href')).toBe('data:image/png;base64,custom');
    expect(report).toHaveBeenLastCalledWith('https://site.test/new.png');
    const count = report.mock.calls.length;
    await tick();
    expect(report.mock.calls.length).toBe(count);
    controller.apply('');
    expect(link.href).toBe('https://site.test/new.png');
  });
  it('新增/替换图标、无图标和规则切换均能恢复，不保留扩展节点', async () => {
    controller = createSiteIconDocument(document, vi.fn());
    controller.apply('custom1');
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = 'https://site.test/new.png';
    document.head.append(link);
    await tick();
    controller.apply('custom2');
    expect(link.getAttribute('href')).toBe('custom2');
    controller.apply('');
    expect(document.querySelectorAll('link')).toHaveLength(1);
    expect(link.href).toBe('https://site.test/new.png');
  });
  it('应用前尚未回调的网页改动也被保留，退出规则后原图继续跟随网页', async () => {
    document.head.innerHTML = '<link rel="icon" href="https://site.test/old.png">';
    const report = vi.fn();
    controller = createSiteIconDocument(document, report);
    controller.apply('custom');
    const link = document.querySelector('link')!;
    link.href = 'https://site.test/latest.png';
    controller.apply('');
    expect(link.href).toBe('https://site.test/latest.png');
    link.href = 'https://site.test/after.png';
    await tick();
    expect(report).toHaveBeenLastCalledWith('https://site.test/after.png');
  });
  it('初始无图标时网页接管扩展节点声明新原图，恢复保留网页声明', async () => {
    const report = vi.fn();
    controller = createSiteIconDocument(document, report);
    controller.apply('data:image/png;base64,custom');
    const reused = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!;
    reused.href = 'https://site.test/unread.ico';
    await tick();
    expect(controller.getOriginalHref()).toBe('https://site.test/unread.ico');
    expect(report).toHaveBeenLastCalledWith('https://site.test/unread.ico');
    expect(reused.getAttribute('href')).toBe('data:image/png;base64,custom');
    controller.apply('');
    expect(document.querySelectorAll('link[rel="icon"]')).toHaveLength(1);
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href).toBe(
      'https://site.test/unread.ico',
    );
  });
  it('退出自定义时只重新挂载一次原图同节点，保留位置和监听器', async () => {
    document.head.innerHTML =
      '<meta name="first"><link rel="icon" href="https://site.test/original.png"><meta name="last">';
    const link = document.querySelector('link')!;
    const next = link.nextSibling;
    const click = vi.fn();
    link.addEventListener('click', click);
    const remove = vi.spyOn(link, 'remove');
    controller = createSiteIconDocument(document, vi.fn());
    controller.apply('custom');
    expect(remove).not.toHaveBeenCalled();
    controller.apply('');
    expect(remove).toHaveBeenCalledTimes(1);
    expect(document.querySelector('link')).toBe(link);
    expect(link.nextSibling).toBe(next);
    expect([...document.head.children].map(node => node.tagName)).toEqual([
      'META',
      'LINK',
      'META',
    ]);
    link.dispatchEvent(new Event('click'));
    expect(click).toHaveBeenCalledTimes(1);
    controller.apply('');
    await tick();
    expect(remove).toHaveBeenCalledTimes(1);
    remove.mockRestore();
  });
  it('原本无图标时退出覆盖仅追加一次站点标准favicon候选，解除Chrome旧图缓存', () => {
    controller = createSiteIconDocument(document, vi.fn());
    controller.apply('');
    expect(document.querySelectorAll('link')).toHaveLength(0);
    controller.apply('custom');
    controller.apply('');
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!;
    expect(link.href).toBe(new URL('/favicon.ico', document.baseURI).href);
    expect(link.hasAttribute('data-woootab-site-icon')).toBe(false);
    controller.apply('');
    expect(document.querySelectorAll('link')).toHaveLength(1);
    expect(document.querySelector('link')).toBe(link);
  });
  it('隐式默认图标使用网页所在站点，不受跨域base影响', () => {
    document.head.innerHTML = '<base href="https://cdn.test/assets/">';
    controller = createSiteIconDocument(document, vi.fn());
    controller.apply('custom');
    controller.apply('');
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href).toBe(
      new URL('/favicon.ico', document.URL).href,
    );
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href).not.toBe(
      'https://cdn.test/favicon.ico',
    );
  });
});
