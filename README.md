# woootab

woootab is a local customization of NiceTab. Upstream attribution, license, store links, and data protocols remain unchanged; historical screenshots may show the original brand. Keep the existing unpacked extension path: click Reload at `chrome://extensions` and refresh the page. Do not uninstall. Existing data and custom page titles are retained.

The saved-tabs and bookmarks pages use the purple workspace design with independently scrolling navigation, collection, and live-tab panels. Saved tabs offer grid/list views, starred/locked filters, and collapsible groups. Use the filter button beside the navigation search to enter batch selection; existing batch move, merge, and delete actions remain available. Select live tabs and click Collect, then confirm a category/group in the existing target dialog; collection keeps tabs open and does not change browsing focus.

In saved tabs and bookmarks, click the folder icon to show or hide actions below a group heading. Click the name to open the group or the arrow to collapse or expand its cards. Drag the folder icon up or down to reorder groups in a category or sibling folders in the browser’s bookmarks. Group dragging is disabled during search and alphabetical sorting. Nearby groups slide aside to preview the drop position. Sidebar icons show lock and star status. A small gold star on the lock indicates both. Hover over a row or focus it with the keyboard to reveal shortcuts that toggle these states without reordering groups. Bookmark folder stars are stored locally in the extension.

The dashboard and toolbar popup directly reuse the approved OpenDesign styles, fonts, icons, and load order while React retains real business operations. Run `node scripts/verify-opendesign.mjs` to verify copied assets; implementation notes are in repository file `docs/opendesign-source.md`.

<img src="./public/icon/128.png" width="96" height="96" alt="woootab" />

<p>
  English | <a href="./README-zh.md">中文</a> | <a href="./README-ru.md">Русский</a>
</p>

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/web-dahuyou/NiceTab)

## Overview

**Note** The extension is actively developed with ongoing updates. The screenshots below reflect history versions only. We encourage you to install the latest release for the most up-to-date experience.

