import catppuccinIcons from '~/assets/icon/catppuccin-latte.json';

export const ICON_CATEGORIES = [
  'all',
  'common',
  'media',
  'languages',
  'tools',
  'folders',
  'openFolders',
] as const;

const common = new Set(
  'favicon rocket robots http coffeescript todo readme sketch audio image video zap search url lock database key config figma docker swift javascript-react python vite'.split(
    ' ',
  ),
);
const media = new Set(
  'audio video image midi font svg pdf slidesk drawio figma sketch adobe-ae adobe-ai adobe-id adobe-ps adobe-xd ms-word ms-powerpoint ms-excel text markdown readme csv vhs'.split(
    ' ',
  ),
);
const languages = new Set(
  'c cpp csharp css dart elixir elm erlang fsharp go groovy haskell html java javascript julia kotlin lua nim ocaml perl php python r ruby rust scala swift typescript zig clojure cobol css3 graphql json latex lisp luau matlab powershell sass scss solidity toml xml yaml'.split(
    ' ',
  ),
);

function categoryOf(name: string) {
  if (name.startsWith('folder') || name === 'root' || name === 'root-open')
    return name.endsWith('-open') ? 'openFolders' : 'folders';
  if (media.has(name)) return 'media';
  if (languages.has(name.split('-')[0])) return 'languages';
  return 'tools';
}

const keywords: Record<string, string> = {
  favicon: '星星 收藏 星标',
  rocket: '火箭',
  robots: '机器人 機器人',
  http: '地球 网站 網站',
  coffeescript: '咖啡',
  todo: '完成 待办 勾',
  readme: '说明 文档',
  sketch: '钻石 鑽石',
  audio: '音乐 音樂 音频',
  image: '图片 圖片 照片',
  video: '视频 影片',
  zap: '闪电 閃電',
  search: '搜索 搜尋',
  url: '链接 連結',
  lock: '锁 鎖',
  database: '数据库 資料庫',
  key: '钥匙 鑰匙',
  config: '设置 配置 設定',
  apache: 'maven',
  'java-annotation': 'razor',
  'javascript-react': 'react',
  javascript: 'js',
  typescript: 'ts',
  cpp: 'c++',
  csharp: 'c#',
  folder: '文件夹 資料夾',
  cloud: '云 雲',
  git: '版本控制',
  code: '代码 程式碼',
};

export const BUILTIN_ICONS = Object.entries(catppuccinIcons).map(([name, value]) => ({
  name,
  value,
  category: categoryOf(name),
  common: common.has(name),
  search: [name, keywords[name], ...name.split('-').map(part => keywords[part])].join(
    ' ',
  ),
}));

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
