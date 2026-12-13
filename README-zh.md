# woootab

woootab 是基于 NiceTab 的本地定制版。上游作者、许可证、商店链接和数据协议保持不变；下方历史截图可能仍展示原品牌。当前版本通过同一路径加载本地构建，更新时在 `chrome://extensions` 点击“重新加载”，再刷新页面；不要卸载重装，已有数据和自定义标题保留。

本轮将列表与书签页对齐新的紫色工作台设计：目录、收藏区、实时标签面板独立滚动；列表支持网格／列表、星标／锁定筛选和分组折叠。左侧筛选与批量选择从搜索框旁的筛选按钮进入，原批量移动、合并、删除仍可用。右侧勾选后点击“收集”，在原目标选择框中确认分类／组，只保存选中页面，不关闭或切换浏览位置。

在列表和书签栏中，点击分组标题的文件夹图标，在标题下方展开或收起操作行。点击组名打开整组，点击左侧箭头折叠或展开卡片。按住文件夹图标上下拖动，可调整同一分类内的分组顺序，或调整同一父目录下的书签文件夹顺序。书签排序会同步到浏览器。搜索或按名称排序时无法拖动分组。拖动时相邻分组会让出位置。左侧导航用锁和星标显示状态，同时生效时，锁的右下角带一颗金星。鼠标悬停或用键盘聚焦该行即可显示快捷按钮，切换状态不会改变分组顺序。书签文件夹的星标仅保存在本机扩展中。

工作台与工具栏弹窗直接复用 OpenDesign 定稿源码，保留原始样式顺序、字体和图标；React 组件继续连接真实业务。开发时执行 `node scripts/verify-opendesign.mjs` 校验复制资源，接入说明见仓库中的 `docs/opendesign-source.md`。

<img src="./public/icon/128.png" width="96" height="96" alt="woootab" />

<p>
  中文 | <a href="./README.md">English</a> | <a href="./README-ru.md">Русский</a>
</p>

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/web-dahuyou/NiceTab)

