// @vitest-environment happy-dom
import React from 'react';
import { Form } from 'antd';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import PageTitleConfig from '../FormModulePageTitleConfig';
vi.mock('~/entrypoints/common/hooks/global', () => ({
  useIntlUtls: () => ({
    $fmt: (value: string | { id: string }) =>
      typeof value === 'string' ? value : value.id,
  }),
}));
afterEach(cleanup);
function Harness() {
  const [form] = Form.useForm();
  const value = Form.useWatch('pageTitleConfig', form);
  return (
    <Form form={form} initialValues={{ pageTitleConfig: [] }}>
      <PageTitleConfig form={form} />
      <output data-testid="rules">{JSON.stringify(value)}</output>
    </Form>
  );
}
it('空规则有说明，整行添加入口创建可编辑规则，删除后返回空态', async () => {
  render(<Harness />);
  expect(screen.getByText('settings.frozen.noTitleRules')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /settings.frozen.addTitleRule/ }));
  fireEvent.change(await screen.findByRole('textbox', { name: 'common.url' }), {
    target: { value: 'https://example.test/*' },
  });
  fireEvent.change(screen.getByRole('textbox', { name: 'common.title' }), {
    target: { value: '中文 名称' },
  });
  await waitFor(() =>
    expect(JSON.parse(screen.getByTestId('rules').textContent || '[]')).toEqual([
      { mode: 'equal', url: 'https://example.test/*', title: '中文 名称' },
    ]),
  );
  fireEvent.click(screen.getByRole('button', { name: 'common.delete' }));
  await waitFor(() =>
    expect(screen.getByText('settings.frozen.noTitleRules')).toBeTruthy(),
  );
});
