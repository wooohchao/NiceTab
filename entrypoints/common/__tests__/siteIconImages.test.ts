// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUILTIN_ICONS, normalizeUploadedIcon } from '../siteIconImages';
import { isSiteIconImage } from '../siteIcons';

it('内置图标均为可直接保存的独立 64px PNG', () => {
  expect(BUILTIN_ICONS).toHaveLength(658);
  expect(new Set(BUILTIN_ICONS.map(item => item.value)).size).toBe(BUILTIN_ICONS.length);
  for (const { value: icon } of BUILTIN_ICONS) {
    expect(isSiteIconImage(icon)).toBe(true);
    const png = atob(icon.split(',')[1]);
    expect(png.slice(16, 24)).toBe('\x00\x00\x00\x40\x00\x00\x00\x40');
  }
});

const drawImage = vi.fn();
beforeEach(() => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:icon');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
    'data:image/png;base64,png',
  );
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 128;
      naturalHeight = 64;
      src = '';
      decode() {
        return Promise.resolve();
      }
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  drawImage.mockClear();
});
describe('上传图标栅格化', () => {
  it.each([
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'image/x-icon',
    'image/vnd.microsoft.icon',
    '',
  ])('支持 %s 的图片，统一64px且保持比例', async type => {
    expect(await normalizeUploadedIcon(new File(['x'], 'icon.ico', { type }))).toBe(
      'data:image/png;base64,png',
    );
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 16, 64, 32);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:icon');
  });
  it('拒绝SVG/HTML与超大图片，不开始解码', async () => {
    await expect(
      normalizeUploadedIcon(new File(['<svg/>'], 'icon.svg', { type: 'image/svg+xml' })),
    ).rejects.toThrow('unsupported-image');
    await expect(
      normalizeUploadedIcon(
        new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'large.png', {
          type: 'image/png',
        }),
      ),
    ).rejects.toThrow('image-too-large');
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });
  it('解码失败明确报错并释放对象URL', async () => {
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        decode() {
          return Promise.reject(new Error('bad image'));
        }
      },
    );
    await expect(
      normalizeUploadedIcon(new File(['bad'], 'bad.ico', { type: 'image/x-icon' })),
    ).rejects.toThrow('decode-failed');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:icon');
  });
});
