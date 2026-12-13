# Changelog

This document records the version update logs.

For the most detailed and up-to-date release notes, see [GitHub Releases](https://github.com/web-dahuyou/NiceTab/releases).

---

## Unreleased (local development build)

- Browse 658 bundled Catppuccin Latte site icons in a continuous scrolling grid with pinned filters. Filter by category, search by name or pick a random match. Previously saved icons are unchanged.
- The development build uses a single compact layout without the expand button or popup theme picker.
- Drag a folder icon to preview a group moving into place as adjacent groups slide aside. Sidebar icons show locks, stars, or a lock with a gold star. Hover or use keyboard focus to reveal shortcuts without changing group or folder order. Bookmark stars are stored locally in the extension. Fixed the staging area arrow contrast and hover alignment.

- Group actions expand and collapse smoothly alongside the cards. Wide views include button labels, while narrow views keep the icons. Reduced motion skips the transition.

- Click the folder icon in saved tabs and bookmarks to toggle a row of actions below the group heading. Headings no longer show counts. Clicking the group name still opens the group.

- Updated colors and interaction feedback across snapshots, import/export, the recycle bin, sync, settings, and the toolbar popup.

- Saved tabs and bookmarks now use 48px single-line grid cards with a site icon and title. Untitled cards keep their address visible. List view still shows addresses.

- Saved tabs and bookmarks now use soft card tints from site icons, lighter group borders, and consistent hover, press, and keyboard focus feedback. Layout, button positions, and actions are unchanged.

- Recent groups now open a compact, centered in-page scope picker with the source tab and eligible counts. It stays open when the pointer moves away. Press Esc to cancel.

- Gist main data and recovery backups now use distinct woootab descriptions and separate tab, bookmark, and settings filenames, with `.backup` suffixes for recovery files. Legacy NiceTab Gists remain discoverable and readable; pushes rename files in place while preserving IDs and custom descriptions. Settings now distinguish Gist descriptions from filenames.

- Replaced background new-tab redirects with a native override entry. The default workbench renders in place with the browser-language New Tab title and an empty omnibox ready for typing. In-memory workbench navigation avoids dashboard URLs or hash fragments. Custom and browser-native page choices remain available.

- Added a shared tinted heading panel to all ten settings sections, combining the page title, section summary, and Save controls with a section icon and counter. Save, the counter, and field controls share one right inset, preserving themes, responsive layout, saving, and unsaved-change protection.

- Replaced favicon loading spinners with an immediate local static placeholder while icon lookup, image loading, or recovery is pending. Ready icons replace the placeholder; custom rules, caching, and recovery remain intact. Displaying saved cards does not open their web pages.

- Unified saved-tab and bookmark dragging with full-card placeholders, faded previews, and animated reflow, including ordering, cross-group moves, and cancellation. Bookmark drops use native sibling indexes and retain lock/read-only checks. Shifted navigation tabs right and left-aligned titles; centered settings/sync sections with fewer separators and aligned number/unit and action columns.

- Made Workbench (saved tabs) an explicit new-tab choice and the default for new installations, preserving existing selections. Added setting guidance and fixed missed redirects when URL and loading notifications arrive separately; the selected page opens in the same tab.

- Polished every sync and settings section with consistent navigation icons, text rails, and control spacing. Context-menu ordering now uses full-width vertical rows with aligned move controls. Title rules, time ranges, number inputs, and template shortcuts use consistent spacing without nested input borders. Aligned sync-history text and unified Gist/WebDAV editor switches and removal controls, including keyboard-accessible WebDAV removal. The sync-settings link has one focus stop; existing save, confirmation, and permission flows are retained.

- Unified list and bookmark cards around one top-right More menu, removing direct delete and selection controls. Moved group More and Collapse controls to the left, using fixed title columns, 32px buttons, and 8px gaps to align icons across rows. Bookmark cards and group rows open their links while retaining native bookmark permissions and editing/moving operations. Saved-tab cards retain modifier keys and restore protections; menu actions do not trigger opening.

- Fixed recent-group native submenu movement by updating only changed menu properties. Unchanged parent IDs are no longer resent to Chrome, preventing open children from being moved to the end of their sibling list.

- Aligned management-page headings with snapshot statistics, import labels and input text, recycle counts, and settings headings. Recycle checkboxes, snapshot icons, and connection symbols now share the Back control’s center line. Configuration transfer sections reuse the common card structure; existing operations and frozen list/bookmark styles remain intact.

- Added a shared Back control to all seven management pages and a disabled root control to the toolbar popup. Back prefers the local parent, then pages visited during the current workbench session, and disables at the first entry. Shared icon/text rails fix the bookmark heading’s 9px center offset while retaining unsaved-settings protection.

- Fixed the 8px text offset caused by an inherited calculation using the old icon rail. Page headings, group names, and first-column cards now share a text origin. Reviewed management pages and aligned snapshot identity, native bookmark sync cards, sync icons and switches, and recycle action columns with the approved shared structure and styles, preserving data and action handlers. Aligned sync configuration labels, password controls, WebDAV fields, and snapshot detail drawer structure with the shared design.

- Aligned the workbench add/chevron action column and back/folder leading column. Reused the approved icon editor structure and styles, keeping three equal scope columns in Chrome popups and restoring the header, target, icon grid, and footer appearance. Existing rule management and real save/failure handling are retained.

- Removed the extra bottom fade that extended beyond the saved-tabs panel and doubled its rounded edge. Preserved the panel corner, border, and native scrolling.

- Fixed Chrome action popup sizing against its initial viewport by using independent 464/560px widths and a 600px content height. Prevented text-overflow rules from revealing the staging-area menu over its chevron. Bookmark bars now act as section entries, with first-level folders shown directly in navigation and correct expand/collapse arrows; native parent IDs, permissions, and sync scope are preserved.

- Integrated the approved OpenDesign source CSS, fonts, icons, and text-overflow display script in their original order. Dashboard, bookmarks, admin pages, and popup now use the prototype view structure; legacy styles are layered below it. Corrected wrapped search prefixes, directory text, live-tab checkboxes, and popup action columns while retaining real storage, native bookmarks, sync, and pre-import backups.

- Corrected directory trailing columns, add-icon centering, sidebar tool rows, and footer height. Idle resize handles are transparent while hover and drag feedback remain. Matched the opened-tabs heading layout and tied its close action to the existing narrow-panel state.

- Implemented the approved full workbench across seven admin pages, all ten settings sections and 47 fields, popup, and related overlays, with shared light/dark styling, geometry, and narrow-window layouts. Saved tabs and native bookmarks retain separate data and real actions; local folder locks also protect bookmark sync pulls.
- Imports now validate formats, summarize and confirm writes, and back up before overwrite; locked collections block overwrite. Preference imports preserve valid legacy fields, validate types/ranges, and include the scheduled snapshot limit. Added per-tab/selected recycle recovery, distinct partial/failed snapshot feedback with retry, four sync modes and cross-connection history, and continue/discard/save-and-leave choices for settings.

- Disabled and cleared toolbar count badges; aligned popup actions in three fixed columns with the shared purple style. Added local site/page/safe-wildcard icon rules, built-in choices, image upload, rule management, and restore. Changes affect real page favicons and shared icon views, preserve originals across SPA changes and snapshots, isolate private originals, and roll back blocked application without changing sync protocols.

- Unified the dashboard around compact Markoob-inspired rows: 48px cards, 18px favicons, and soft blurred backdrops reusing loaded site icons. Aligned name/edit/count columns and toolbars, fixed bookmark chevrons and sidebar footer overlap, and extended the shared navigation and restrained styling to snapshots, import/export, and the recycle bin. The sidebar now explicitly creates sibling categories while the main action creates groups; existing hierarchy and operations are preserved.

- Rebranded current product UI as woootab with original purple W/stacked-tab SVG and PNG icons, entry titles, four-language menus, and current help; retained storage keys, sync protocols, upstream links, and custom titles.
- Applied the latest workspace design to saved tabs and native bookmarks: independently scrolling panels, compact navigation/batch tools, grid/list views, filters, and collapsible groups; live tabs show counts and can be collected into a selected saved group.
- Added optional native bookmarks bar sync through existing GitHub/Gitee Gist and WebDAV channels, with a local switch, manual/automatic merge and overwrite, and local/remote backups. Partial deletion failures protect the original recovery backup and block another overwrite.
- Fixed unrelated tab events rebuilding the entire native context menu and disrupting recent-group hover, using incremental registration with definitions retained across worker suspension.
- Fixed IME candidate Enter ending renames early and Enter/blur submitting twice; intentional spaces are preserved.
- Added native nested context menus with eight direct send scopes, up to 15 recent saved-group targets, distinct selected-tab and single-tab actions, and exact-hostname exclusion with owned-rule undo. Actions use the context tab’s window and leave tabs open when a target is deleted or writing fails; source-group saving stays separate.
- Fixed the expanded Opened Tabs panel header overlapping the saved-tabs controls; restored its default visibility and saved collapse preference.
- Added native Chrome bookmarks bar management behind optional permission: browse, search, create, edit, move, reorder, and confirm deletion of bookmarks and folders, with protected roots and managed nodes kept separate from NiceTab saved tabs.
- Redesigned the saved-tabs home page with a responsive pale card grid, category heading, search entry, compact Open/More group menus, and an Opened Tabs panel that remembers its expanded or collapsed state. Existing users get the layout on refresh. Group-level virtual scrolling is retained, with horizontal drop positions and cross-row dragging; saved data and group names remain unchanged.
- Added a Chrome context-menu action to save the current page back to the saved group it was opened from, keeping the tab, native group, and browsing focus unchanged. Source IDs are used instead of names; unavailable sources disable the menu. Existing locked entries and duplicate-tab preferences are respected. Source links last for the current browser session; reopen groups after restarting Chrome or reloading the extension.

---

## v3.0.9
**Release Date:** December 7, 2026

- Added right-click menus for categories and tab groups in the left Directory Tree
- The Directory Tree now supports merging multiple selected tab groups into one group
- The Directory Tree now scrolls automatically when a category or tab group is dragged near its top or bottom edge
- Added a **Create Tab** action to save new tabs directly to a tab group on the List Page
- Global Search now supports moving multiple selected tabs to another group at once

---

## v3.0.8
**Release Date:** November 23, 2026

- Added scheduled snapshots.
- You can now open categories, tab groups, and tabs in the current window, a new window, or a new incognito window. These options are also available for global search results, items in the Recycle Bin, and items on the new tab page.
- Added domain sorting within tab groups, sorting by base domain and then subdomain to keep tabs from the same domain together
- The left directory tree now supports selecting multiple tab groups. You can drag them together, remove them, move them to another category, or open them in the current window, a new window, or a new incognito window.
- Optimized favicon retrieval and caching logic

---

## v3.0.7
**Release Date:** October 31, 2026

- Adjusted the theme color list for Dark Mode
- Adjusted the theme tokens for Dark Mode

---

## v3.0.6
**Release Date:** October 25, 2026

- Change the caching method of the tab favicon to indexedDB
- Optimized tab event listening in the right panel
- Added scrollbar styles for Firefox

---

## v3.0.5
**Release Date:** October 18, 2026

- Optimized favicon retrieval logic
- Style changed of the send-target-modal
- Added unit test cases

---

## v3.0.4

**Release Date:** September 30, 2026

- Added snapshot management with manual history and the latest automatic snapshot
- Added import/export for remote sync configuration (Gists / WebDAV)

---

## v3.0.3

**Release Date:** September 7, 2026

- Added Russian language support
- Adjusted the sidebar drag interaction on the Admin Page
- Adjusted the z-index of the floating button group in the bottom-right corner of the home page

---

## v3.0.1

**Release Date:** August 9, 2026

- Tab group header now supports sticky scroll behavior
- Optimized URL detection logic in the search box
- Optimized the logic for sending loading tabs
- Added support for browser's incognito mode
- Multilingual adjustment

---

## v3.0.0

**Release Date:** July 13, 2026

- Added a new feature and configuration item to customize the browser's newtab page

---

## v2.9.2

**Release Date:** June 25, 2026

- Added remote disaster recovery backup feature
- Left sidebar (Directory Tree) and right panel (Opened Tabs Panel) now support drag-to-resize for width adjustment
- Added dropdown menus for categories and tab groups in the left directory tree

---

## v2.9.1

**Release Date:** June 12, 2026

- Improved multilingual support and added Shift key multi-selection tips

---

## v2.9.0

**Release Date:** June 10, 2026

- Added English GUIDE.md
- Added Traditional Chinese language support
- Directory selection modal supports creating categories and tab groups
- Added **Opened Tabs Panel** on the right side of the List page

---

## v2.8.8

**Release Date:** April 27, 2026

- Fixed an issue where `Send All Tabs` would overwrite existing tab groups
- Added `confirmBeforeDeletingGroups` setting
- Page title overwrite and domain exclusion configurations support wildcard patterns
- Added independent auto-sync switches for Gist and WebDAV
- Added persistent storage for pinned tabs switch in Popup Panel

---

## v2.8.7

**Release Date:** April 9, 2026

- Tab list now supports multi-selection using the Shift key
- Added new configuration option: `Create a new tab group when sending a single tab?`
- Added pinned tabs switch in Popup Panel
- Added action buttons for tab groups

---

## v2.8.6

**Release Date:** February 4, 2026

- Added new configuration option: `The order when opening multiple tabs:`
- Added new configuration options and filter options

---

## v2.8.5

**Release Date:** January 18, 2026

- Added new context menu items
- Added flashing badge after configuration changes

---

## v2.8.4

**Release Date:** December 19, 2025

- Restore previously opened tabs after launching the browser
- Added compact mode for Popup Panel
- Added tab context menu item for Firefox: `Send Current Tab`
- Added light/dark mode configuration option (follow system mode)

---

## v2.8.3

**Release Date:** December 11, 2025

- Firefox native tab groups API support

---

## v2.8.2

**Release Date:** November 17, 2025

- Fine-tune the English translation
- Remote sync supports custom directories

---

## v2.8.1

**Release Date:** October 20, 2025

- The tabs support multi-select and drag-and-drop
- Added page title customization feature
- added context menu item: `Hibernate Other Tabs`
- Added configuration option: `Sync preferences along with list data?`

---

## v2.7.8

**Release Date:** September 29, 2025

- Added configuration options (with customization support) for context menu
- Close **Global Search Panel** when pressing `ESC`
- Updated `User Guide`

---

## v2.7.7

**Release Date:** September 10, 2025

- Added `User Guide`
- Added configuration option: `Auto-hibernate when opening multiple tabs?`
- `User Guide` localization
- Support import/export `HTML` format bookmark

---

## v2.7.6

**Release Date:** June 30, 2025

- Added auto-sync time unit configuration, supporting minute-level and hour-level intervals
- Added sync status reset button
- Added configuration for remote sync active time ranges
- Added keyboard shortcut for remote sync
- Optimized error messages for sync request
- Added new feature for tabs: reordering by name
- Added lint and format configuration for project

---

## v2.7.5

**Release Date:** June 12, 2025

- Added category locking feature
- Global search supports multi-select operations
- Added configuration option: `Position for inserting tab groups when moving or inserting them into the target category:` (top/bottom)
- Send tabs target selection modal remembers last selected category and tab group
- Removed virtual scrolling threshold configuration
- Fixed default selecting issue when first entering settings page

---

## v2.7.4

**Release Date:** May 29, 2025

- Interaction and style adjustments
- Tab group and tab interaction adjustments
- Added configuration for tab group action button style
- Popup panel displays tab groups
- Feature and style optimizations

---

## v2.7.3.1

**Release Date:** May 14, 2025

- Fine-tune the English translation
- Reduce the scope of the multi-select box
- Multi-selected tabs support batch opening
- Filter special characters

---

## v2.7.3

**Release Date:** April 27, 2025

- Added **Global Search** modal and keyboard shortcuts
- Added copy feature for tab group and tabs
- Added configuration option: `Position for inserting tabs when moving or inserting them into the target tab group:` (top/bottom)
- Tabs now support multi-selection and batch operations

---

## v2.7.2

**Release Date:** April 16, 2025

- SessionBuddy extension data adaptation
- Split modules for Settings page form, added menu navigation
- Adjusted the responseType to `text` for gist raw_url request

---

## v2.7.1

**Release Date:** April 3, 2025

- English localization updates
- Fixed issue where tabs are not automatically closed after sending in popup panel
- Removed repositioning when removing selected tab groups, maintaining original position
- Save and restore currently selected category or tab group (stored independently per window)
- Interaction and style scope control optimization for shadowDOM in ContentScript

---

## v2.7.0

**Release Date:** March 28, 2025

- Upgraded WXT version
- Added CONTRIBUTING documentation
- Enabled virtual scrolling for Recycle Bin page
- Firefox compatibility
- Create and restore snapshot feature
- Firefox browser Support

---

## v2.6.4

**Release Date:** March 13, 2025

- Enhanced internationalization type safety
- Preferences interaction optimization
- Fine-tune the English translation
- Feature optimizations: link style adjustments for tab, global search, favicon retrieval optimization

---

## v2.6.3

**Release Date:** February 28, 2025

- Initialize state data on startup
- Added directory selection modal in Admin Page
- Popup panel action buttons collapse into dropdown menu
- Added manual hibernation for tabs
- Foreground/background opening configuration for tabs
- Added configuration option: `Restore the named group as a browser tab group?`

---

## v2.6.2

**Release Date:** February 18, 2025

- Send tabs action buttons optimization for Popup panel
- Format auto-detects for import data
- Context menus logic adjustment
- Added Toby extension data format

---

## v2.6.1

**Release Date:** February 16, 2025

- Feature optimizations
- Fine-tune the English translation
- Added KepTab extension data format
- Interaction optimizations
- Fixed reordering issue when all tab groups in a category are starred
- Multi-window data sync, runtime message optimization

---

## v2.6.0

**Release Date:** January 9, 2025

- Added auto-sync feature and related configuration options
- Bump nanoid from 3.3.7 to 3.3.8
- Fine-tune the English translation

---

## v2.5.13.1

**Release Date:** December 24, 2024

- Fine-tune the English translation
- Title position adjustment for Divider Component
- Version Adjusted

---

## v2.5.13

**Release Date:** December 23, 2024

- Added preferences for remote sync
- Added import/export feature for preferences

---

## v2.5.12

**Release Date:** December 18, 2024

- Adjusted sort-by-time icon, updated privacy policy
- Bug fixes and new configuration options
- Preserve locked tabs when setting auto-deleting tabs after opening

---

## v2.5.11

**Release Date:** December 6, 2024

- Fine-tune the English translation
- New features and interaction optimizations
- Feature Optimizations
- Added tab group reordering by creation time
- Navigate to specific tab After searching and clicking on it
- Added action module and reload button in Popup panel
- Added dropdown menu with reload, send all tabs, and other operations in Admin Page
- Auto-clears once a day for **Recycle Bin**

---

## v2.5.10

**Release Date:** December 2, 2024

- Interaction optimization
- Auto-confirm on `Enter` key in tab info modal
- Display "Expand All" button in list page
- Added URL exclusion and configuration for Sending tabs
- Fixed issue for tab removing in Popup panel

---

## v2.5.9

**Release Date:** November 26, 2024

- Performance optimization

---

## v2.5.8

**Release Date:** November 22, 2024

- Bump cross-spawn from 7.0.3 to 7.0.6
- Isolated styles to prevent style and theme pollution

---

## v2.5.6

**Release Date:** November 18, 2024

- English localization updates
- Supports selecting specific directory for Sending tabs
- Adjusted stopPropagation

---

## v2.5.5

**Release Date:** November 14, 2024

- Added configuration option for popup panel and click interaction for extension icon
- Fine-tune the English translation

---

## v2.5.4

**Release Date:** November 10, 2024

- Display current extension version
- Version display when upgrade available
- New configuration options, export content adjustments

---

## v2.5.3

**Release Date:** November 6, 2024

- Support pushing local data to all remote storage with one click

---

## v2.5.2

**Release Date:** October 25, 2024

- Bug fixes and interaction adjustments
- Version update

---

## v2.5.1

**Release Date:** October 23, 2024

- Experience optimization: disable drag-and-drop when the tab list is in edit mode
- Added configuration option: `Open tab group in a new window?`
- Optimization of favicon icon link url

---

## v2.5.0

**Release Date:** October 18, 2024

- Added WebDAV sync
- Nicetab-message style adjustments for Content-scripts
- Dynamic switching for lang attribute

---

## v2.4.0

**Release Date:** October 10, 2024

- Support commands shortcuts, added authorization
- Added configuration option: `Open NiceTab Admin Page when sending tabs?`
- Added configuration option: `Display ContextMenu on your webpage?`

---

## v2.3.1

**Release Date:** October 6, 2024

- The tab supports foreground opening and background silent opening
- Added configuration option: `Display the number of open tabs on the extension icon?`
- Added persistent storage for UI state
- Added authorization prompt message for the next version

---

## v2.3.0

**Release Date:** September 30, 2024

- Support tab and URL search functions

---

## v2.2.8

**Release Date:** September 23, 2024

- Added QR code viewing function for tabs
- The tab list enables virtual scrolling based on the situation

---

## v2.2.7

**Release Date:** September 20, 2024

- Added tab threshold setting for current category (default 500), removed "Show More" button

---

## v2.2.6

**Release Date:** September 15, 2024

- Optimization of large data list, import and export loading
- Rendering optimization for large data volume on list pages and import/export pages

---

## v2.2.4

**Release Date:** September 10, 2024

- Context menus updated

---

## v2.2.3

**Release Date:** September 10, 2024

- Fixed GitHub API sync issue

---

## v2.2.2

**Release Date:** September 7, 2024

- Remote sync error handling

---

## v2.2.1

**Release Date:** September 7, 2024

- Feature and style optimizations

---

## v2.2.0

**Release Date:** September 3, 2024

- Upgraded WXT version
- Fully supports for light/dark theme switching
- Updated feature screenshots

---

## v2.1.0

**Release Date:** August 25, 2024

- Overwrite confirmation reminder for remote sync
- Copy links within tab group
- Hover to display title and link for tabs
