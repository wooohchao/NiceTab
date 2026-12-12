const messages = {
  'workspace.clearSearch': 'Очистить поиск',
  'workspace.popupOpenWorkbench': 'Открыть панель',
  'workspace.importPlaceholder':
    'Вставьте экспортированные данные или выберите локальный файл',
  'workspace.preferenceTransferDescription':
    'Сохраните настройки или восстановите их из локального файла.',
  'workspace.currentPreferences': 'Текущие настройки',
  'workspace.preferenceTransferScope':
    'Содержит сохранённые параметры всех {count} разделов настроек.',
  'workspace.syncConfigTransferDescription':
    'Перенесите удалённые подключения или восстановите их из локального файла.',
  'workspace.currentSyncConfiguration': 'Удалённые подключения',
  'workspace.syncConfigTransferScope':
    'Содержит параметры и учётные данные Gist и WebDAV. Храните файл в безопасном месте.',
  'workspace.localFileImport': 'Импорт из локального файла',
  'workspace.importModeHint':
    'Добавление сохраняет данные; объединение сопоставляет одноимённые группы; замена перезаписывает текущий список.',
  'workspace.openGroup': 'Открыть группу',
  'workspace.lockGroup': 'Заблокировать',
  'workspace.unlockGroup': 'Разблокировать',
  'workspace.starGroup': 'В избранное',
  'workspace.popupSearchUnavailable':
    'Для поиска включите модуль открытых вкладок в настройках.',
  'workspace.importLocked':
    'Перед импортом с заменой разблокируйте категории и группы в списке.',
  'workspace.allContent': 'Все элементы',
  'workspace.workbenchTitle': 'Рабочее пространство',
  'workspace.popupIcons': 'Значки',
  'workspace.popupWorkbench': 'Панель',
  'workspace.popupHelp': 'Справка',
  'workspace.popupCollect': 'Собрать',
  'workspace.popupHibernate': 'Сон',
  'workspace.popupRefresh': 'Обновить',
  'workspace.popupSearchTabs': 'Поиск названий или URL',
  'workspace.popupTabCount': '{count} вкладок',
  'workspace.popupCollected': 'Вкладки собраны с текущими настройками отправки.',
  'workspace.snapshotDescription':
    'Сохраните рабочее пространство и вернитесь к привычному контексту.',
  'workspace.transferDescription': 'Переносите коллекции и сохраняйте резервные копии.',
  'workspace.recycleDescription':
    'Восстанавливайте удалённые категории, группы и вкладки.',
  'workspace.snapshotSearch': 'Поиск снимков или вкладок',
  'workspace.recycleSearch': 'Поиск удалённых элементов',
  'workspace.sectionSearch': 'Поиск разделов переноса',
  'workspace.dataMigration': 'Перенос данных',
  'workspace.removedContent': 'Удалённые элементы',
  'workspace.snapshotCount': '{count} снимков',
  'workspace.tabCount': '{count} вкладок',
  'workspace.groupCount': '{count} групп',
  'workspace.recordCount': '{count} записей',
  'workspace.scheduledDescription':
    'Снимки окон сохраняются по расписанию, заданному в настройках.',
  'workspace.autoSnapshotDescription':
    'Последний снимок окна позволяет восстановить вкладки и группы.',
  'workspace.snapshotSettings': 'Настройки снимков',
  'workspace.importDescription': 'Перенесите коллекции из других инструментов.',
  'workspace.exportDescription': 'Сохраните резервную копию ссылок.',
  'workspace.transferScope': 'Экспортируются только сохранённые вкладки',
  'workspace.overwriteConfirm':
    'Заменить текущие категории и группы? Перед заменой будет сохранена локальная копия.',
  'workspace.importPreview': 'Будет импортировано {groups} групп и {tabs} вкладок.',
  'workspace.downloadImportBackup': 'Скачать копию до импорта',
  'workspace.permanentDelete': 'Удалить навсегда',
  'workspace.recoverSelected': 'Восстановить выбранное',
  'workspace.deleteSelected': 'Удалить выбранное',
  'workspace.space': 'Моё пространство',
  'workspace.myBookmarks': 'Мои закладки',
  'workspace.description': 'Полезные ссылки в упорядоченном пространстве.',
  'workspace.bookmarkDescription': 'Сохраняйте и находите полезное содержимое.',
  'workspace.category': 'Категория',
  'workspace.independent': 'Закладки',
  'workspace.allGroups': 'Все группы',
  'workspace.starred': 'Избранные',
  'workspace.locked': 'Заблокированные',
  'workspace.defaultOrder': 'Исходный порядок',
  'workspace.nameOrder': 'По имени',
  'workspace.gridView': 'Сетка',
  'workspace.listView': 'Список',
  'workspace.organizeHint':
    'Перетаскивайте карточки для сортировки или перемещайте через меню «Ещё».',
  'workspace.bookmarkOrganizeHint':
    'Закладки и группы хранятся отдельно. Перемещение и порядок — через меню «Ещё».',
  'workspace.savedInBrowser': 'Сохранено в этом браузере',
  'workspace.navigation': 'Категории и группы',
  'workspace.findFolders': 'Найти папку',
  'workspace.folders': 'Папки',
  'workspace.bookmarks': 'Закладки',
  'workspace.newGroup': 'Новая группа',
  'workspace.localStatus': 'Сохранено локально',
  'workspace.tools': 'Синхронизация и настройки',
  'workspace.savedTabs': 'Сохранённые вкладки',
  'workspace.search': 'Поиск вкладок, адресов или групп',
  'workspace.panelCurrentWindow': 'Текущее окно',
  'workspace.panelCollect': 'Сохранить',
  'workspace.panelCollectSuccess':
    'Выбранные страницы сохранены. Вкладки остаются открытыми.',
  'workspace.panelCollectFailed':
    'Не удалось сохранить. Выберите доступную группу и повторите. Вкладки остаются открытыми.',
  'workspace.panelNoTabs': 'Выбранные вкладки закрыты или не содержат адреса.',
  'workspace.panelPinned': 'Закреплённые вкладки',
  'workspace.panelSelectAll': 'Выбрать все',
};
export default messages;
