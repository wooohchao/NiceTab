// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import type { WindowSnapshotTab, WindowSnapshotGroup } from '~/entrypoints/types';
import SnapshotDetails from '../SnapshotDetails';
vi.mock('~/entrypoints/common/components/Favicon', () => ({ default: () => <span /> }));
afterEach(cleanup);
it('真实固定/分组/未分组顺序不变，折叠仅影响显示且保留固定状态', () => {
  const tab = (id: string, pinned = false): WindowSnapshotTab => ({
    type: 'tab',
    id,
    title: id,
    url: `https://${id}.example/`,
    pinned,
    active: false,
  });
  const group: WindowSnapshotGroup = {
    type: 'group',
    id: 'original-group',
    title: 'Original group',
    color: '#673ab7',
    collapsed: true,
    tabs: [tab('grouped')],
  };
  const record = {
    items: [tab('pinned-a', true), tab('pinned-b', true), group, tab('loose')],
  };
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <SnapshotDetails record={record} />
    </IntlProvider>,
  );
  expect(
    screen.getAllByRole('heading', { name: messages['workspace.panelPinned'] }),
  ).toHaveLength(1);
  expect(screen.getAllByText(messages['snapshots.pinned'])).toHaveLength(2);
  expect(
    [...document.querySelectorAll('.detail-tab-title')].map(node => node.textContent),
  ).toEqual(['pinned-a', 'pinned-b', 'grouped', 'loose']);
  const button = screen.getByRole('button', { name: /Original group/ });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(group.collapsed).toBe(true);
  expect(group.tabs[0].id).toBe('grouped');
});
