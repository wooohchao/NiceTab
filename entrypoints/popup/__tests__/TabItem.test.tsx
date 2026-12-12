// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, expect, it, vi } from 'vitest';
import type { Tabs } from 'wxt/browser';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import TabItem from '../TabItem';

vi.mock('~/entrypoints/common/components/Favicon', () => ({ default: () => <span /> }));
vi.mock('~/entrypoints/common/siteIcons', () => ({
  canCustomizePageUrl: (url: string) => url.startsWith('https://'),
}));
afterEach(cleanup);
const tab = {
  id: 42,
  index: 2,
  windowId: 3,
  active: false,
  highlighted: false,
  incognito: false,
  pinned: false,
  url: 'https://example.com/row',
  title: 'Row target',
} as Tabs.Tab;

it('行图标按钮只将所点标签页交给编辑器，不激活所在行', () => {
  const action = vi.fn();
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <TabItem tab={tab} onAction={action} />
    </IntlProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Change icon' }));
  expect(action.mock.calls).toEqual([['icon', tab]]);
});

it('活动页保留禁用的休眠槽，关闭仍只作用该页', () => {
  const action = vi.fn();
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <TabItem tab={{ ...tab, active: true }} onAction={action} />
    </IntlProvider>,
  );
  const discard = screen.getByRole<HTMLButtonElement>('button', { name: 'Hibernate' });
  expect(discard.disabled).toBe(true);
  fireEvent.click(discard);
  expect(action).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
  expect(action.mock.calls).toEqual([['remove', { ...tab, active: true }]]);
});
