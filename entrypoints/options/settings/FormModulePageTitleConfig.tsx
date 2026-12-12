import styled from 'styled-components';
import { Form, Button, Select, Input } from 'antd';
import type { FormItemProps, FormInstance } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { ENUM_SETTINGS_PROPS, ENUM_COLORS } from '~/entrypoints/common/constants';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import type { SettingsProps } from '~/entrypoints/types';
import WorkbenchIcon from '../components/WorkbenchIcon';

const { PAGE_TITLE_CONFIG } = ENUM_SETTINGS_PROPS;

const StyledConfigItem = styled.div`
  @layer woootab-legacy {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 40px;
    align-items: end;
    gap: 12px;
    padding: 16px;
    margin-bottom: 12px;
    border: 1px solid var(--workspace-line, #e5e2eb);
    border-radius: 8px;
    background: var(--workspace-canvas, #faf9fc);
    .config-item-form-box {
      display: grid;
      grid-template-columns: 160px minmax(0, 1fr) minmax(0, 1fr);
      align-items: end;
      gap: 12px;
      min-width: 0;
    }
    .config-item-form-box .nicetab-form-item {
      margin: 0;
      min-width: 0;
    }
    .config-item-form-box .nicetab-select {
      width: 100%;
    }
    .config-item-action-box {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 40px;
    }
    @media (max-width: 1000px) {
      .config-item-form-box {
        grid-template-columns: 140px minmax(0, 1fr);
      }
      .config-item-title {
        grid-column: 1 / -1;
      }
    }
    @media (max-width: 760px) {
      .config-item-form-box {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  }
`;

export default function FormModulePageTitleConfig(
  props: FormItemProps & { form: FormInstance<SettingsProps> },
) {
  const { $fmt } = useIntlUtls();
  const { form, ...formItemProps } = props;

  const options = useMemo(() => {
    return [
      {
        label: $fmt('common.equal'),
        value: 'equal',
      },
      {
        label: $fmt('common.startsWith'),
        value: 'startsWith',
      },
      {
        label: $fmt('common.endsWith'),
        value: 'endsWith',
      },
      {
        label: $fmt('common.contains'),
        value: 'contains',
      },
      {
        label: $fmt('common.regex'),
        value: 'regex',
      },
      {
        label: $fmt('common.wildcard'),
        value: 'wildcard',
      },
    ];
  }, [$fmt]);

  return (
    <Form.Item noStyle {...formItemProps}>
      <Form.List name={PAGE_TITLE_CONFIG}>
        {(fields, { add, remove }, { errors }) => (
          <>
            {!fields.length && (
              <p className="title-rules-empty">
                {$fmt('settings.frozen.noTitleRules' as never)}
              </p>
            )}
            {fields.map(field => (
              <StyledConfigItem className="settings-title-rule" key={field.key}>
                <div className="config-item-form-box">
                  <Form.Item
                    className="config-item-select"
                    name={[field.name, 'mode']}
                    label={$fmt('common.matchMode')}
                    initialValue="equal"
                  >
                    <Select options={options} placeholder={$fmt('common.matchMode')} />
                  </Form.Item>
                  <Form.Item
                    className="config-item-url"
                    name={[field.name, 'url']}
                    label={$fmt('common.url')}
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: $fmt({
                          id: 'common.pleaseInput',
                          values: { label: $fmt('common.url') },
                        }),
                      },
                    ]}
                  >
                    <Input placeholder={$fmt('common.url')} />
                  </Form.Item>
                  <Form.Item
                    className="config-item-title"
                    name={[field.name, 'title']}
                    label={$fmt('common.title')}
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: $fmt({
                          id: 'common.pleaseInput',
                          values: { label: $fmt('common.title') },
                        }),
                      },
                    ]}
                  >
                    <Input placeholder={$fmt('common.title')} />
                  </Form.Item>
                </div>

                <div className="config-item-action-box">
                  <Button
                    type="text"
                    danger
                    className="dynamic-delete-button"
                    aria-label={$fmt('common.delete')}
                    onClick={() => {
                      remove(field.name);
                    }}
                  >
                    <WorkbenchIcon name="trash" />
                  </Button>
                </div>
              </StyledConfigItem>
            ))}
            <Form.Item>
              <Button
                className="title-rule-add"
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() => add()}
              >
                {$fmt('settings.frozen.addTitleRule' as never)}
              </Button>
              <Form.ErrorList errors={errors} />
            </Form.Item>
          </>
        )}
      </Form.List>
    </Form.Item>
  );
}
