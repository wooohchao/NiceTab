import { useEffect, useState } from 'react';
import { Form, Button, Alert } from 'antd';
import type { FormProps } from 'antd';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import type {
  SyncConfigWebDAVProps,
  SyncConfigItemWebDAVProps,
} from '~/entrypoints/types';
import { syncWebDAVUtils } from '~/entrypoints/common/storage';
import { omit } from '~/entrypoints/common/utils';

import { StyledSyncConfig } from '../../Sync.styled';
import SyncConfigFormItems from './SyncConfigFormItems';

type SyncConfigFormProps = {
  syncConfig?: SyncConfigWebDAVProps;
  selectedKey?: string;
  createNew?: boolean;
  onChange?: (data: SyncConfigWebDAVProps) => void;
};

function formatConfigItem(item: SyncConfigItemWebDAVProps) {
  const keys: Array<keyof SyncConfigItemWebDAVProps> = [
    'webdavConnectionUrl',
    'username',
    'password',
    'directory',
    'filename_tabList',
    'filename_settings',
  ];

  return keys.reduce((result, key) => {
    result[key] = item[key]?.trim?.() || '';
    return result;
  }, item);
}

export default function SyncConfigForm({
  onChange,
  selectedKey,
  createNew,
}: SyncConfigFormProps) {
  const { $fmt } = useIntlUtls();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  const onFinish: FormProps<SyncConfigWebDAVProps>['onFinish'] = async values => {
    setSaving(true);
    setError(false);
    try {
      const savedConfig = await syncWebDAVUtils.getConfig();
      const oldConfigListMap = savedConfig.configList.reduce<
        Record<string, SyncConfigItemWebDAVProps>
      >((result, item) => {
        result[item.key] = item;
        return result;
      }, {});

      const newConfigList = (values.configList || []).map(item => {
        const base =
          item.key && oldConfigListMap[item.key]
            ? oldConfigListMap[item.key]
            : syncWebDAVUtils.createConfigItem();
        return formatConfigItem({ ...base, ...(item.key ? item : omit(item, ['key'])) });
      });
      const editedMap = new Map(newConfigList.map(item => [item.key, item]));
      const configList = createNew
        ? [...savedConfig.configList, ...newConfigList]
        : selectedKey
          ? savedConfig.configList.flatMap(item =>
              item.key === selectedKey
                ? editedMap.has(item.key)
                  ? [editedMap.get(item.key)!]
                  : []
                : [item],
            )
          : newConfigList;
      const newConfig = { ...savedConfig, ...values, configList };

      await syncWebDAVUtils.setConfig(newConfig);
      onChange?.(newConfig);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const load = async () => {
    try {
      const config = await syncWebDAVUtils.getConfig();
      form.setFieldsValue(
        createNew
          ? { configList: [syncWebDAVUtils.createConfigItem()] }
          : selectedKey
            ? { configList: config.configList.filter(item => item.key === selectedKey) }
            : config,
      );
      setReady(true);
      setError(false);
    } catch {
      setError(true);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  return (
    <StyledSyncConfig>
      <Form
        className="workbench-connection-form"
        layout="vertical"
        colon={false}
        form={form}
        name="sync-config-form"
        initialValues={syncWebDAVUtils.initialConfig}
        autoComplete="off"
        onFinish={onFinish}
      >
        {error && (
          <Alert
            type="error"
            showIcon
            message={$fmt('common.failed')}
            action={<Button onClick={load}>{$fmt('common.reload')}</Button>}
          />
        )}
        <SyncConfigFormItems form={form} key="infini-cloud" />

        <Form.Item className="connection-form-actions">
          <Button
            className="button primary"
            autoInsertSpace={false}
            type="primary"
            htmlType="submit"
            loading={saving}
            disabled={!ready}
          >
            {$fmt('common.save')}
          </Button>
        </Form.Item>
      </Form>
    </StyledSyncConfig>
  );
}
