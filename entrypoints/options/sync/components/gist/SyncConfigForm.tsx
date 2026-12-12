import { useEffect, useState } from 'react';
import { Form, Button, Alert } from 'antd';
import type { FormProps } from 'antd';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import type { SyncConfigProps, SyncRemoteType } from '~/entrypoints/types';
import { syncUtils } from '~/entrypoints/common/storage';

import { StyledSyncConfig } from '../../Sync.styled';
import SyncConfigFormItem from './SyncConfigFormItem';

type SyncConfigFormProps = {
  syncConfig?: SyncConfigProps;
  remoteType?: SyncRemoteType;
  onChange?: (data: SyncConfigProps) => void;
};

export default function SyncConfigFormGist({
  onChange,
  remoteType,
}: SyncConfigFormProps) {
  const { $fmt } = useIntlUtls();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  const onFinish: FormProps<SyncConfigProps>['onFinish'] = async values => {
    setSaving(true);
    setError(false);
    try {
      await syncUtils.setConfig(values);
      onChange?.(await syncUtils.getConfig());
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };
  const load = async () => {
    try {
      form.setFieldsValue(await syncUtils.getConfig());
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
        initialValues={syncUtils.initialConfig}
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
        {(!remoteType || remoteType === 'github') && (
          <SyncConfigFormItem form={form} type="github" />
        )}
        {(!remoteType || remoteType === 'gitee') && (
          <SyncConfigFormItem form={form} type="gitee" />
        )}

        <Form.Item className="connection-form-actions" style={{ marginTop: '24px' }}>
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
