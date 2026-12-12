import WorkbenchIcon from '../components/WorkbenchIcon';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import { useContext, useState, useEffect, useRef, Fragment } from 'react';
import { Form, Button, Modal, message, Input, Alert } from 'antd';
import {
  SaveOutlined,
  CheckOutlined,
  LockOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { isEqual } from 'lodash-es';
import { useBlocker } from 'react-router-dom';
import { getCustomLocaleMessages, type LocaleKeys } from '~/entrypoints/common/locale';
import type { SettingsProps, TimeRange } from '~/entrypoints/types';
import { settingsUtils, snapshotUtils } from '~/entrypoints/common/storage';
import {
  ENUM_SETTINGS_PROPS,
  defaultLanguage,
  defaultTimeRange,
} from '~/entrypoints/common/constants';
import {
  GlobalContext,
  useIntlUtls,
  eventEmitter,
} from '~/entrypoints/common/hooks/global';
import useUrlParams from '~/entrypoints/common/hooks/urlParams';
import { sendRuntimeMessage } from '~/entrypoints/common/utils';
import { requestSnapshotAction } from '~/entrypoints/common/utils/runtimeMsg';
import { reloadOtherAdminPage } from '~/entrypoints/common/tabs';
import SettingsFields from './SettingsFields';
import { visibleSettingsKeys, settingsSections } from './settings-schema';
import { StyledMainWrapper } from './Settings.styled';

const { SCHEDULED_SNAPSHOT_LIMIT, AUTO_SYNC_TIME_RANGES } = ENUM_SETTINGS_PROPS;
function handleTimeRanges(ranges?: TimeRange[]): TimeRange[] {
  return (ranges || []).map(range => [
    range?.[0] || defaultTimeRange[0],
    range?.[1] || defaultTimeRange[1],
  ]);
}
async function getFormSettings() {
  const [settings, limit] = await Promise.all([
    settingsUtils.getSettings(),
    snapshotUtils.getScheduledLimit(),
  ]);
  return { ...settings, [SCHEDULED_SNAPSHOT_LIMIT]: limit };
}
export default function Settings() {
  const global = useContext(GlobalContext);
  const { $fmt } = useIntlUtls();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth < 760);
  const fmt = (id: string) => $fmt(id as LocaleKeys);
  const [messageApi, msgContextHolder] = message.useMessage();
  const [modal, modalContext] = Modal.useModal();
  const [form] = Form.useForm<SettingsProps>();
  const [currModule, setCurrModule] = useState('common');
  const activeSection = settingsSections.find(section => section.id === currModule)!;
  const [sectionQuery, setSectionQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [loadError, setLoadError] = useState(false);
  const [initialFormValues, setInitialFormValues] = useState<SettingsProps>();
  const [hasChanged, setHasChanged] = useState(false);
  const dirty = () =>
    !!initialFormValues &&
    visibleSettingsKeys.some(
      key => !isEqual(form.getFieldValue(key), initialFormValues[key]),
    );
  const blocker = useBlocker(dirty);
  const handleFinish = async (values: SettingsProps): Promise<boolean> => {
    if (savingRef.current) return false;
    savingRef.current = true;
    setSaving(true);
    try {
      const settings = await settingsUtils.getSettings();
      const { [SCHEDULED_SNAPSHOT_LIMIT]: limit, ...generalValues } = values;
      if (
        !browser.extension.inIncognitoContext &&
        typeof limit === 'number' &&
        initialFormValues &&
        limit !== initialFormValues[SCHEDULED_SNAPSHOT_LIMIT]
      ) {
        let result = await requestSnapshotAction({ action: 'setLimit', limit });
        while (result.status === 'confirm') {
          const confirmedIds = result.recordIds;
          const confirmed = await modal.confirm({
            title: fmt('common.confirmReminder'),
            content: $fmt({
              id: 'settings.snapshotTrimConfirm',
              values: { count: confirmedIds.length },
            }),
          });
          // Canceling the trim preserves the actual limit; other preferences may still save.
          if (!confirmed) break;
          result = await requestSnapshotAction({
            action: 'setLimit',
            limit,
            confirmedIds,
          });
        }
        if (result.status === 'failed') throw new Error('Unable to save snapshot limit');
      }
      await settingsUtils.setSettings({
        ...settings,
        ...generalValues,
        [AUTO_SYNC_TIME_RANGES]: handleTimeRanges(values[AUTO_SYNC_TIME_RANGES]),
      });
      const savedSettings = settingsUtils.settings;
      const savedFormValues = {
        ...savedSettings,
        [SCHEDULED_SNAPSHOT_LIMIT]: await snapshotUtils.getScheduledLimit(),
      };
      form.setFieldsValue(savedFormValues);
      global.setSettings(savedSettings);
      sendRuntimeMessage({
        msgType: 'setLocale',
        data: { locale: savedSettings.language || defaultLanguage },
      });
      sendRuntimeMessage({
        msgType: 'setThemeType',
        data: {
          themeType: savedSettings.themeType || settingsUtils.initialSettings.themeType,
        },
      });
      reloadOtherAdminPage();
      messageApi.success(
        getCustomLocaleMessages(savedSettings.language || defaultLanguage)[
          'common.saveSuccess'
        ],
      );
      setInitialFormValues(savedFormValues);
      setHasChanged(false);
      return true;
    } catch (error) {
      messageApi.error(
        $fmt({ id: 'common.actionFailed', values: { action: fmt('common.save') } }),
      );
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };
  const onFinish = handleFinish;
  const onValuesChange = () => setHasChanged(dirty());
  const handleSave = () => form.submit();
  const { urlParams } = useUrlParams();
  const loadSettings = async () => {
    try {
      const values = await getFormSettings();
      form.setFieldsValue(values);
      setInitialFormValues(values);
      setHasChanged(false);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  };
  useEffect(() => {
    if (!hasChanged) void loadSettings();
  }, [urlParams.randomId]);
  useEffect(() => {
    if (settingsSections.some(section => section.id === urlParams.module))
      setCurrModule(urlParams.module);
  }, [urlParams.module]);
  useEffect(() => {
    eventEmitter.on('settings:values-change', onValuesChange);
    return () => eventEmitter.off('settings:values-change', onValuesChange);
  }, [initialFormValues]);
  useEffect(() => {
    const preventLoss = (event: BeforeUnloadEvent) => {
      if (dirty()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', preventLoss);
    return () => window.removeEventListener('beforeunload', preventLoss);
  }, [initialFormValues]);
  const saveAndLeave = async () => {
    try {
      const values = await form.validateFields();
      if (await handleFinish(values)) blocker.proceed?.();
    } catch {
      /* Leave validation errors visible. */
    }
  };
  return (
    <>
      {msgContextHolder}
      {modalContext}
      <Modal
        title={fmt('settings.frozen.leaveTitle')}
        open={blocker.state === 'blocked'}
        onCancel={() => blocker.reset?.()}
        footer={[
          <Button key="stay" onClick={() => blocker.reset?.()}>
            {fmt('settings.frozen.stay')}
          </Button>,
          <Button
            key="discard"
            danger
            onClick={() => {
              form.setFieldsValue(initialFormValues || {});
              setHasChanged(false);
              blocker.proceed?.();
            }}
          >
            {fmt('settings.frozen.discard')}
          </Button>,
          <Button key="save" type="primary" loading={saving} onClick={saveAndLeave}>
            {fmt('settings.frozen.saveAndLeave')}
          </Button>,
        ]}
      >
        {fmt('settings.frozen.leaveDescription')}
      </Modal>
      <StyledMainWrapper
        id="admin-workspace"
        className={`workspace admin-workspace frozen-settings ${!sidebarCollapsed ? 'sidebar-open' : ''}`}
        data-sidebar-collapsed={sidebarCollapsed}
      >
        <aside className="sidebar admin-sidebar" hidden={sidebarCollapsed}>
          <div className="sidebar-intro">
            <div className="sidebar-top">
              <h2 className="sidebar-caption">
                <WorkbenchIcon name="settings" />
                <span>{fmt('settings.frozen.sidebarTitle')}</span>
              </h2>
            </div>
            <Input
              className="sidebar-search search-field admin-sidebar-search"
              value={sectionQuery}
              onChange={event => setSectionQuery(event.target.value)}
              prefix={<WorkbenchIcon name="search" />}
              allowClear
              placeholder={fmt('settings.frozen.search')}
              aria-label={fmt('settings.frozen.search')}
            />
          </div>
          <nav
            className="admin-side-nav sidebar-scroll"
            aria-label={fmt('settings.frozen.sidebarTitle')}
          >
            {settingsSections
              .filter(section =>
                (
                  fmt(`settings.block.${section.id}`) +
                  ' ' +
                  section.groups
                    .flatMap(group =>
                      group.fields.map(field =>
                        fmt(`settings.frozen.field.${field.key}`),
                      ),
                    )
                    .join(' ')
                )
                  .toLocaleLowerCase()
                  .includes(sectionQuery.toLocaleLowerCase()),
              )
              .map(section => (
                <Fragment key={section.id}>
                  {(
                    {
                      common: 'basic',
                      sendTabs: 'workflow',
                      display: 'interface',
                      globalSearch: 'search',
                    } as Record<string, string>
                  )[section.id] && (
                    <span className="admin-side-label">
                      {fmt(
                        `settings.frozen.nav.${({ common: 'basic', sendTabs: 'workflow', display: 'interface', globalSearch: 'search' } as Record<string, string>)[section.id]}`,
                      )}
                    </span>
                  )}
                  <button
                    type="button"
                    className={`admin-side-link ${currModule === section.id ? 'active' : ''}`}
                    aria-current={currModule === section.id ? 'page' : undefined}
                    onClick={() => setCurrModule(section.id)}
                  >
                    <WorkbenchIcon name={section.icon} />
                    <span>{fmt(`settings.block.${section.id}`)}</span>
                  </button>
                </Fragment>
              ))}
          </nav>
          <footer>
            {$fmt({
              id: 'settings.frozen.sections' as LocaleKeys,
              values: { count: 10 },
            })}
          </footer>
        </aside>
        <main className="main admin-main">
          <div className="main-inner admin-inner">
            <header className="page-heading admin-heading settings-page-heading">
              <WorkbenchPageTitle>
                <h1>{fmt('common.settings')}</h1>
              </WorkbenchPageTitle>
              <div className="admin-heading-actions">
                <span className={`save-status ${hasChanged ? 'unsaved' : ''}`}>
                  {hasChanged ? <i /> : <CheckOutlined />}
                  {fmt(hasChanged ? 'settings.frozen.unsaved' : 'settings.frozen.saved')}
                </span>
                <Button
                  type="primary"
                  aria-label={fmt('settings.frozen.saveChanges')}
                  icon={<SaveOutlined />}
                  loading={saving}
                  disabled={!initialFormValues}
                  onClick={handleSave}
                >
                  {fmt('settings.frozen.saveChanges')}
                </Button>
              </div>
              <div className="settings-module-intro">
                <span className="settings-section-icon" aria-hidden="true">
                  <WorkbenchIcon name={activeSection.icon} />
                </span>
                <div>
                  <h2>{fmt(`settings.block.${activeSection.id}`)}</h2>
                  <p>{fmt(`settings.frozen.section.${activeSection.id}.summary`)}</p>
                </div>
                <span className="settings-section-counter">
                  {settingsSections.indexOf(activeSection) + 1} /{' '}
                  {settingsSections.length}
                </span>
              </div>
            </header>
            {loadError ? (
              <Alert
                type="error"
                showIcon
                message={fmt('common.failed')}
                action={<Button onClick={loadSettings}>{fmt('common.reload')}</Button>}
              />
            ) : (
              <Form
                form={form}
                name="settings"
                layout="vertical"
                autoComplete="off"
                onFinish={onFinish}
                onValuesChange={onValuesChange}
              >
                <SettingsFields form={form} sectionId={currModule} />
              </Form>
            )}
            <p className="settings-footer-note">
              <LockOutlined />
              {fmt('settings.frozen.footer')}
            </p>
          </div>
        </main>
        <Button
          className="secondary-sidebar-toggle mobile-groups icon-btn"
          type="text"
          aria-label={fmt(sidebarCollapsed ? 'common.expand' : 'common.collapse')}
          aria-expanded={!sidebarCollapsed}
          icon={<UnorderedListOutlined />}
          onClick={() => setSidebarCollapsed(value => !value)}
        />
      </StyledMainWrapper>
    </>
  );
}
