// @vitest-environment happy-dom
import React from 'react';
import { Form } from 'antd';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import SettingsFields from '../SettingsFields';

vi.mock('~/entrypoints/common/hooks/global', () => ({
  useIntlUtls: () => ({
    $fmt: (value: string | { id: string }) =>
      typeof value === 'string' ? value : value.id,
  }),
  eventEmitter: { emit: vi.fn() },
}));
vi.mock('../components/ContextMenuConfig', () => ({
  default: () => <div>menu config</div>,
}));
vi.mock('../FormModulePageTitleConfig', () => ({
  default: () => (
    <Form.Item name="pageTitleConfig">
      <input />
    </Form.Item>
  ),
}));
afterEach(cleanup);
function Harness({ section }: { section: string }) {
  const [form] = Form.useForm();
  const values = Form.useWatch([], { form, preserve: true });
  return (
    <Form
      form={form}
      name="settings"
      initialValues={{
        closeTabsAfterSendTabs: true,
        actionAutoCloseFlags: [],
        autoSync: false,
        autoSyncTimeUnit: 'm',
        autoSyncInterval: 30,
        autoSyncType: 'auto-push-merge',
        scheduledSnapshotsEnabled: true,
        scheduledSnapshotInterval: 10,
        scheduledSnapshotLimit: 30,
        autoSyncTimeRanges: [['01:07', '04:13']],
        linkTemplate: '{{url}} | {{title}}',
      }}
    >
      <SettingsFields form={form} sectionId={section} />
      <output data-testid="settings-draft">{JSON.stringify(values || {})}</output>
    </Form>
  );
}
describe('冻结设置字段与依赖', () => {
  it('10分区47字段均挂载，隐藏分区仍保留字段，不复活已删除的图标角标设置', () => {
    const { container } = render(<Harness section="common" />);
    expect(container.querySelectorAll('[data-settings-section]')).toHaveLength(10);
    const keys = [...container.querySelectorAll('[data-setting-key]')].map(row =>
      row.getAttribute('data-setting-key'),
    );
    expect(keys).toHaveLength(47);
    expect(new Set(keys).size).toBe(47);
    expect(keys).toContain('tabCountThreshold');
    expect(keys).not.toContain('showOpenedTabCount');
    expect(
      container
        .querySelector('[data-setting-key="tabCountThreshold"] input')
        ?.getAttribute('aria-valuemax'),
    ).toBe('100000');
  });
  it('关闭全局自动关闭后才可选择单独关闭操作', async () => {
    render(<Harness section="sendTabs" />);
    const option = screen.getByRole('checkbox', { name: 'common.sendAllTabs' });
    expect((option as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(
      screen.getByRole('switch', {
        name: 'settings.frozen.field.closeTabsAfterSendTabs',
      }),
    );
    await waitFor(() => expect((option as HTMLInputElement).disabled).toBe(false));
  });
  it('自动同步开关控制计划，启用后可选真实拉取合并等四种模式', async () => {
    render(<Harness section="sync" />);
    const mode = screen.getByRole('combobox', {
      name: 'settings.frozen.field.autoSyncType',
    });
    expect((mode as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(
      screen.getByRole('switch', { name: 'settings.frozen.field.autoSync' }),
    );
    await waitFor(() => expect((mode as HTMLInputElement).disabled).toBe(false));
    const options = [...(mode as HTMLSelectElement).options];
    expect(
      options.some(option => option.text === 'settings.syncType.autoPullMerge'),
    ).toBe(true);
    expect(options).toHaveLength(4);
    fireEvent.change(mode, { target: { value: 'auto-pull-merge' } });
    await waitFor(() =>
      expect(screen.getByTestId('settings-draft').textContent).toContain(
        '"autoSyncType":"auto-pull-merge"',
      ),
    );
  });
  it('快照数字显示单位且包装后的输入仍写回正式字段', async () => {
    render(<Harness section="snapshot" />);
    expect(screen.getByText('common.minute')).toBeTruthy();
    expect(screen.getByText('settings.frozen.recordsUnit')).toBeTruthy();
    const limit = screen.getByRole('spinbutton', {
      name: 'settings.frozen.field.scheduledSnapshotLimit',
    });
    fireEvent.change(limit, { target: { value: '35' } });
    fireEvent.blur(limit);
    await waitFor(() =>
      expect(
        JSON.parse(screen.getByTestId('settings-draft').textContent || '{}')
          .scheduledSnapshotLimit,
      ).toBe(35),
    );
  });
  it('模板快捷按钮只更新模板草稿，保留原始Mustache占位符', async () => {
    render(<Harness section="otherActions" />);
    fireEvent.click(screen.getByRole('button', { name: 'common.title: common.url' }));
    await waitFor(() =>
      expect(
        JSON.parse(screen.getByTestId('settings-draft').textContent || '{}').linkTemplate,
      ).toBe('{{title}}: {{url}}'),
    );
    expect(
      screen.getByRole('group', { name: 'common.quickAction' }).querySelector('mark'),
    ).toBeNull();
  });
  it('两个独立时间输入保留非15分钟刻度，添加/删除时段保留真实数组格式', async () => {
    render(<Harness section="sync" />);
    const start = screen.getByRole('textbox', { name: 'settings.frozen.rangeStart 1' });
    expect((start as HTMLInputElement).value).toBe('01:07');
    expect((start as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(
      screen.getByRole('switch', { name: 'settings.frozen.field.autoSync' }),
    );
    await waitFor(() => expect((start as HTMLInputElement).disabled).toBe(false));
    fireEvent.click(
      screen.getByRole('button', { name: /settings.autoSyncTimeRanges.addRange/ }),
    );
    await waitFor(() =>
      expect(
        JSON.parse(screen.getByTestId('settings-draft').textContent || '{}')
          .autoSyncTimeRanges,
      ).toEqual([
        ['01:07', '04:13'],
        ['00:00', '23:59'],
      ]),
    );
    fireEvent.click(screen.getAllByRole('button', { name: 'common.delete' })[0]);
    await waitFor(() =>
      expect(
        JSON.parse(screen.getByTestId('settings-draft').textContent || '{}')
          .autoSyncTimeRanges,
      ).toEqual([['00:00', '23:59']]),
    );
  });
});
