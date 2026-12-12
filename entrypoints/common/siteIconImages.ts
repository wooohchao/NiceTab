export const BUILTIN_ICON_SYMBOLS = [
  '★',
  '♥',
  '◆',
  '●',
  '✿',
  '☀',
  '☾',
  'ϟ',
  '✓',
  '✦',
  'W',
  '⌘',
  '☕',
  '⚑',
  '♫',
  '∞',
];
const ICON_COLORS = ['#7956c8', '#c9567c', '#ca9b35', '#388e8a', '#557ebf', '#a46bb3'];

export function createBuiltinIcon(index: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('decode-failed');
  context.fillStyle = ICON_COLORS[index % ICON_COLORS.length];
  context.beginPath();
  context.roundRect(0, 0, 64, 64, 15);
  context.fill();
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '600 36px Arial, sans-serif';
  context.fillText(BUILTIN_ICON_SYMBOLS[index % BUILTIN_ICON_SYMBOLS.length], 32, 34);
  return canvas.toDataURL('image/png');
}

export async function normalizeUploadedIcon(file: File): Promise<string> {
  const supported =
    [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/gif',
      'image/x-icon',
      'image/vnd.microsoft.icon',
    ].includes(file.type) ||
    (!file.type && /\.ico$/i.test(file.name));
  if (!supported) {
    throw new Error('unsupported-image');
  }
  if (file.size > 2 * 1024 * 1024) throw new Error('image-too-large');
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('decode-failed');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('decode-failed');
    const scale = 64 / Math.max(image.naturalWidth, image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, (64 - width) / 2, (64 - height) / 2, width, height);
    return canvas.toDataURL('image/png');
  } catch {
    throw new Error('decode-failed');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