## 基础介绍
- 本项目是一个免费开源的浏览器标签页管理器插件，OneTab、Toby、SessionBuddy 等扩展的升级替代品，功能丰富易用。
- 当前本地品牌名为 `woootab`，兼容原 NiceTab 的导入数据与同步文件。
- 类似于 `OneTab`、`Toby`、`SessionBuddy`、`N-Tab`、`KepTab` 等标签页管理插件，支持**谷歌Chrome**、**Firefox**、**微软Edge**等浏览器。
- 采用 `react` 语言，基于[wxt框架](https://wxt.dev/)开发（wxt框架内置 `vanilla | vue | react | svelte | solid` 语言的初始化模板）。
- UI直接使用了 `Ant Design` 这个常用的 UI 框架。


## 扩展安装
- 谷歌 Chrome 应用商店：[Chrome Web Store](https://chromewebstore.google.com/detail/fonflmjnjbkigocpoommgmhljdpljain)
- 微软 Edge 商店：[Microsoft Edge Addons](https://microsoftedge.microsoft.com/addons/detail/ompjiaelpibiggcnanhbdblkhfdmkgnl) （由于审核周期比较长，版本发布会比Chrome版本慢）
- Firefox 附加组件: [Firefox Browser Addons](https://addons.mozilla.org/firefox/addon/nice-tab-manager)

### 注意事项
出于安全原因，在 Firefox 中，可能不允许使用特权 URL，例如：
- chrome: URL
- javascript: URL
- data: URL
- file: URL
- Firefox 的特权 about: URL（例如，`about:config`、`about:addons`、`about:debugging`）。非特权 URL（例如 `about:blank`）是允许的。

如果页面链接符合上述场景，点击链接可能无法打开页面，请手动复制链接进行访问。

## 功能介绍
<p>
  详细用户操作指南见 <a href="./GUIDE-zh.md">woootab 用户指南</a>
</p>

### 通用功能
- 可在弹出面板中按分类或名称查找 Catppuccin Latte 图标，替换网站或单个页面的图标。
- 支持一键发送 所有标签页、所有窗口标签页、当前标签组、当前标签页、其他标签页、左侧标签页、右侧标签页等。
- 支持发送新版浏览器自带的标签组到woootab, 支持以标签组形式打开到浏览器。
- 支持浏览器快捷命令（打开woootab管理后台、全局搜索、发送所有标签页、发送当前标签页等）。
- 支持偏好设置。
- 支持快照管理（手动快照、定时快照、自动快照）。
- 支持多种插件的数据导入，支持导出到本地。目前支持 `woootab`、`OneTab`、`Toby`、`SessionBuddy`、`KepTab` 格式的导入，后续可根据需求增加其他插件格式的适配导入。
- 支持定制化**新标签页**：新安装默认打开工作台。在“设置 → 新标签页配置 → 新建标签页时打开”选择“工作台（列表页）”并保存，即可让新标签页直接进入工作台；已有安装保留原选择。 新标签页保留原生名称与空白地址栏，可直接输入搜索。
- 支持**远程同步功能**。Gist 主数据与容灾备份使用 woootab 名称，并分别存储列表、书签和设置文件；兼容读取旧备份。
- 支持手动切换**亮色/暗黑主题**。
- 支持**皮肤主题切换**，目前暂时设置了有限的几种主题色提供选择，后续可根据需求扩大选择范围。
- 支持**多语言**，目前暂时支持简体中文、繁体中文、英文、俄文。
- 支持**回收站功能**，回收站中的标签页可还原到标签列表或者彻底删除。标签列表和回收站支持根据分类和标签组归类合并，方便管理。
- 支持手动休眠标签页来释放内存（休眠中的标签页仍会显示在标签栏中，并会在激活后重新加载）。

### 列表管理
- 更多功能可查看操作指南。
- 支持分类、标签组、标签页管理，包括一键收集保存、恢复、星标、锁定、增删改查、拖拽排序等功能。
- 支持全局搜索标签页和url，选择标签页后跳转定位到指定标签页。
- 支持分类锁定功能，防误触操作。
- 分类支持展开/收起，支持创建分类和标签组，方便移动其他标签组/标签页到新分类/新标签组。
- 支持列表页快捷键（目前只添加了分类、标签组的上下移动排序的快捷键操作，后续可根据需求添加其他功能的快捷键操作）。
- 支持标签组按名称和创建时间排序。
- 支持一键复制标签组所有标签页的链接, 复制链接支持自定义模板。
- 支持标签页手动去重。
- 支持多选标签页、复制标签页、跨标签组移动或复制。
- 标签页支持自定义编辑修改标题和url。

### 偏好设置
- 更多设置项可前往插件 `管理后台>偏好设置` 查看或查看用户指南。

### 远程同步功能

- 远程同步支持 `gists` 和 `webDAV` 两种类型。
  - gists同步: 您可根据需求将标签页同步到自己的 github 和 gitee 账号，只需要配置自己的 access token 即可（注意 token 权限只勾选 gists 操作），后期看看能否扩展配置其他平台方案。
  - webDAV同步: 您可根据需求将标签页同步到自己的 webDAV 网盘，只需要配置 webDAV 的 url，username，password即可（支持配置多个 webDAV 账号）。
- 支持标签页和偏好设置的远程同步。
- 自动同步: 支持自动同步功能，可设置开启/关闭、同步频率、开启时段、同步方式等。

注意，目前`合并推送`模式不进行diff对比删除操作，而是合并远程和本地，然后推送到远程，所以标签页是会增多的，想要同步删除操作，请删除标签页后手动`覆盖推送`到远程


## 功能截图

**温馨提示** 扩展插件在不断更新迭代，以下截图只是历史版本的效果，欢迎安装体验。

### 点击扩展图标
- 默认点击扩展图标，弹出popup面板 (如果配置项中未配置popup面板模块， 则单击效果为直接发送全部标签页)。
- popup面板，可快速访问 列表页，设置页面，导入导出页面，远程同步页面，回收站页面。
- popup面板，可快捷切换主题色。
- popup面板，可快捷访问和关闭当前打开的标签页。

![woootab-扩展图标点击1](https://github.com/user-attachments/assets/debe19ca-cd80-4ec9-a8d3-79de6dafb5a7)

![woootab-扩展图标点击2](https://github.com/user-attachments/assets/f441c6c5-6da3-4769-a8a7-6691c0263613)

### 右键菜单

原生「书签栏」入口可在单独授权后直接浏览、搜索、新建、编辑、移动、排序和删除 Chrome 书签与文件夹（Chrome 134+）。与 woootab 收藏分别存储，非空文件夹删除需确认。

本地开发版的收藏首页已改为自适应多列卡片，采用浅色卡片、深色标题与紫色选中态；组操作收进「打开／更多」，右侧打开标签面板保留并记住展开状态。已有用户只需重新加载扩展并刷新管理页，无需重装或更改收藏数据。

本地开发版网页右键提供八种发送范围及「最近的分组」页内弹窗，最多 15 组并包含中转站；支持准确域名排除／撤销。普通发送沿用关闭与管理页设置，写入失败保留页面。

本地开发版新增「保存到 woootab：原分组名」（Chrome）：用本版 woootab 将保存组打开为 Chrome 组后，组内新增页面可通过网页右键直接存回来源组，页面继续打开且不切换浏览位置。来源只在本次浏览器会话有效，重启或重载扩展后需重新打开组；没有来源时菜单禁用。操作步骤见 [用户指南](./GUIDE-zh.md#扩展右键菜单)。

右击扩展图标，展示右键菜单，可打开扩展管理后台页面。支持 一键发送 所有标签页、当前标签页、其他标签页、左侧标签页、右侧标签页。

![woootab-扩展图标右键菜单](https://github.com/user-attachments/assets/555a2ed0-50d3-4bb3-8008-c6e61792aa9c)

### 扩展管理后台-列表页
- 管理发送到woootab的标签页，支持分类，标签组管理。
- 左侧列表支持拖拽和快捷键排序，右侧面板展示当前分类中的所有标签组和标签页，可进行相应的操作。
- 支持标签组删除和跨分类移动，以及多选标签页删除和跨标签组移动。

![woootab-列表页](https://github.com/user-attachments/assets/244fb841-a036-42ca-9840-edb29b0e81db)

### 扩展管理后台-偏好设置页
您可根据自己的喜好，进行相应的偏好设置。

![woootab-偏好设置页](https://github.com/user-attachments/assets/18448d35-060c-47fe-9ad5-251b2324e7a0)

### 扩展管理后台-导入导出
目前支持 `woootab` 和 `OneTab`、`Toby`、`SessionBuddy`、`KepTab` 格式的数据导入。
- 支持导入 `OneTab`、`Toby`、`SessionBuddy`、`KepTab` 格式的列表并解析为 `woootab` 格式。
- 支持将列表导出到本地。

![woootab-导入导出](https://github.com/user-attachments/assets/48b6d09b-342c-448e-b235-ae54c4aae235)

### 远程同步功能
远程同步支持 gitee gists, github gists 和 webdav 同步。
- gists 同步：您可根据需求将标签页同步到自己的 github 和 gitee 账号，只需要配置自己的 access token 即可。
- webdav 同步：您可根据需求将标签页同步到自己的 webDAV 网盘，只需要配置 webDAV 的 url，username，password即可（支持配置多个 webDAV 账号）。

**注意**：
- gists token 权限只勾选 gists 操作
- 合并推送不进行diff对比删除操作，而是合并远程和本地，然后推送到远程，所以标签页是会逐渐增多的，想要同步删除操作的话，请删除标签页后手动覆盖推送到远程

![woootab-远程同步功能](https://github.com/user-attachments/assets/446c6b94-55ad-46b3-a790-45e29027ee05)

### 主题色切换
插件支持主题色切换，您可以在扩展管理后台页或者 popup 弹窗中进行切换。

![woootab-主题色切换](https://github.com/user-attachments/assets/33ba956f-6801-490d-8507-b28854a8c0bc)

### 亮色/暗黑主题切换
插件支持亮色/暗黑主题切换，您可以在扩展管理后台页中进行切换。

![woootab-亮色-黑暗主题切换](https://github.com/user-attachments/assets/148d9f26-d1ad-4f1c-909a-02ad099432c2)

### 切换语言
插件支持语言切换，您可以在扩展管理后台页进行切换。

![woootab-切换语言](https://github.com/user-attachments/assets/ce9a7a2d-8b71-400a-98dd-e76cb565c021)

### 全局搜索
插件支持在任意网页进行全局搜索保存在 woootab 的标签页(支持标签名和 URL 链接)。

![woootab-全局搜索1](https://github.com/user-attachments/assets/6e94258d-75f5-4964-8b3b-a8fdefd93b94)

![woootab-全局搜索2](https://github.com/user-attachments/assets/a799282c-f702-4133-9478-bccf048d0a9d)

### 扩展管理后台-回收站
- 分类、标签组、标签页删除后，会保留到回收站，您可将回收站的分类、标签组等还原到列表页或者彻底删除。

![woootab-回收站](https://github.com/user-attachments/assets/2f22b6d3-ccf0-4939-a905-b781b74b25e9)


## 使用
- 点击扩展图标，打开popup面板，显示当前已打开的标签页列表，可快速访问扩展管理后台，快速切换主题。
- 右击扩展图标，展示快捷操作菜单，可发送标签页到扩展管理后台。
- 打开**管理后台**，可进行语言切换和主题切换。
- 打开**管理后台**，可进行亮色/暗黑主题切换。
- 打开**管理后台 > 标签列表**页，查看已发送的标签页列表，支持分类和标签组管理。
- 打开**管理后台 > 设置**页，可保存扩展的偏好设置。
- 打开**管理后台 > 导入导出**页，可进行 woootab、OneTab、Toby、SessionBuddy、KepTab 格式的标签页导入导出操作。
- 打开**管理后台 > 同步**页，可根据需求将标签页同步到自己的 github 和 gitee 账号，只需要配置自己的 access token 即可（注意 token 权限只勾选 gists 操作）。
- 打开**管理后台 > 回收站**页，可查看和管理从标签列表页中删除的分类、标签组、标签页，并进行还原和删除操作。

### 备注
出于安全原因，在 Firefox 中，可能不允许使用特权 URL，例如：
- chrome: URL
- javascript: URL
- data: URL
- file: URL
- Firefox 的特权 about: URL（例如，`about:config`、`about:addons`、`about:debugging`）。非特权 URL（例如 `about:blank`）是允许的。

如果页面链接符合上述场景，点击链接可能无法打开页面，请手动复制链接进行访问。

## 沟通交流

### QQ群: 924270240

<img width="300" alt="woootab交流群" src="https://github.com/user-attachments/assets/f773c96e-8f4f-4e53-9ffa-20c11690675a">

## 参考链接
- [Chrome for Developers - Extensions > API 参考](https://developer.chrome.com/docs/extensions/reference/api?hl=zh-cn)
- [Mozilla for Developers - WebExtensions API 文档](https://developer.mozilla.org/zh-CN/docs/Mozilla/Add-ons/WebExtensions)
- [WXT 官网](https://wxt.dev/)
- [Ant Design](https://ant-design.antgroup.com/index-cn)
- [React Router](https://reactrouter.com/)
- [styled-components](https://styled-components.com/)
- [react-intl](https://formatjs.io/docs/react-intl)
- [pragmatic-drag-and-drop](https://atlassian.design/components/pragmatic-drag-and-drop/about)


## 插件开发

见 [woootab 贡献指南](./CONTRIBUTING-zh.md)

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=web-dahuyou/NiceTab&type=Date)](https://www.star-history.com/#web-dahuyou/NiceTab&Date)
