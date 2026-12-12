// @vitest-environment happy-dom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { IntlProvider, createIntl } from 'react-intl';
import { ConfigProvider } from 'antd';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import {
  tabListUtils,
  settingsUtils,
  syncUtils,
  syncWebDAVUtils,
} from '~/entrypoints/common/storage';
import ImportExportPage from '..';
const intl = createIntl({ locale: 'en-US', messages });
beforeEach(async () => {
  fakeBrowser.reset();
  await tabListUtils.setTagList([tabListUtils.createStagingAreaTag()]);
});
afterEach(cleanup);
it('配置子区可直达，菜单切区写module，hash返回偏好子区可重现', async () => {
  window.location.hash = '/import-export?module=syncConfig';
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <ImportExportPage />
    </IntlProvider>,
  );
  await screen.findByRole('heading', {
    name: messages['importExport.syncConfigModuleTitle'],
  });
  const tabs = intl.formatMessage(
    { id: 'importExport.moduleTitle' },
    { action: 'other' },
  );
  fireEvent.click(screen.getByRole('menuitem', { name: name => name.includes(tabs) }));
  await waitFor(() => expect(window.location.hash).toBe('#/import-export?module=tabs'));
  window.location.hash = '/import-export?module=settings';
  fireEvent(window, new HashChangeEvent('hashchange'));
  await screen.findByRole('heading', {
    name: messages['importExport.settingsModuleTitle'],
  });
});

it.each([
  { section: 'settings', content: '{"autoSyncTimeRanges":"09:00"}' },
  { section: 'syncConfig', content: '{"invalid":true}' },
])(
  '原生文件输入沿用$section验证，损坏文件不改已有设置或连接',
  async ({ section, content }) => {
    window.location.hash = '/import-export?module=' + section;
    const previous = {
      settings: await settingsUtils.getSettings(),
      gist: await syncUtils.getConfig(),
      webdav: await syncWebDAVUtils.getConfig(),
    };
    render(
      <IntlProvider locale="en-US" messages={messages}>
        <ImportExportPage />
      </IntlProvider>,
    );
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(input).not.toBeNull();
    fireEvent.change(input, {
      target: {
        files: [new File([content], 'invalid.json', { type: 'application/json' })],
      },
    });
    await screen.findByText(messages['importExport.importFailed']);
    expect(await settingsUtils.getSettings()).toEqual(previous.settings);
    expect(await syncUtils.getConfig()).toEqual(previous.gist);
    expect(await syncWebDAVUtils.getConfig()).toEqual(previous.webdav);
  },
);

it('原生格式和模式控件仍使用OneTab解析；覆盖先确认、取消不写入，确认后保留备份', async () => {
  window.location.hash = '/import-export?module=tabs';
  const before = await tabListUtils.getTagList();
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <IntlProvider locale="en-US" messages={messages}>
        <ImportExportPage />
      </IntlProvider>
    </ConfigProvider>,
  );
  const format = document.querySelector<HTMLSelectElement>('#import-format')!;
  fireEvent.change(format, { target: { value: '2' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Overwrite' }));
  fireEvent.change(document.querySelector('textarea')!, {
    target: { value: 'https://new.example/ | Imported native controls' },
  });
  fireEvent.click(
    await screen.findByRole('button', { name: messages['importExport.importFromText'] }),
  );
  await screen.findByText(messages['workspace.overwriteConfirm']);
  fireEvent.click(screen.getByRole('button', { name: messages['common.cancel'] }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(await tabListUtils.getTagList()).toEqual(before);
  fireEvent.click(
    await screen.findByRole('button', { name: messages['importExport.importFromText'] }),
  );
  const dialog = await screen.findByRole('dialog');
  expect(within(dialog).getByText(messages['workspace.overwriteConfirm'])).toBeTruthy();
  fireEvent.click(
    within(dialog).getByRole('button', { name: messages['common.import'] }),
  );
  await screen.findByText(messages['importExport.importSuccess']);
  const urls = (await tabListUtils.getTagList()).flatMap(tag =>
    tag.groupList.flatMap(group => group.tabList.map(tab => tab.url)),
  );
  expect(urls).toEqual(['https://new.example/']);
  expect(await browser.storage.local.get('tabListImportBackup')).toEqual({
    tabListImportBackup: before,
  });
});
