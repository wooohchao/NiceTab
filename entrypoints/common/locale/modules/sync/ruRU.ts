import { LocaleKey } from './zhCN';

const ruRU: Record<LocaleKey, string> = {
  'sync.frozen.bookmarkDescription':
    'Отдельно сохраняйте папки, названия, URL и порядок.',
  'sync.frozen.gistGroup': 'Gist и WebDAV',
  'sync.bookmarks.lockedFolders':
    'Перед получением изменений разблокируйте папки на панели закладок.',
  'sync.frozen.pageDescription':
    'Подключите удалённое хранилище и настройте сохранение и синхронизацию.',
  'sync.frozen.sidebarTitle': 'Удалённое хранилище',
  'sync.frozen.search': 'Поиск разделов синхронизации',
  'sync.frozen.management': 'Управление синхронизацией',
  'sync.frozen.newWebDAV': 'Новое подключение WebDAV',
  'sync.frozen.configured': 'Настроено',
  'sync.frozen.notConfigured': 'Не настроено',
  'sync.frozen.editConnection': 'Изменить настройки',
  'sync.frozen.configureConnection': 'Настроить подключение',
  'sync.frozen.connectionDescription': 'Сохраняйте списки и настройки в {provider} Gist.',
  'sync.frozen.actions': 'Действия синхронизации',
  'sync.frozen.actionsDescription':
    'Выберите направление и режим. Для замены потребуется подтверждение.',
  'sync.frozen.pullMerge': 'Получить и объединить',
  'sync.frozen.pullMergeDescription':
    'Сохранить локальные данные и добавить отличающиеся удалённые.',
  'sync.frozen.pushMerge': 'Объединить и отправить',
  'sync.frozen.pushMergeDescription':
    'Объединить данные обеих сторон и сохранить удалённо.',
  'sync.frozen.pullForce': 'Заменить локальные',
  'sync.frozen.pullForceDescription':
    'Заменить локальные данные удалёнными, предварительно сохранив копию закладок.',
  'sync.frozen.pushForce': 'Заменить удалённые',
  'sync.frozen.pushForceDescription':
    'Заменить удалённые данные локальными с предварительной резервной копией.',
  'sync.frozen.historyDescription':
    'Последние реальные результаты всех настроенных подключений.',
  'sync.frozen.clearHistory': 'Очистить историю',
  'sync.frozen.clearHistoryConfirm':
    'Очистить локальную историю всех подключений? Удалённые файлы и содержимое сохранятся.',
  'sync.frozen.provider': 'Удалённое хранилище',
  'sync.frozen.emptyWebDAV': 'Подключите хранилище WebDAV',
  'sync.frozen.emptyWebDAVDescription':
    'Настройте сервер, каталог и файл для своих резервных копий.',
  'sync.frozen.bookmarkRules': 'Правила объединения и замены',
  'sync.frozen.historyLoadFailed': 'Не удалось прочитать состояние. Повторите попытку.',
  'sync.frozen.connectionCount': '{count} удалённых подключений',
  'sync.bookmarks.recoveryProtected':
    'Предыдущая замена закладок не завершена. Исходная копия защищена. Объединение доступно, повторная замена локальных закладок приостановлена. Скачайте копию, проверьте восстановление и явно снимите защиту.',
  'sync.bookmarks.releaseRecovery': 'Снять защиту копии',
  'sync.bookmarks.releaseRecoveryConfirm':
    'Продолжайте только после скачивания копии и восстановления. Следующие синхронизации смогут заменить эту исходную копию. Продолжить?',
  'sync.bookmarks.title': 'Синхронизация панели закладок',
  'sync.bookmarks.enable': 'Синхронизировать закладки Chrome (на этом устройстве)',
  'sync.bookmarks.authorize': 'Разрешить доступ к закладкам',
  'sync.bookmarks.downloadBackup': 'Скачать последнюю локальную копию',
  'sync.bookmarks.description':
    'Включает закладки Chrome в ручную и автоматическую синхронизацию Gist / WebDAV. Отдельный файл сохраняет папки, названия, адреса и порядок. Без разрешения или удалённого файла закладки пропускаются и не очищаются.',
  'sync.bookmarks.mergeRule':
    'Слияние сохраняет локальный порядок и элементы. Закладки одного уровня сопоставляются по точному названию и адресу, одноимённые папки — по порядку появления с рекурсивным слиянием. Новые удалённые элементы добавляются в конец. Локальные панели и панели аккаунта сопоставляются отдельно; отсутствие нужной панели останавливает операцию.',
  'sync.bookmarks.overwriteRule':
    'Перезапись при загрузке заменяет изменяемое содержимое после локального резервного копирования. Для перезаписи на сервере нужна успешная удалённая копия. Ручная перезапись требует подтверждения, автоматическая следует выбранной стратегии. Chrome не поддерживает общую транзакцию: сбой удаления может оставить старые и новые элементы вместе. Сначала скачайте резервную копию.',
  'sync.bookmarks.permissionRequired':
    'Нет разрешения на закладки. Их синхронизация пропущена; разрешите доступ на странице синхронизации.',
  'sync.bookmarks.noBar':
    'Нет доступной для изменения панели закладок. Нужен Chrome 134 или новее.',
  'sync.bookmarks.invalid':
    'Файл закладок неверен, пуст или слишком велик. Локальные закладки не заменены.',
  'sync.bookmarks.unmatchedBar':
    'На устройстве нет соответствующей локальной панели или панели аккаунта. Закладки не заменены.',
  'sync.bookmarks.writeFailed': 'Не удалось записать файл закладок.',
  'sync.bookmarks.noBackup': 'Локальной резервной копии пока нет.',

  'sync.settings': 'Настройки синхронизации',
  'sync.autoSync': 'Автосинхронизация',
  'sync.syncing': 'Синхронизация…',
  'sync.noAccessToken': 'Не задан access token',
  'sync.noGithubToken': 'Не задан GitHub access token',
  'sync.noGiteeToken': 'Не задан Gitee access token',
  'sync.syncType.auto': 'Автоматически',
  'sync.syncType.autoPullMerge': 'Автозагрузка (объединение)',
  'sync.syncType.autoPullForce': 'Автозагрузка (замена)',
  'sync.syncType.autoPushMerge': 'Автоотправка (объединение)',
  'sync.syncType.autoPushForce': 'Автоотправка (замена)',
  'sync.syncType.manualPullMerge': 'Загрузить вручную (объединение)',
  'sync.syncType.manualPullForce': 'Загрузить вручную (замена)',
  'sync.syncType.manualPushMerge': 'Отправить вручную (объединение)',
  'sync.syncType.manualPushForce': 'Отправить вручную (замена)',
  'sync.lastSyncTime': 'Последняя синхронизация',
  'sync.lastSyncType': 'Последний тип синхронизации',
  'sync.lastSyncResult': 'Последний результат',
  'sync.syncTime': 'Время синхронизации',
  'sync.syncType': 'Тип синхронизации',
  'sync.syncResult': 'Результат синхронизации',
  'sync.actionTip': 'Подтверждение действия',
  'sync.actionTip.manualPullForce':
    'Локальный список вкладок будет заменён. Если синхронизация закладок включена на этом устройстве, изменяемое содержимое соответствующих панелей также будет заменено после сохранения резервной копии. Продолжить?',
  'sync.actionTip.manualPushForce':
    'Удалённый список вкладок будет заменён. Если синхронизация закладок включена, удалённый файл закладок также будет заменён после успешного резервного копирования. Продолжить?',
  'sync.tip.auto': 'Автосинхронизация путём объединения и отправки',
  'sync.tip.autoPullMerge':
    'Автоматически загружать удалённые данные и объединять с локальными.',
  'sync.tip.autoPullForce':
    'Автоматически загружать удалённые данные и заменять локальные.',
  'sync.tip.autoPushMerge':
    'Автоматически загружать удалённые данные, объединять с локальными и отправлять обратно.',
  'sync.tip.autoPushForce':
    'Автоматически отправлять локальные данные на удалённый сервер (с заменой).',
  'sync.tip.manualPullMerge': 'Загрузить удалённые данные и объединить с локальными.',
  'sync.tip.manualPullForce': 'Загрузить удалённые данные и заменить локальные.',
  'sync.tip.manualPushMerge':
    'Загрузить удалённые данные, объединить с локальными и отправить обратно.',
  'sync.tip.manualPushForce':
    'Отправить локальные данные на удалённый сервер (с заменой).',
  'sync.tip.resetStatus': 'Сброс статуса',
  'sync.tip.tokenChange':
    'Изменение access token очистит локальную историю синхронизации {type}',
  'sync.tip.syncHistory':
    'В истории синхронизации хранятся только последние 50 записей. Историю также можно очистить вручную.',
  'sync.tip.supportTip':
    'woootab поддерживает синхронизацию вкладок, настроек и, при включении, панели закладок Chrome.',
  'sync.getYourToken': 'Получить или задать токен',
  'sync.syncHistory': 'История синхронизации',
  'sync.noSyncHistory': 'История синхронизации пуста',
  'sync.clearSyncHistory': 'Очистить историю синхронизации',
  'sync.removeDesc': 'Удалить этот элемент?',
  'sync.noWebdavConnectionUrl': 'Не задан URL WebDAV',
  'sync.pushToAllRemotes': 'Отправить во все удалённые хранилища (с заменой)',

  'sync.reason.contentTooLarge':
    'Удалённый файл слишком большой: gist API обрезал содержимое, объединение с локальными данными отменено',
  'sync.reason.authFailed': 'Ошибка авторизации',

  'sync.connectionName': 'Имя WebDAV',
  'sync.connectionUrl': 'URL WebDAV',
  'sync.username': 'Имя пользователя WebDAV',
  'sync.password': 'Пароль WebDAV',
  'sync.addConfig': 'Добавить конфигурацию',
  'sync.tip.connectionName': 'Имя для различения нескольких конфигураций WebDAV',
  'sync.tip.directory':
    'Каталог WebDAV, можно указать вложенные папки, например <strong>/dir/subdir</strong>',
  'sync.tip.filename':
    'Имя файла данных, можно использовать любое расширение, например <strong>woootab-sync.txt</strong>',

  'sync.gist.description': 'Описание основного Gist',
  'sync.gist.backupDescription': 'Описание резервного Gist',
  'sync.gist.descriptionTip':
    'Используется для поиска Gist, а не как имя JSON-файла. Список вкладок, закладки и настройки хранятся в отдельных файлах.',
  'sync.bakFilename': 'Имя файла резервной копии',
  'sync.tip.bakFilenameGists':
    'Предыдущие удалённые данные перед перезаписью, а не отдельная копия закладок. Имена резервных файлов содержат .backup; по умолчанию — woootab-backup.',
  'sync.bakDirectory': 'Каталог резервных копий',
  'sync.tip.bakDirectory':
    'Каталог удалённых резервных копий WebDAV. Можно указать вложенные папки, например <strong>/dir/subdir</strong>',
};

export default ruRU;
