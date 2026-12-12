import { useCallback, useState, useContext, useMemo, useEffect, useRef } from 'react';
import { Form, Button, Input, Upload, message, Modal, Alert, Tooltip } from 'antd';
import { MenuOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { storage } from 'wxt/storage';
import type { UploadProps } from 'antd';
import dayjs from 'dayjs';
import { saveAs } from 'file-saver';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import {
  tabListUtils,
  settingsUtils,
  syncUtils,
  syncWebDAVUtils,
} from '~/entrypoints/common/storage';

import {
  extContentExporter,
  sendRuntimeMessage,
  niceTab2html,
} from '~/entrypoints/common/utils';
import { reloadOtherAdminPage } from '~/entrypoints/common/tabs';
import { StyledCollectionLayout } from '../components/CollectionPage.styled';
import { settingsSections } from '../settings/settings-schema';
import {
  importSavedTabs,
  importPreferences,
  exportPreferences,
  importSyncConfiguration,
  IMPORT_BACKUP_KEY,
} from './importActions';
import WorkbenchSidebarNav from '../components/WorkbenchSidebarNav';
import { useWorkbenchNavigation } from '~/entrypoints/common/components/WorkbenchNavigation';
import WorkbenchIcon from '../components/WorkbenchIcon';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import { StyledImportExport } from './ImportExport.styled';
import { initialValues, formatTypeOptions, importModeOptions } from './constants';

function ImportModeControl({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (value: string) => void;
}) {
  const { $fmt } = useIntlUtls();
  return (
    <div className="import-mode-switch">
      {importModeOptions.map(item => (
        <label key={item.type}>
          <input
            type="radio"
            name="importMode"
            value={item.type}
            checked={value === String(item.type)}
            onChange={() => onChange?.(String(item.type))}
          />
          <span>
            {$fmt({
              id: 'importExport.importMode.optionLabel',
              values: { label: item.label },
            })}
          </span>
        </label>
      ))}
    </div>
  );
}

export default function ImportExport() {
  const { navigate: navigatePage } = useWorkbenchNavigation();
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [modal, modalContext] = Modal.useModal();
  const [section, setSection] = useState(() => {
    const value = new URLSearchParams(window.location.hash.split('?')[1]).get('module');
    return value === 'settings' || value === 'syncConfig' ? value : 'tabs';
  });
  const changeSection = (key: string) => {
    setSection(key);
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    params.set('module', key);
    navigatePage('/import-export?' + params);
  };
  useEffect(() => {
    const read = () => {
      const value = new URLSearchParams(window.location.hash.split('?')[1]).get('module');
      setSection(value === 'settings' || value === 'syncConfig' ? value : 'tabs');
    };
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const [sectionQuery, setSectionQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth < 760);
  const [lockedImport, setLockedImport] = useState(false);
  const [counts, setCounts] = useState({ groups: 0, tabs: 0 });
  const importing = useRef(false);
  useEffect(() => {
    tabListUtils.getTagList().then(tags => {
      const groups = tags.flatMap(tag => tag.groupList);
      setCounts({
        groups: groups.length,
        tabs: groups.reduce((n, group) => n + group.tabList.length, 0),
      });
    });
  }, []);
  const { $fmt } = useIntlUtls();
  const NiceGlobalContext = useContext(GlobalContext);
  const [formatType, setFormatType] = useState(1);
  const [importMode, setImportMode] = useState('append');
  const [exportFormatType, setExportFormatType] = useState(1);
  const [importLoading, setImportLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [settingsImportLoading, setSettingsImportLoading] = useState(false);
  const [settingsDownloadLoading, setSettingsDownloadLoading] = useState(false);
  const [syncConfigImportLoading, setSyncConfigImportLoading] = useState(false);
  const [syncConfigDownloadLoading, setSyncConfigDownloadLoading] = useState(false);

  const importFileExtname = useMemo(() => {
    const option =
      formatTypeOptions.find(option => option.type === formatType) ||
      formatTypeOptions[0];
    return option.extname;
  }, [formatType]);
  const importContent = async (content: string, html = false) => {
    if (importing.current) return;
    importing.current = true;
    setLockedImport(false);
    setImportLoading(true);
    try {
      const success = await importSavedTabs(
        content,
        importMode,
        async stats =>
          !!(await modal.confirm({
            title: $fmt('common.confirmReminder'),
            content: (
              <>
                <p>{$fmt({ id: 'workspace.importPreview', values: stats })}</p>
                {importMode === 'overwrite' && (
                  <p>{$fmt('workspace.overwriteConfirm')}</p>
                )}
              </>
            ),
            okText: $fmt('common.import'),
            cancelText: $fmt('common.cancel'),
            okButtonProps: { danger: importMode === 'overwrite' },
          })),
        html,
        formatTypeOptions.find(option => option.type === formatType)?.funcName,
      );
      if (success) {
        messageApi.success($fmt('importExport.importSuccess'));
        form.setFieldValue('importContent', '');
        const tags = await tabListUtils.getTagList();
        const groups = tags.flatMap(tag => tag.groupList);
        setCounts({
          groups: groups.length,
          tabs: groups.reduce((n, group) => n + group.tabList.length, 0),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'importLocked')
        setLockedImport(true);
      else messageApi.error($fmt('importExport.importFailed'));
    } finally {
      setImportLoading(false);
      importing.current = false;
    }
  };
  const handleImport = () => importContent(form.getFieldValue('importContent') || '');
  const selectImport =
    (html = false): UploadProps['beforeUpload'] =>
    file => {
      const reader = new FileReader();
      reader.onload = () => importContent(String(reader.result || ''), html);
      reader.onerror = () => messageApi.error($fmt('importExport.importFailed'));
      reader.readAsText(file);
      return false;
    };
  const handleSelectFile = selectImport();
  const handleSelectHtmlFile = selectImport(true);
  const downloadImportBackup = async (key: `local:${string}` = IMPORT_BACKUP_KEY) => {
    const backup = await storage.getItem(key);
    if (!backup) {
      messageApi.info($fmt('common.noData'));
      return;
    }
    saveAs(
      new Blob([JSON.stringify(backup)], { type: 'application/json;charset=utf-8' }),
      'woootab-before-import.json',
    );
  };

  // 获取导出文本内容
  const getExportContent = useCallback(async () => {
    const formatType = exportFormatType || 1;
    const exportTagList = await tabListUtils.exportTags();
    const formatOption = formatTypeOptions.find(option => option.type === formatType);
    const funcName = formatOption?.funcName || 'niceTab';
    try {
      const content = extContentExporter?.[funcName]?.(exportTagList);
      return content;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [exportFormatType]);

  const handleDownload = async () => {
    setDownloadLoading(true);
    try {
      const now = dayjs().format('YYYY-MM-DD_HHmmss');
      const { label, extname, fileType } =
        formatTypeOptions.find(item => item.type === exportFormatType) ||
        formatTypeOptions[0];
      const content = await getExportContent();
      saveAs(
        new Blob([content], { type: `${fileType};charset=utf-8` }),
        `export_${label}_${now}.${extname}`,
      );
    } catch {
      messageApi.error(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.export') } }),
      );
    } finally {
      setDownloadLoading(false);
    }
  };
  const saveAsHtml = async () => {
    setDownloadLoading(true);
    try {
      const content = niceTab2html(await tabListUtils.exportTags());
      saveAs(
        new Blob([content], { type: 'text/html;charset=utf-8' }),
        `export_woootab_html_${dayjs().format('YYYY-MM-DD_HHmmss')}.html`,
      );
    } catch {
      messageApi.error(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.export') } }),
      );
    } finally {
      setDownloadLoading(false);
    }
  };

  // 偏好设置和快照上限使用各自既有存储及后台确认链。
  const handleSelectSettingsFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      setSettingsImportLoading(true);
      try {
        const success = await importPreferences(
          String(reader.result || ''),
          async () =>
            !!(await modal.confirm({
              title: $fmt('common.confirmReminder'),
              content: $fmt('importExport.settingsModuleTitle'),
              okText: $fmt('common.import'),
            })),
          async count =>
            !!(await modal.confirm({
              title: $fmt('common.confirmReminder'),
              content: $fmt({ id: 'settings.snapshotTrimConfirm', values: { count } }),
            })),
        );
        if (!success) return;
        const settings = await settingsUtils.getSettings();
        NiceGlobalContext.setSettings(settings);
        if (settings.language)
          sendRuntimeMessage({
            msgType: 'setLocale',
            data: { locale: settings.language },
          });
        reloadOtherAdminPage();
        messageApi.success($fmt('importExport.importSuccess'));
      } catch {
        messageApi.error($fmt('importExport.importFailed'));
      } finally {
        setSettingsImportLoading(false);
      }
    };
    reader.onerror = () => messageApi.error($fmt('importExport.importFailed'));
    reader.readAsText(file);
    return false;
  };

  const handleSettingsDownload = async () => {
    setSettingsDownloadLoading(true);
    try {
      saveAs(
        new Blob([JSON.stringify(await exportPreferences())], {
          type: 'application/json;charset=utf-8',
        }),
        `export_woootab_settings_${dayjs().format('YYYY-MM-DD_HHmmss')}.json`,
      );
    } catch {
      messageApi.error(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.export') } }),
      );
    } finally {
      setSettingsDownloadLoading(false);
    }
  };
  const handleSyncConfigDownload = async () => {
    setSyncConfigDownloadLoading(true);
    try {
      const content = JSON.stringify({
        syncConfig: await syncUtils.getConfig(),
        syncWebDAVConfig: await syncWebDAVUtils.getConfig(),
      });
      saveAs(
        new Blob([content], { type: 'application/json;charset=utf-8' }),
        `export_woootab_sync-config_${dayjs().format('YYYY-MM-DD_HHmmss')}.json`,
      );
    } catch {
      messageApi.error(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.export') } }),
      );
    } finally {
      setSyncConfigDownloadLoading(false);
    }
  };

  // 同步配置仍按原Gist令牌和WebDAV label合并，不改远端协议。
  const handleSelectSyncConfigFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      setSyncConfigImportLoading(true);
      try {
        const success = await importSyncConfiguration(
          String(reader.result || ''),
          async () =>
            !!(await modal.confirm({
              title: $fmt('common.confirmReminder'),
              content: $fmt('importExport.syncConfigModuleTitle'),
              okText: $fmt('common.import'),
            })),
        );
        if (success) messageApi.success($fmt('importExport.importSuccess'));
      } catch {
        messageApi.error($fmt('importExport.importFailed'));
      } finally {
        setSyncConfigImportLoading(false);
      }
    };
    reader.onerror = () => messageApi.error($fmt('importExport.importFailed'));
    reader.readAsText(file);
    return false;
  };

  const sections = [
    {
      key: 'tabs',
      icon: <WorkbenchIcon name="import" />,
      label: $fmt({ id: 'importExport.moduleTitle', values: { action: 'other' } }),
    },
    {
      key: 'settings',
      icon: <WorkbenchIcon name="settings" />,
      label: $fmt('settings.frozen.sidebarTitle'),
    },
    {
      key: 'syncConfig',
      icon: <WorkbenchIcon name="cloud" />,
      label: $fmt('settings.block.sync'),
    },
  ].filter(item =>
    item.label.toLocaleLowerCase().includes(sectionQuery.toLocaleLowerCase()),
  );
  const uploadButton = (
    handler: UploadProps['beforeUpload'],
    loading: boolean,
    accept = '.json',
    label = $fmt('importExport.importFromFile'),
  ) => (
    <Upload accept={accept} showUploadList={false} beforeUpload={handler}>
      <Button className="button secondary" loading={loading}>
        {label}
      </Button>
    </Upload>
  );
  return (
    <StyledCollectionLayout
      data-sidebar-collapsed={sidebarCollapsed}
      id="admin-workspace"
      className={`workspace admin-workspace import-export-page${sidebarCollapsed ? ' sidebar-collapsed' : ' sidebar-open'}`}
    >
      {contextHolder}
      {modalContext}
      <aside className="sidebar admin-sidebar collection-sidebar">
        <div className="sidebar-top">
          <h2 className="collection-sidebar-title sidebar-caption">
            <WorkbenchIcon name="import" />
            {$fmt('workspace.dataMigration')}
          </h2>
        </div>
        <Input
          className="collection-sidebar-search sidebar-search search-field admin-sidebar-search"
          prefix={<WorkbenchIcon name="search" />}
          value={sectionQuery}
          onChange={event => setSectionQuery(event.target.value)}
          allowClear
          placeholder={$fmt('workspace.sectionSearch')}
          aria-label={$fmt('workspace.sectionSearch')}
        />
        <WorkbenchSidebarNav
          items={sections}
          selectedKey={section}
          onSelect={changeSection}
        />
      </aside>
      <div className="collection-body main admin-main">
        <StyledImportExport className="collection-body-inner main-inner admin-inner">
          <header className="collection-page-header page-heading admin-heading">
            <WorkbenchPageTitle>
              <h1 className="collection-page-title">{$fmt('common.importExport')}</h1>
            </WorkbenchPageTitle>
          </header>
          {lockedImport && (
            <Alert
              type="warning"
              showIcon
              message={$fmt('workspace.importLocked')}
              action={<Button onClick={() => navigatePage('/home')}>{$fmt('common.list')}</Button>}
            />
          )}
          {section === 'tabs' ? (
            <div className="transfer-grid">
              <section className="transfer-section admin-card import-section">
                <header className="transfer-section-header admin-card-header">
                  <div>
                    <h2 className="module-title">
                      {$fmt({
                        id: 'importExport.moduleTitle',
                        values: { action: 'import' },
                      })}
                    </h2>
                    <p>{$fmt('workspace.importDescription')}</p>
                  </div>
                </header>
                <div className="transfer-body admin-body">
                  <Form
                    form={form}
                    name="imports"
                    layout="vertical"
                    initialValues={initialValues}
                    autoComplete="off"
                  >
                    <label className="admin-field">
                      <span>
                        {$fmt({
                          id: 'importExport.formatType',
                          values: { action: 'import' },
                        })}
                      </span>
                      <Form.Item
                        name="formatType"
                        noStyle
                        getValueFromEvent={event => Number(event.target.value)}
                      >
                        <select
                          id="import-format"
                          onChange={event => setFormatType(Number(event.target.value))}
                        >
                          {formatTypeOptions.map(item => (
                            <option key={item.type} value={item.type}>
                              {item.label}
                            </option>
                          ))}
                        </select>
                      </Form.Item>
                    </label>
                    <div className="admin-field">
                      <span className="transfer-mode-label">
                        {$fmt('importExport.importMode')}
                        <Tooltip title={$fmt('workspace.importModeHint')}>
                          <Button
                            type="text"
                            className="transfer-mode-help icon-btn"
                            icon={<QuestionCircleOutlined />}
                            aria-label={$fmt('importExport.importMode')}
                          />
                        </Tooltip>
                      </span>
                      <Form.Item name="importMode" noStyle>
                        <ImportModeControl onChange={setImportMode} />
                      </Form.Item>
                    </div>
                    <label className="admin-field">
                      <span>{$fmt('importExport.importContent')}</span>
                      <Form.Item name="importContent" noStyle>
                        <textarea
                          rows={2}
                          placeholder={$fmt('workspace.importPlaceholder')}
                        />
                      </Form.Item>
                    </label>
                    <div className="transfer-buttons button-row">
                      <Button
                        className="button primary"
                        type="primary"
                        loading={importLoading}
                        onClick={handleImport}
                      >
                        {$fmt('importExport.importFromText')}
                      </Button>
                      {uploadButton(
                        handleSelectFile,
                        importLoading,
                        '.' + importFileExtname,
                      )}
                      {uploadButton(
                        handleSelectHtmlFile,
                        importLoading,
                        '.html',
                        $fmt('importExport.importFromHTML'),
                      )}
                    </div>
                  </Form>
                </div>
              </section>
              <section className="transfer-section admin-card export-section">
                <header className="transfer-section-header admin-card-header">
                  <div>
                    <h2 className="module-title">
                      {$fmt({
                        id: 'importExport.moduleTitle',
                        values: { action: 'export' },
                      })}
                    </h2>
                    <p>{$fmt('workspace.exportDescription')}</p>
                  </div>
                </header>
                <div className="transfer-body admin-body">
                  <div className="transfer-target">
                    <div className="export-stat">
                      <strong>{counts.groups}</strong>
                      <span>{$fmt('home.tabGroup')}</span>
                    </div>
                    <div className="export-stat">
                      <strong>{counts.tabs}</strong>
                      <span>{$fmt('home.tab')}</span>
                    </div>
                  </div>
                  <p className="transfer-scope">{$fmt('workspace.transferScope')}</p>
                  <Button type="link" onClick={() => downloadImportBackup()}>
                    {$fmt('workspace.downloadImportBackup')}
                  </Button>
                  <div className="transfer-buttons button-row">
                    <Button
                      className="button secondary"
                      loading={downloadLoading}
                      onClick={handleDownload}
                    >
                      {$fmt('importExport.exportToFile')}
                    </Button>
                    <Button
                      className="button secondary"
                      loading={downloadLoading}
                      onClick={saveAsHtml}
                    >
                      {$fmt('importExport.saveAsHtml')}
                    </Button>
                  </div>
                </div>
              </section>
              <section className="admin-card wide-card">
                <div className="admin-body transfer-file-actions">
                  <div>
                    <strong>
                      {$fmt('importExport.settingsModuleTitle')} /{' '}
                      {$fmt('importExport.syncConfigModuleTitle')}
                    </strong>
                  </div>
                  <div className="button-row">
                    <Button
                      className="button secondary"
                      onClick={() => changeSection('settings')}
                    >
                      {$fmt('settings.frozen.sidebarTitle')}
                    </Button>
                    <Button
                      className="button secondary"
                      onClick={() => changeSection('syncConfig')}
                    >
                      {$fmt('settings.block.sync')}
                    </Button>
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <section className="transfer-section transfer-config-section admin-card">
              <header className="transfer-section-header transfer-config-header admin-card-header">
                <div>
                  <h2 className="module-title">
                    {$fmt(
                      section === 'settings'
                        ? 'importExport.settingsModuleTitle'
                        : 'importExport.syncConfigModuleTitle',
                    )}
                  </h2>
                  <p>
                    {$fmt(
                      section === 'settings'
                        ? 'workspace.preferenceTransferDescription'
                        : 'workspace.syncConfigTransferDescription',
                    )}
                  </p>
                </div>
                <span className="transfer-json-badge">JSON</span>
              </header>
              <div className="transfer-body admin-body">
                <div className="transfer-config-overview">
                  <div className="transfer-config-copy">
                    <strong>
                      {$fmt(
                        section === 'settings'
                          ? 'workspace.currentPreferences'
                          : 'workspace.currentSyncConfiguration',
                      )}
                    </strong>
                    <p>
                      {section === 'settings'
                        ? $fmt({
                            id: 'workspace.preferenceTransferScope',
                            values: { count: settingsSections.length },
                          })
                        : $fmt('workspace.syncConfigTransferScope')}
                    </p>
                  </div>
                  <div className="transfer-config-actions">
                    <Button
                      onClick={() =>
                        downloadImportBackup(
                          section === 'settings'
                            ? 'local:settingsImportBackup'
                            : 'local:syncConfigImportBackup',
                        )
                      }
                    >
                      {$fmt('workspace.downloadImportBackup')}
                    </Button>
                    <Button
                      loading={
                        section === 'settings'
                          ? settingsDownloadLoading
                          : syncConfigDownloadLoading
                      }
                      onClick={
                        section === 'settings'
                          ? handleSettingsDownload
                          : handleSyncConfigDownload
                      }
                    >
                      {$fmt('importExport.exportToFile')}
                    </Button>
                  </div>
                </div>
                <hr className="transfer-config-divider" />
                <label
                  className="transfer-config-file"
                  htmlFor={`transfer-${section}-file`}
                >
                  <span>{$fmt('workspace.localFileImport')}</span>
                  <input
                    key={section}
                    id={`transfer-${section}-file`}
                    type="file"
                    accept=".json,application/json"
                    disabled={
                      section === 'settings'
                        ? settingsImportLoading
                        : syncConfigImportLoading
                    }
                    onClick={event => {
                      event.currentTarget.value = '';
                    }}
                    onChange={event => {
                      const file = event.currentTarget.files?.[0];
                      if (file) {
                        if (section === 'settings') handleSelectSettingsFile(file);
                        else handleSelectSyncConfigFile(file);
                      }
                    }}
                  />
                </label>
              </div>
            </section>
          )}
        </StyledImportExport>
      </div>
      <Button
        className="collection-sidebar-toggle mobile-groups icon-btn"
        type="text"
        icon={<MenuOutlined />}
        aria-label={$fmt('common.sidebar')}
        aria-expanded={!sidebarCollapsed}
        onClick={() => setSidebarCollapsed(value => !value)}
      />
    </StyledCollectionLayout>
  );
}