- woootab is an `open source` browser extension that makes managing your browser tabs quick and convenient.
- The local brand is `woootab`, retaining compatibility with existing NiceTab imports and sync files.
- Similar to other tab management extensions like `OneTab`, `Toby`, `SessionBuddy`, `N-Tab` and `KepTab`. it supports browsers such as Chrome, Firefox, Microsoft Edge, and any Chromium based browser.
- Developed using `React` and based on the [`wxt framework`](https://wxt.dev/), which provides built-in templates for `Vanilla`, `Vue`, `React`, `Svelte`, and `Solid`.
- The UI is powered by the popular [`Ant Design`](https://ant-design.antgroup.com/) library.


## Extension Installation

- Google Chrome Web Store: [Chrome Web Store](https://chromewebstore.google.com/detail/fonflmjnjbkigocpoommgmhljdpljain)
- Microsoft Edge Add-ons: [Microsoft Edge Addons](https://microsoftedge.microsoft.com/addons/detail/ompjiaelpibiggcnanhbdblkhfdmkgnl)
  (Note that due to longer review times, the Edge store release may lag behind the Chrome version.)
- Firefox Browser Add-ons: [Firefox Browser Addons](https://addons.mozilla.org/firefox/addon/nice-tab-manager)

### Notes
For security reasons, Firefox may not allow privileged URLs such as:
- chrome: URLs
- javascript: URLs
- data: URLs
- file: URLs
- Firefox's privileged about: URLs (e.g., `about:config`, `about:addons`, `about:debugging`). Non-privileged URLs (e.g., `about:blank`) are allowed.

If a page URL matches any of the above cases, opening tab may not work. Please manually copy the URL to open it.


## Features

Comprehensive user guide | <a href="./GUIDE.md">woootab User Guide</a>

### General Features

- Browse Catppuccin Latte icons by category or name in the popup and apply one to a site or a single page.
- Supports sending all tabs, all tabs (all windows), currect tab group, current tabs, other tabs, left-side tabs, and right-side tabs in just one click.
- Supports sending native browser tab groups into woootab, and re-open them as native tab groups in your browser.
- Supports browser command shortcuts (open the woootab-Admin-Page, send all tabs, send the current tab, etc.).
- Preferences support.
- Supports snapshot management (manual, scheduled, and automatic snapshots).
- Offers **import** in multiple formats, with local file saving supported. Currently supports for `woootab`, `OneTab`, `Toby`, `SessionBuddy` and `KepTab`. More formats can be added later as needed.
- Supports a custom **Newtab page**, with the workbench as the default for new installations. Choose **Workbench (saved tabs)** under **Settings → Newtab Page → Open new tabs with** and save. Existing installations keep their saved choice. Native new tabs retain their title and an empty omnibox for direct search.
- **Remote sync**. Gist main data and recovery backups use distinct woootab names, with separate tab, bookmark, and settings files and legacy-backup reading support.
- Supports manual switch for **Light/Dark** themes.
- Supports **Theme color switch**, currently with several preset theme colors(More can be added later as needed).
- **Multilingual support**, currently Chinese, English, and Russian (contributions for more natural wording or additional languages are welcome).
- Supports **Recycle Bin** feature: deleted tabs, tab groups, and categories go to a recycle bin where you can restore or permanently delete them.
- Supports manually hibernate inactive tabs from memory. Hibernated tabs are still visible on the tab strip and will automatically reload when activated.

### List Management

- More features can be found in the `User Guide`.
- Manage categories, tab groups, and tabs. Includes easy saving, restoring, starring (favorites), locking, adding, deleting, editing, searching, and drag-and-drop reordering, etc.
- Supports global search for tab and URL, and jump straight to the result.
- Supports category locking, preventing accidental operations.
- Categories support expand/collapse, creation of categories and tab groups, making it easy to move other tab groups/tabs to new categories/groups.
- Supports keyboard shortcuts for certain operations, such as reordering categories or tab groups.
- Supports sorting tab groups by group name or creation time.
- Supports one-click copying of all links in a tab group, with a customizable link template.
- Supports manual deduplication of tabs.
- Supports multi-select tabs, move or copy tabs across tab groups.
- Tabs support custom editing of title and URL.

### Preferences

- More settings can be found in extension `woootab Admin Page > Settings` or refer to the `User Guide`.

### Remote Sync

- Supports both `Gists` and `WebDAV` sync.
  - Gists Sync: You can sync your data to GitHub or Gitee by configuring your personal access token (note, token permissions only check `gists` scope). Potentially more platforms may be supported in the future.
  - WebDAV Sync: You can sync your data to a WebDAV service by configuring the WebDAV URL, username, and password (supports multiple WebDAV accounts).
- Supports remote sync for both tab list and preferences.
- Auto Sync: Automatic synchronization is supported; you can enable/disable it and set syncing frequency and method.

**Note**: note that merging push do not perform a diff-comparison delete; it merges remote and local, then pushes to remote. To sync deletions, remove them locally and then manually overwrite the remote.

## Screenshots of Features

### Extension Icon (Popup)

- By default, clicking the `woootab` extension icon opens a popup panel where you can quickly access the list page, settings page, import/export page, sync page and recycle bin page.
- You can quickly switch theme colors or view/close the current open tab.
- If no popup modules are configured in preferences, clicking the extension icon sends all tabs to woootab by default.

![woootab-extension-icon-1](https://github.com/user-attachments/assets/debe19ca-cd80-4ec9-a8d3-79de6dafb5a7)

![woootab-extension-icon-2](https://github.com/user-attachments/assets/f441c6c5-6da3-4769-a8a7-6691c0263613)

### Right-Click Menu

The local build adds eight direct page-menu send scopes and an in-page scope picker for Recent groups (up to 15 groups, including the Staging Area), plus exact-hostname exclusion and undo. Ordinary Send actions retain close/dashboard settings and leave tabs open on write failure.

The local development build adds **Save to woootab: source group name** for Chrome. Open a saved group as a Chrome tab group using this build, then save newly added pages back through the page context menu while keeping the page open and focus unchanged. Source links last for the current browser session; reopen the group after restarting Chrome or reloading the extension. Without a source, the menu is disabled. See the [User Guide](./GUIDE.md#extension-right-click-menu).

The local development build uses a responsive card grid on the saved-tabs home page, with pale cards, dark titles, and purple selection accents. Group actions are compact Open/More menus, and the Opened Tabs panel remembers its expanded or collapsed state. Existing users only need to reload the extension and refresh the dashboard; reinstalling or changing saved data is unnecessary.

The native **Bookmarks Bar** page manages Chrome bookmarks and folders after optional permission (Chrome 134+): browse, search, create, edit, move, reorder, and confirm deletion. Browser bookmarks and woootab saved tabs remain separate.

- Right-clicking the extension icon reveals a quick-access context menu, you can open the `woootab Admin Page` (aka `Dashboard`) or try one-click actions to send all tabs, the current tab, other tabs, left-side tabs, or right-side tabs.

![woootab-right-click-menu](https://github.com/user-attachments/assets/555a2ed0-50d3-4bb3-8008-c6e61792aa9c)

### Tab List

- Manage sent tabs in categories and groups.
- The left panel supports drag-and-drop reordering and shortcuts sorting. The right panel displays all tab groups and tabs for the current category, and allows corresponding operations.
- You can easily delete tab groups or move them to other categories. Multiple tabs can also be selected and moved or deleted in bulk.

![woootab-list-page](https://github.com/user-attachments/assets/244fb841-a036-42ca-9840-edb29b0e81db)

### Preferences

- Customize various preference settings according to your own preferences.

![woootab-preferences](https://github.com/user-attachments/assets/18448d35-060c-47fe-9ad5-251b2324e7a0)

### Import/Export

- Currently supports import for `woootab`, `OneTab`, `Toby`, `SessionBuddy` and `KepTab` formats.
- You can import `OneTab`, `Toby`, `SessionBuddy` or `KepTab` data, and parse it into `woootab` format.
- You can export `woootab` data to local file.

![woootab-import-export](https://github.com/user-attachments/assets/48b6d09b-342c-448e-b235-ae54c4aae235)

### Remote Sync

Supports syncing via Gitee Gists, GitHub Gists, and WebDAV:
- Gists Sync: You can sync your data to your Github and Gitee accounts as needed, just configure your access token.
- WebDAV Sync: You can sync your data to a WebDAV service by configuring the WebDAV URL, username, and password (supports multiple WebDAV accounts).

**Note**:
- For gists, token permissions only check `gists` scope.
- Merging push sync does not perform a diff-comparison delete. It merges remote and local data, then pushes to remote, so tabs increase cumulatively. To sync deletions, remove them locally and then manually overwrite the remote.

![woootab-remote-sync](https://github.com/user-attachments/assets/446c6b94-55ad-46b3-a790-45e29027ee05)

### Theme Color Switching

You can easily switch theme colors in the management dashboard or the popup panel.

![woootab-theme-color-switch](https://github.com/user-attachments/assets/33ba956f-6801-490d-8507-b28854a8c0bc)

### Light/Dark Mode

Light and dark themes are available, which can be toggled in the management dashboard.

![woootab-light-dark-switch](https://github.com/user-attachments/assets/148d9f26-d1ad-4f1c-909a-02ad099432c2)

### Language Switching

Switch between Chinese, English, and Russian in the management dashboard.

![woootab-language-switch](https://github.com/user-attachments/assets/ce9a7a2d-8b71-400a-98dd-e76cb565c021)

### 全局搜索
Global search all the tabs saved in woootab (including tab title and tab URL).

![woootab-global-search-1](https://github.com/user-attachments/assets/6e94258d-75f5-4964-8b3b-a8fdefd93b94)

![woootab-global-search-2](https://github.com/user-attachments/assets/a799282c-f702-4133-9478-bccf048d0a9d)

### Recycle Bin

- Deleted categories, tab groups, or tabs go into the recycle bin.
- You can restore them back to the tab list or permanently delete them.

![woootab-recycle-bin](https://github.com/user-attachments/assets/2f22b6d3-ccf0-4939-a905-b781b74b25e9)

## Usage

- Click the extension icon to open the popup panel displaying the currently open tabs. From there, you can access the Admin Page or quickly switch themes, etc.
- Right-click the extension icon to display context menu items for sending tabs to woootab.
- In the Dashboard (Admin Page), you can switch languages and themes, or toggle light/dark mode.
- In `Dashboard > List` page, view all sent tabs organized by category and group.
- In `Dashboard > Settings` page, manage the extension's preferences.
- In `Dashboard > Import & Export` page, import or export tabs in woootab, OneTab, SessionBuddy, Toby or KepTab formats.
- In `Dashboard > Sync` page, sync tabs to your GitHub and Gitee accounts as needed, just configure your access token (note, token permissions only check `gists` scope).
- In `Dashboard > Recycle Bin` page, view and manage any deleted categories, tab groups, or tabs. You can restore or permanently delete them.

### Notes
For security reasons, Firefox may not allow privileged URLs such as:
- chrome: URLs
- javascript: URLs
- data: URLs
- file: URLs
- Firefox's privileged about: URLs (e.g., `about:config`, `about:addons`, `about:debugging`). Non-privileged URLs (e.g., `about:blank`) are allowed.

If a page URL matches any of the above cases, opening tab may not work. Please manually copy the URL to open it.

## Community & Feedback

Feel free to join our QQ group: 924270240

<img width="300" alt="woootab Community" src="https://github.com/user-attachments/assets/f773c96e-8f4f-4e53-9ffa-20c11690675a">

## References

- [Chrome for Developers - Extensions API Docs](https://developer.chrome.com/docs/extensions/reference/api)
- [Mozilla for Developers - WebExtensions API Docs](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions)
- [WXT Official Site](https://wxt.dev/)
- [Ant Design](https://ant-design.antgroup.com/)
- [React Router](https://reactrouter.com/)
- [styled-components](https://styled-components.com/)
- [react-intl](https://formatjs.io/docs/react-intl)
- [pragmatic-drag-and-drop](https://atlassian.design/components/pragmatic-drag-and-drop/about)

## Extension Development

See [woootab Contributing Guide](./CONTRIBUTING.md)

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=web-dahuyou/NiceTab&type=Date)](https://www.star-history.com/#web-dahuyou/NiceTab&Date)
