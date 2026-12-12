import { Form, Input, InputNumber, Checkbox, TimePicker, Button, Tooltip } from 'antd';
import type { FormInstance } from 'antd';
import { PlusOutlined, CloseOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { SettingsProps, TimeRange } from '~/entrypoints/types';
import type { LocaleKeys } from '~/entrypoints/common/locale';
import { useIntlUtls, eventEmitter } from '~/entrypoints/common/hooks/global';
import {
  LANGUAGE_OPTIONS,
  SEND_TAB_ACTION_NAMES,
  POPUP_MODULE_NAMES,
  scheduledSnapshotIntervalRange,
  scheduledSnapshotLimitRange,
} from '~/entrypoints/common/constants';
import { groupActionOptions } from '~/entrypoints/options/home/constants';
import FormModulePageTitle from './FormModulePageTitleConfig';
import ContextMenuConfig from './components/ContextMenuConfig';
import QuickActions from './components/QuickActions';
import { useSyncType } from '../sync/hooks/syncType';
import { settingsSections, type SettingsField } from './settings-schema';

function TimeRanges({
  value = [],
  onChange,
  disabled,
}: {
  value?: TimeRange[];
  onChange?: (value: TimeRange[]) => void;
  disabled?: boolean;
}) {
  const { $fmt } = useIntlUtls();
  const fmt = (id: string) => $fmt(id as LocaleKeys);
  const change = (index: number, part: number, text: string | string[]) =>
    onChange?.(
      value.map((range, row) =>
        row === index
          ? (range.map((time, side) =>
              side === part ? String(text) : time,
            ) as TimeRange)
          : range,
      ),
    );
  return (
    <div className="time-ranges">
      {value.map((range, index) => (
        <div className="time-range-row" key={index}>
          <TimePicker
            aria-label={`${fmt('settings.frozen.rangeStart')} ${index + 1}`}
            format="HH:mm"
            minuteStep={1}
            inputReadOnly
            allowClear={false}
            disabled={disabled}
            value={range[0] ? dayjs(range[0], 'HH:mm') : null}
            onChange={(_date, text) => change(index, 0, text)}
          />
          <span className="time-range-separator">{fmt('settings.frozen.rangeTo')}</span>
          <TimePicker
            aria-label={`${fmt('settings.frozen.rangeEnd')} ${index + 1}`}
            format="HH:mm"
            minuteStep={1}
            inputReadOnly
            allowClear={false}
            disabled={disabled}
            value={range[1] ? dayjs(range[1], 'HH:mm') : null}
            onChange={(_date, text) => change(index, 1, text)}
          />
          {value.length > 1 && (
            <Button
              className="time-range-remove icon-btn"
              aria-label={fmt('common.delete')}
              icon={<CloseOutlined />}
              disabled={disabled}
              onClick={() => onChange?.(value.filter((_, row) => row !== index))}
            />
          )}
        </div>
      ))}
      <Button
        className="time-range-add"
        type="link"
        icon={<PlusOutlined />}
        disabled={disabled}
        onClick={() => onChange?.([...value, ['00:00', '23:59']])}
      >
        {fmt('settings.autoSyncTimeRanges.addRange')}
      </Button>
    </div>
  );
}
function NumberWithUnit({
  value,
  onChange,
  id,
  label,
  unit,
  disabled,
  min,
  max,
  step,
}: {
  value?: number;
  onChange?: (value: number | null) => void;
  id?: string;
  label: string;
  unit: string;
  disabled: boolean;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="settings-number-control">
      <InputNumber
        id={id}
        aria-label={label}
        value={value}
        onChange={onChange}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        precision={0}
      />
      <span className="settings-input-unit">{unit}</span>
    </div>
  );
}

function ThemeOptions({
  value,
  onChange,
  disabled,
  label,
}: {
  value?: string;
  onChange?: (value: string) => void;
  disabled: boolean;
  label: string;
}) {
  const { $fmt } = useIntlUtls();
  return (
    <fieldset className="theme-options" aria-label={label}>
      {['light', 'dark', 'auto'].map(key => (
        <label className="theme-option" key={key}>
          <span className={`theme-preview ${key}`} aria-hidden="true">
            <span />
          </span>
          <span className="theme-label">
            <input
              type="radio"
              name="themeType"
              value={key}
              checked={value === key}
              disabled={disabled}
              onChange={() => onChange?.(key)}
            />
            {$fmt(
              key === 'auto'
                ? 'settings.frozen.systemTheme'
                : (`common.${key}` as LocaleKeys),
            )}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export default function SettingsFields({
  form,
  sectionId,
}: {
  form: FormInstance<SettingsProps>;
  sectionId: string;
}) {
  const { $fmt } = useIntlUtls();
  const { autoSyncTypeOptions } = useSyncType();
  const values = Form.useWatch([], { form, preserve: true }) || {};
  const fmt = (id: string) => $fmt(id as LocaleKeys);
  const option = (value: string, label: string) => ({ value, label: fmt(label) });
  const options: Record<string, { value: string; label: string }[]> = {
    language: LANGUAGE_OPTIONS.map(item => ({ value: item.key, label: item.label })),
    silentOpenTabModifierKey: [
      { value: 'alt', label: 'Option / Alt' },
      { value: 'cmdOrCtrl', label: 'Command / Ctrl' },
      { value: 'shift', label: 'Shift' },
      option('', 'common.none'),
    ],
    openTabModifierKey: [
      { value: 'alt', label: 'Option / Alt' },
      { value: 'cmdOrCtrl', label: 'Command / Ctrl' },
      { value: 'shift', label: 'Shift' },
      option('', 'common.none'),
    ],
    openingTabsOrder: [
      option('default', 'common.default'),
      option('reverse', 'common.reverse'),
    ],
    groupInsertPosition: [option('top', 'common.top'), option('bottom', 'common.bottom')],
    tabInsertPosition: [option('top', 'common.top'), option('bottom', 'common.bottom')],
    newTabDisplay: ['default', 'niceNewtab', 'homePage'].map(value =>
      option(value, `settings.newTabDisplay.${value}`),
    ),
    autoSyncTimeUnit: [
      option('m', 'settings.autoSyncTimeUnit.m'),
      option('h', 'settings.autoSyncTimeUnit.h'),
    ],
    autoSyncType: autoSyncTypeOptions.map(item => ({
      value: item.type,
      label: item.label,
    })),
    actionAutoCloseFlags: SEND_TAB_ACTION_NAMES.map(value =>
      option(value, `common.${value}`),
    ),
    groupActionBtnsCommonlyUsed: groupActionOptions.map(item => ({
      value: item.actionName,
      label: $fmt(item.labelKey),
    })),
    popupModuleDisplays: POPUP_MODULE_NAMES.map(value =>
      option(value, `common.${value}`),
    ),
  };
  const control = (field: SettingsField, disabled: boolean, label: string) => {
    const key = field.key;
    if (field.type === 'toggle')
      return (
        <input
          type="checkbox"
          role="switch"
          className="settings-toggle"
          aria-label={label}
          disabled={disabled}
        />
      );
    if (key === 'themeType') return <ThemeOptions label={label} disabled={disabled} />;
    if (field.type === 'select')
      return (
        <select aria-label={label} disabled={disabled}>
          {options[key]?.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    if (field.type === 'number') {
      const range =
        key === 'scheduledSnapshotInterval'
          ? scheduledSnapshotIntervalRange
          : key === 'scheduledSnapshotLimit'
            ? scheduledSnapshotLimitRange
            : { min: field.min, max: field.max, step: field.step || 1 };
      if (key === 'scheduledSnapshotInterval' || key === 'scheduledSnapshotLimit')
        return (
          <NumberWithUnit
            label={label}
            unit={fmt(
              key === 'scheduledSnapshotInterval'
                ? 'common.minute'
                : 'settings.frozen.recordsUnit',
            )}
            {...range}
            disabled={
              disabled ||
              (key === 'scheduledSnapshotLimit' && !!browser.extension.inIncognitoContext)
            }
          />
        );
      return (
        <InputNumber aria-label={label} {...range} precision={0} disabled={disabled} />
      );
    }
    if (field.type === 'multi')
      return (
        <Checkbox.Group
          className="settings-checkbox-grid"
          aria-label={label}
          options={options[key]}
          disabled={disabled}
        />
      );
    if (field.type === 'textarea')
      return <Input.TextArea aria-label={label} autoSize={{ minRows: 4, maxRows: 10 }} />;
    if (field.type === 'timeRanges') return <TimeRanges disabled={disabled} />;
    if (field.type === 'menuOrder') return <ContextMenuConfig form={form} />;
    return <Input aria-label={label} />;
  };
  return (
    <>
      {settingsSections.map(section => (
        <div
          key={section.id}
          hidden={sectionId !== section.id}
          data-settings-section={section.id}
        >
          {section.groups.map(group => (
            <section className="settings-card" key={group.id}>
              <header className="settings-card-header">
                <div>
                  <h3>{fmt(`settings.frozen.group.${group.id}.title`)}</h3>
                  {group.description && (
                    <p>{fmt(`settings.frozen.group.${group.id}.description`)}</p>
                  )}
                </div>
              </header>
              {group.fields.map(field => {
                const disabled = field.disabledBy
                  ? field.disabledBy.startsWith('!')
                    ? !!values[field.disabledBy.slice(1) as keyof SettingsProps]
                    : !values[field.disabledBy as keyof SettingsProps]
                  : false;
                const large =
                  field.key === 'themeType' ||
                  [
                    'textarea',
                    'multi',
                    'titleRules',
                    'timeRanges',
                    'menuOrder',
                    'template',
                  ].includes(field.type);
                const label = fmt(`settings.frozen.field.${field.key}`);
                if (field.type === 'titleRules')
                  return (
                    <div
                      className="setting-control-row large-control"
                      key={field.key}
                      data-setting-key={field.key}
                    >
                      <div className="setting-control-label">
                        <label>{label}</label>
                      </div>
                      <div className="setting-control">
                        <FormModulePageTitle form={form} />
                      </div>
                    </div>
                  );
                return (
                  <div
                    className={`setting-control-row ${large ? 'large-control' : ''} ${disabled ? 'is-disabled' : ''}`}
                    key={field.key}
                    data-setting-key={field.key}
                  >
                    <div className="setting-control-label">
                      <label htmlFor={`settings_${field.key}`}>{label}</label>
                      {field.helperKey && (
                        <Tooltip title={fmt(field.helperKey)}>
                          <button
                            type="button"
                            className="setting-help"
                            aria-label={label}
                          >
                            <QuestionCircleOutlined />
                          </button>
                        </Tooltip>
                      )}
                    </div>
                    <div className="setting-control">
                      <Form.Item
                        name={field.key}
                        valuePropName={field.type === 'toggle' ? 'checked' : 'value'}
                        rules={
                          field.type === 'number'
                            ? [
                                {
                                  required: true,
                                  type: 'number',
                                  min: field.min,
                                  max: field.max,
                                },
                              ]
                            : undefined
                        }
                      >
                        {control(field, disabled, label)}
                      </Form.Item>
                      {field.type === 'template' && (
                        <QuickActions
                          onChange={value => {
                            form.setFieldValue(field.key, value);
                            eventEmitter.emit('settings:values-change');
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      ))}
    </>
  );
}
