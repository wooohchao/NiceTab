import { LocaleKey } from './zhCN';

const ruRU: Record<LocaleKey, string> = {
  'settings.frozen.addTitleRule': 'Добавить правило заголовка',
  'settings.frozen.noTitleRules':
    'Пользовательских правил пока нет. Добавьте правило кнопкой ниже.',
  'settings.frozen.recordsUnit': 'записей',
  'settings.frozen.rangeTo': 'до',
  'settings.frozen.rangeStart': 'Время начала',
  'settings.frozen.rangeEnd': 'Время окончания',
  'settings.frozen.systemTheme': 'Как в системе',
  'settings.frozen.nav.search': 'Поиск содержимого',
  'settings.frozen.nav.interface': 'Интерфейс и фон',
  'settings.frozen.nav.workflow': 'Рабочий процесс',
  'settings.frozen.nav.basic': 'Основные настройки',
  'settings.frozen.pageDescription': 'Настройте пространство под свой рабочий процесс.',
  'settings.frozen.sidebarTitle': 'Настройки',
  'settings.frozen.search': 'Поиск разделов настроек',
  'settings.frozen.saved': 'Сохранено',
  'settings.frozen.unsaved': 'Не сохранено',
  'settings.frozen.saveChanges': 'Сохранить изменения',
  'settings.frozen.saveAndLeave': 'Сохранить и выйти',
  'settings.frozen.discard': 'Отменить изменения',
  'settings.frozen.stay': 'Продолжить редактирование',
  'settings.frozen.leaveTitle': 'Несохранённые изменения',
  'settings.frozen.leaveDescription':
    'Сохраните изменения перед выходом или отмените их.',
  'settings.frozen.footer':
    'Нажмите кнопку сохранения вверху, чтобы применить настройки.',
  'settings.frozen.sections': '{count} разделов настроек',
  'settings.frozen.noSections': 'Разделы не найдены',
  'settings.frozen.section.common.summary':
    'Начните с настроек, подходящих вашим привычкам.',
  'settings.frozen.group.common.0.title': 'Язык и оформление',
  'settings.frozen.group.common.0.description': 'Выберите язык интерфейса и тему.',
  'settings.frozen.field.language': 'Язык',
  'settings.frozen.field.themeType': 'Тема',
  'settings.frozen.group.common.1.title': 'Запуск и окна',
  'settings.frozen.group.common.1.description':
    'Выберите, когда открывать страницу управления.',
  'settings.frozen.field.openAdminTabAfterBrowserLaunch':
    'Открывать панель woootab при запуске браузера',
  'settings.frozen.field.openAdminTabAfterWindowCreated':
    'Открывать панель woootab при создании нового окна',
  'settings.frozen.field.autoPinAdminTab': 'Закреплять панель woootab',
  'settings.frozen.section.sendTabs.summary':
    'Настройте сбор вкладок, закрытие и обработку повторов.',
  'settings.frozen.group.sendTabs.0.title': 'Поведение при сборе',
  'settings.frozen.group.sendTabs.0.description':
    'Выберите место сохранения отправленных вкладок.',
  'settings.frozen.field.showSendTargetModal':
    'Показывать окно выбора папки при отправке вкладок',
  'settings.frozen.field.allowSendPinnedTabs':
    'Отправлять закреплённые вкладки в woootab',
  'settings.frozen.field.excludeDomainsForSending':
    'Не отправлять вкладки со следующих доменов',
  'settings.frozen.field.openAdminTabAfterSendTabs':
    'Открывать панель woootab при отправке вкладок',
  'settings.frozen.field.createNewGroupOnSendSingleTab':
    'Создавать новую группу при отправке одной вкладки',
  'settings.frozen.group.sendTabs.1.title': 'Закрытие и повторы',
  'settings.frozen.field.closeTabsAfterSendTabs':
    'Автоматически закрывать вкладки после отправки',
  'settings.frozen.field.actionAutoCloseFlags':
    'Автоматически закрывать вкладки при выбранных действиях.',
  'settings.frozen.field.allowDuplicateGroups': 'Сохранять дубликаты групп при отправке',
  'settings.frozen.field.allowDuplicateTabs': 'Сохранять дубликаты вкладок при отправке',
  'settings.frozen.section.openTabs.summary':
    'Выберите способ открытия ссылок и их сохранения.',
  'settings.frozen.group.openTabs.0.title': 'Открытие и восстановление',
  'settings.frozen.field.restoreInNewWindow': 'Открывать группу вкладок в новом окне',
  'settings.frozen.field.deleteAfterRestore':
    'Удалять вкладки из списка woootab после открытия',
  'settings.frozen.field.discardWhenOpenTabs':
    'Автоматически усыплять вкладки при открытии нескольких',
  'settings.frozen.field.openingTabsOrder': 'Порядок при открытии нескольких вкладок',
  'settings.frozen.group.openTabs.1.title': 'Быстрое открытие',
  'settings.frozen.field.silentOpenTabModifierKey':
    'Модификатор для открытия вкладки в фоне',
  'settings.frozen.field.openTabModifierKey':
    'Модификатор для открытия вкладки на переднем плане',
  'settings.frozen.field.unnamedGroupRestoreAsGroup':
    'Восстанавливать безымянную группу как группу вкладок браузера',
  'settings.frozen.field.namedGroupRestoreAsGroup':
    'Восстанавливать именованную группу как группу вкладок браузера',
  'settings.frozen.section.pageTitleConfig.summary':
    'Сделайте заголовки знакомых страниц узнаваемыми.',
  'settings.frozen.group.pageTitleConfig.0.title': 'Правила заголовков',
  'settings.frozen.group.pageTitleConfig.0.description':
    'Задайте заголовки страниц по соответствию URL.',
  'settings.frozen.field.pageTitleConfig': 'Подмена заголовка страницы',
  'settings.frozen.section.otherActions.summary':
    'Настройте подтверждения, копирование и порядок вставки.',
  'settings.frozen.group.otherActions.0.title': 'Удаление и производительность',
  'settings.frozen.field.deleteUnlockedEmptyGroup':
    'Удалять пустые группы при очистке вкладок',
  'settings.frozen.field.confirmBeforeDeletingTabs': 'Подтверждать удаление вкладок',
  'settings.frozen.field.confirmBeforeDeletingGroups':
    'Подтверждать удаление групп вкладок',
  'settings.frozen.field.tabCountThreshold': 'Порог числа вкладок в категории',
  'settings.frozen.group.otherActions.1.title': 'Копирование и вставка',
  'settings.frozen.field.linkTemplate': 'Шаблон копирования ссылок группы вкладок',
  'settings.frozen.field.groupInsertPosition':
    'Куда вставлять группы при переносе в целевую категорию',
  'settings.frozen.field.tabInsertPosition':
    'Куда вставлять вкладки при переносе в целевую группу',
  'settings.frozen.section.display.summary':
    'Оставьте частые действия на виду, остальные — в меню.',
  'settings.frozen.group.display.0.title': 'Действия и меню',
  'settings.frozen.field.groupActionBtnsCommonlyUsed':
    'Часто используемые кнопки действий группы',
  'settings.frozen.field.showPageContextMenus':
    'Показывать контекстное меню woootab на веб-страницах',
  'settings.frozen.field.contextMenuConfig': 'Пункты контекстного меню',
  'settings.frozen.group.display.1.title': 'Панели и навигация',
  'settings.frozen.field.popupModuleDisplays': 'Модули, отображаемые в панели Popup',
  'settings.frozen.field.autoExpandHomeTree':
    'Автоматически разворачивать дерево на главной',
  'settings.frozen.section.newtab.summary': 'Выберите содержимое новой вкладки.',
  'settings.frozen.group.newtab.0.title': 'Страница по умолчанию',
  'settings.frozen.field.newTabDisplay': 'Открывать в новой вкладке',
  'settings.frozen.section.snapshot.summary':
    'Сохраняйте состояние окон для возврата к работе.',
  'settings.frozen.group.snapshot.0.title': 'Восстановление и сбор',
  'settings.frozen.field.restoreSnapshotAfterBrowserLaunch':
    'Восстанавливать ранее открытые вкладки при запуске браузера',
  'settings.frozen.field.scheduledSnapshotsEnabled': 'Включить снимки по расписанию',
  'settings.frozen.field.scheduledSnapshotInterval': 'Интервал между снимками (минуты)',
  'settings.frozen.field.scheduledSnapshotLimit':
    'Максимум снимков по расписанию (каждый снимок относится к одному окну)',
  'settings.frozen.section.sync.summary':
    'Настройте время, содержимое и режим синхронизации.',
  'settings.frozen.group.sync.0.title': 'Данные синхронизации',
  'settings.frozen.field.remoteSyncWithSettings':
    'Синхронизировать настройки вместе со списком вкладок',
  'settings.frozen.field.autoSync': 'Включить автосинхронизацию',
  'settings.frozen.group.sync.1.title': 'Расписание синхронизации',
  'settings.frozen.field.autoSyncTimeUnit': 'Единица интервала автосинхронизации',
  'settings.frozen.field.autoSyncInterval': 'Интервал автосинхронизации ({unit})',
  'settings.frozen.field.autoSyncTimeRanges': 'Периоды автосинхронизации',
  'settings.frozen.field.autoSyncType': 'Тип автосинхронизации',
  'settings.frozen.section.globalSearch.summary':
    'Находите сохранённые ссылки в любом рабочем контексте.',
  'settings.frozen.group.globalSearch.0.title': 'После поиска',
  'settings.frozen.field.globalSearchDeleteAfterOpen':
    'Удалять вкладки из списка woootab после открытия',
  'settings.frozen.help.openAdminTabAfterBrowserLaunch':
    'Открывать список woootab при запуске браузера.',
  'settings.frozen.help.autoPinAdminTab': 'Закреплять рабочую вкладку в начале панели.',
  'settings.frozen.help.showSendTargetModal':
    'Если выключено, отправлять в промежуточную область; некоторые защищённые страницы используют её всегда.',
  'settings.frozen.help.excludeDomainsForSending':
    'Разделяйте пробелами или переносами строк. Поддерживаются регулярные выражения.',
  'settings.frozen.help.createNewGroupOnSendSingleTab':
    'Если выключено, используется первая незакреплённая и незаблокированная группа промежуточной области.',
  'settings.frozen.help.actionAutoCloseFlags':
    'Действует для выбранных действий, когда общее автозакрытие выключено.',
  'settings.frozen.help.allowDuplicateGroups':
    'Если выключено, одноимённые группы объединяются с промежуточной областью.',
  'settings.frozen.help.allowDuplicateTabs':
    'Если выключено, повторяющиеся отправленные и объединённые вкладки удаляются.',
  'settings.frozen.help.deleteAfterRestore':
    'Вкладки заблокированных групп всегда сохраняются.',
  'settings.frozen.help.openTabModifierKey':
    'При совпадении модификаторов открытие на переднем плане имеет приоритет.',
  'settings.frozen.help.tabCountThreshold':
    'Выше порога используется виртуальная прокрутка с загрузкой по мере необходимости.',
  'settings.frozen.help.linkTemplate':
    "Поддерживаются '{{title}}' и '{{url}}'. Шаблоны приведены ниже.",
  'settings.frozen.help.groupActionBtnsCommonlyUsed':
    'Выбранные действия видны сразу, остальные доступны в меню.',
  'settings.frozen.help.popupModuleDisplays':
    'Если все модули выключены, значок расширения собирает все вкладки.',
  'settings.frozen.help.scheduledSnapshotsEnabled':
    'Сохранять снимок каждого обычного окна с заданным интервалом.',
  'settings.frozen.help.scheduledSnapshotInterval': 'Единица: минуты.',
  'settings.frozen.help.scheduledSnapshotLimit':
    'Общий лимит для всех окон; старые записи удаляются с конца.',
  'settings.frozen.help.autoSync':
    'Сначала настройте удалённое хранилище на странице синхронизации.',
  'settings.frozen.help.autoSyncInterval': 'Рассчитывается в выбранных единицах времени.',
  'settings.frozen.help.autoSyncType':
    'Объединение сохраняет обе стороны; удаление передаётся только явной заменой.',
  'settings.frozen.help.globalSearchDeleteAfterOpen':
    'Заблокированные вкладки сохраняются.',
  'settings.block.common': 'Общие',
  'settings.block.sendTabs': 'Отправка вкладок',
  'settings.block.openTabs': 'Открытие вкладок',
  'settings.block.pageTitleConfig': 'Заголовки страниц',
  'settings.block.globalSearch': 'Глобальный поиск',
  'settings.block.otherActions': 'Другие действия',
  'settings.block.display': 'Отображение',
  'settings.block.newtab': 'Новая вкладка',
  'settings.block.snapshot': 'Настройки снимков',
  'settings.block.autoSync': 'Автосинхронизация',
  'settings.block.sync': 'Синхронизация',
  'settings.confirmTipContent': 'Есть несохранённые изменения. Покинуть страницу?',
  'settings.language': 'Язык{mark}',
  'settings.themeType': 'Тема{mark}',
  'settings.openAdminTabAfterBrowserLaunch':
    'Открывать панель woootab при запуске браузера?',
  'settings.openAdminTabAfterBrowserLaunch.yes':
    'Открывать автоматически (рекомендуется)',
  'settings.openAdminTabAfterBrowserLaunch.no': 'Не открывать',
  'settings.openAdminTabAfterWindowCreated':
    'Открывать панель woootab при создании нового окна?',
  'settings.openAdminTabAfterWindowCreated.yes': 'Открывать автоматически',
  'settings.openAdminTabAfterWindowCreated.no': 'Не открывать',
  'settings.autoPinAdminTab': 'Закреплять панель woootab?',
  'settings.autoPinAdminTab.yes': 'Закреплять автоматически (рекомендуется)',
  'settings.autoPinAdminTab.no': 'Не закреплять',

  'settings.showSendTargetModal': 'Показывать окно выбора папки при отправке вкладок?',
  'settings.showSendTargetModal.tooltip':
    'Если выбрано «Нет», вкладки сразу отправляются в буфер. На некоторых страницах окно выбора может не появиться даже при «Да».',
  'settings.allowSendPinnedTabs': 'Отправлять закреплённые вкладки в woootab?',
  'settings.allowSendPinnedTabs.yes': 'Разрешить',
  'settings.allowSendPinnedTabs.no': 'Не отправлять (рекомендуется)',
  'settings.excludeDomainsForSending': 'Не отправлять вкладки со следующих доменов:',
  'settings.excludeDomainsForSending.tooltip':
    'Несколько доменов можно разделить пробелами или переносами строк. Поддерживаются регулярные выражения.',
  'settings.excludeDomainsForSending.placeholder':
    'Несколько доменов можно разделить пробелами или переносами строк',
  'settings.openAdminTabAfterSendTabs': 'Открывать панель woootab при отправке вкладок?',
  'settings.openAdminTabAfterSendTabs.yes': 'Открывать автоматически (рекомендуется)',
  'settings.openAdminTabAfterSendTabs.no': 'Не открывать',
  'settings.closeTabsAfterSendTabs': 'Автоматически закрывать вкладки после отправки?',
  'settings.closeTabsAfterSendTabs.yes': 'Закрывать автоматически',
  'settings.closeTabsAfterSendTabs.no': 'Не закрывать',
  'settings.actionAutoCloseFlags':
    'Автоматически закрывать вкладки при выбранных действиях.',
  'settings.actionAutoCloseFlags.tooltip':
    'Действует, если «Автоматически закрывать вкладки после отправки» установлено в «Не закрывать».',
  'settings.createNewGroupOnSendSingleTab':
    'Создавать новую группу при отправке одной вкладки?',
  'settings.createNewGroupOnSendSingleTab.tooltip':
    'Если выбрано «Нет», вкладка будет отправлена в первую незакреплённую и незаблокированную группу в буфере.',
  'settings.allowDuplicateTabs': 'Сохранять дубликаты вкладок при отправке?',
  'settings.allowDuplicateTabs.yes': 'Сохранять',
  'settings.allowDuplicateTabs.no':
    'Удалять дубликаты (для отправляемых вкладок и при объединении групп)',
  'settings.allowDuplicateGroups': 'Сохранять дубликаты групп при отправке?',
  'settings.allowDuplicateGroups.yes': 'Сохранять',
  'settings.allowDuplicateGroups.no':
    'Объединять дубликаты групп (отправляемые группы с группами в буфере)',

  'settings.restoreInNewWindow': 'Открывать группу вкладок в новом окне?',
  'settings.deleteAfterRestore': 'Удалять вкладки из списка woootab после открытия?',
  'settings.deleteAfterRestore.yes': 'Удалять (заблокированные вкладки остаются)',
  'settings.deleteAfterRestore.no': 'Оставлять в списке (рекомендуется)',
  'settings.discardWhenOpenTabs':
    'Автоматически усыплять вкладки при открытии нескольких?',
  'settings.silentOpenTabModifierKey': 'Модификатор для открытия вкладки в фоне:',
  'settings.openTabModifierKey': 'Модификатор для открытия вкладки на переднем плане:',
  'settings.openTabModifierKey.tooltip':
    'Открытие на переднем плане имеет приоритет. Если модификаторы совпадают, вкладка откроется на переднем плане.',
  'settings.openingTabsOrder': 'Порядок при открытии нескольких вкладок:',
  'settings.unnamedGroupRestoreAsGroup':
    'Восстанавливать безымянную группу как группу вкладок браузера?',
  'settings.namedGroupRestoreAsGroup':
    'Восстанавливать именованную группу как группу вкладок браузера?',

  'settings.pageTitleConfig': 'Подмена заголовка страницы:',
  'settings.pageTitleConfig.drawerTitle': 'Подмена заголовка страницы',

  'settings.globalSearchDeleteAfterOpen':
    'Удалять вкладки из списка woootab после открытия?',
  'settings.globalSearchDeleteAfterOpen.yes':
    'Удалять (заблокированные вкладки остаются)',
  'settings.globalSearchDeleteAfterOpen.no': 'Оставлять в списке (рекомендуется)',

  'settings.deleteUnlockedEmptyGroup': 'Удалять пустые группы при очистке вкладок?',
  'settings.deleteUnlockedEmptyGroup.yes':
    'Удалять автоматически (заблокированные группы остаются)',
  'settings.deleteUnlockedEmptyGroup.no': 'Не удалять',
  'settings.confirmBeforeDeletingTabs': 'Подтверждать удаление вкладок?',
  'settings.confirmBeforeDeletingGroups': 'Подтверждать удаление групп вкладок?',
  'settings.linkTemplate': 'Шаблон копирования ссылок группы вкладок',
  'settings.linkTemplate.placeholder': 'Формат по умолчанию',
  'settings.linkTemplate.tooltip': 'Шаблон для копирования ссылок в формате Mustache',
  'settings.tabCountThreshold': 'Порог числа вкладок в категории:',
  'settings.tabCountThreshold.tooltip':
    'Для производительности: если вкладок в категории больше порога, правая панель включит виртуальную прокрутку и будет показывать часть групп по позиции прокрутки.',
  'settings.groupInsertPosition':
    'Куда вставлять группы при переносе в целевую категорию:',
  'settings.groupInsertPosition.tooltip':
    '«Вверху» — группы вставляются в начало категории. «Внизу» — в конец.',
  'settings.tabInsertPosition': 'Куда вставлять вкладки при переносе в целевую группу:',
  'settings.tabInsertPosition.tooltip':
    '«Вверху» — вкладки вставляются в начало группы. «Внизу» — в конец.',

  'settings.groupActionBtnStyle': 'Стиль кнопок действий (для групп и вкладок):',
  'settings.groupActionBtnsCommonlyUsed': 'Часто используемые кнопки действий группы:',
  'settings.groupActionBtnsCommonlyUsed.tooltip':
    'Выбранные кнопки отображаются снаружи, остальные свёрнуты в меню «Ещё».',
  'settings.showOpenedTabCount':
    'Показывать число открытых вкладок на значке расширения?',
  'settings.showPageContextMenus':
    'Показывать контекстное меню woootab на веб-страницах?',
  'settings.contextMenuConfig': 'Пункты контекстного меню:',
  'settings.contextMenuConfig.tooltip':
    'Выберите пункты и перетащите их для сортировки. Первые 5 отображаются снаружи, остальные свёрнуты в меню «Ещё».',
  'settings.popupModuleDisplays': 'Модули, отображаемые в панели Popup',
  'settings.popupModuleDisplays.tooltip':
    'Если выбран хотя бы один модуль, при щелчке по значку откроется панель Popup. Иначе сразу отправится все вкладки.',
  'settings.autoExpandHomeTree': 'Автоматически разворачивать дерево на главной?',
  'settings.newTabDisplay': 'Открывать в новой вкладке:',
  'settings.newTabDisplay.tooltip':
    'По умолчанию открывается рабочая панель внутри новой вкладки. Название «Новая вкладка» и пустая адресная строка сохраняются для ввода поиска. Настройка применяется к новым вкладкам.',
  'settings.newTabDisplay.homePage': 'Рабочая область (список вкладок)',
  'settings.newTabDisplay.niceNewtab': 'Новая вкладка woootab',
  'settings.newTabDisplay.default': 'Стандартная вкладка браузера',
  'settings.pageWidthType': 'Ширина области содержимого:',
  'settings.pageWidthType.fixed': 'Фиксированная',
  'settings.pageWidthType.responsive': 'Адаптивная',
  'settings.showTabTitleTooltip': 'Показывать подсказку при наведении на вкладку?',

  /* 快照配置 */
  'settings.restoreSnapshotAfterBrowserLaunch':
    'Восстанавливать ранее открытые вкладки при запуске браузера?',
  'settings.scheduledSnapshotsEnabled': 'Включить снимки по расписанию',
  'settings.scheduledSnapshotInterval': 'Интервал между снимками (минуты)',
  'settings.scheduledSnapshotLimit':
    'Максимум снимков по расписанию (каждый снимок относится к одному окну)',
  'settings.scheduledSnapshotLimit.tooltip':
    'При превышении лимита снимки удаляются из конца списка снимков по расписанию.',
  'settings.snapshotTrimConfirm':
    'После сохранения из конца списка будут удалены снимки по расписанию ({count}). Продолжить?',

  'settings.remoteSyncWithSettings':
    'Синхронизировать настройки вместе со списком вкладок?',
  'settings.autoSync': 'Включить автосинхронизацию?',
  'settings.autoSyncTimeUnit': 'Единица интервала автосинхронизации:',
  'settings.autoSyncTimeUnit.m': 'минуты',
  'settings.autoSyncTimeUnit.h': 'часы',
  'settings.autoSyncInterval': 'Интервал автосинхронизации ({unit}):',
  'settings.autoSyncTimeRanges': 'Периоды автосинхронизации:',
  'settings.autoSyncTimeRanges.addRange': 'Добавить период',
  'settings.autoSyncType': 'Тип автосинхронизации',
  'settings.autoSyncType.tooltip':
    'Объединяющая отправка не удаляет данные по diff: она объединяет удалённые и локальные данные и отправляет результат. Чтобы синхронизировать удаления, удалите элементы локально и вручную перезапишите удалённые данные.',
  'settings.syncType.autoPullMerge':
    'Автозагрузка (объединение): загрузить удалённые данные и объединить с локальными.',
  'settings.syncType.autoPullForce': 'Автозагрузка (замена): заменить локальные данные.',
  'settings.syncType.autoPushMerge':
    'Автоотправка (объединение): объединить с локальными данными и отправить (рекомендуется).',
  'settings.syncType.autoPushForce': 'Автоотправка (замена): заменить удалённые данные.',
  'settings.syncType.manualPullMerge':
    'Загрузить вручную (объединение): загрузить удалённые данные и объединить с локальными.',
  'settings.syncType.manualPullForce':
    'Загрузить вручную (замена): заменить локальные данные.',
  'settings.syncType.manualPushMerge':
    'Отправить вручную (объединение): объединить с локальными данными и отправить (рекомендуется).',
  'settings.syncType.manualPushForce':
    'Отправить вручную (замена): заменить удалённые данные.',
};

export default ruRU;
