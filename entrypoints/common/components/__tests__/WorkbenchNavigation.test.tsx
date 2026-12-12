// @vitest-environment happy-dom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import {
  createMemoryRouter,
  Link,
  RouterProvider,
  useBlocker,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import WorkbenchBackButton from '../WorkbenchBackButton';
import { WorkbenchNavigationProvider } from '../WorkbenchNavigation';

afterEach(cleanup);
function Page() {
  const location = useLocation();
  const navigate = useNavigate();
  const [parent, setParent] = useState(false);
  const [dirty, setDirty] = useState(false);
  const blocker = useBlocker(dirty);
  return (
    <>
      <p data-testid="path">{location.pathname}</p>
      <WorkbenchBackButton onBack={parent ? () => setParent(false) : undefined} />
      <Link to="/bookmarks">Bookmarks</Link>
      <Link to="/settings">Settings</Link>
      <Link to="/sync">Sync</Link>
      <button onClick={() => navigate('/sync', { replace: true })}>Replace</button>
      <button onClick={() => setParent(true)}>Enter folder</button>
      <button onClick={() => setDirty(true)}>Change settings</button>
      {blocker.state === 'blocked' && (
        <>
          <button onClick={() => blocker.reset()}>Stay</button>
          <button onClick={() => blocker.proceed()}>Leave</button>
        </>
      )}
    </>
  );
}
const mount = (entries = ['/home']) => {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <WorkbenchNavigationProvider>
            <Page />
          </WorkbenchNavigationProvider>
        ),
      },
    ],
    { initialEntries: entries },
  );
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <RouterProvider router={router} />
    </IntlProvider>,
  );
};
const back = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Back' });
const at = (path: string) =>
  waitFor(() => expect(screen.getByTestId('path').textContent).toBe(path));

it('首次打开不回退到本次工作台之外的历史记录', () => {
  mount(['/external', '/home']);
  expect(back().disabled).toBe(true);
});
it('按实际访问顺序返回并在首个页面置灰', async () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'Bookmarks' }));
  await at('/bookmarks');
  fireEvent.click(screen.getByRole('link', { name: 'Settings' }));
  await at('/settings');
  fireEvent.click(back());
  await at('/bookmarks');
  fireEvent.click(back());
  await at('/home');
  expect(back().disabled).toBe(true);
});
it('替换当前路由不会多增加一条可返回记录', async () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'Bookmarks' }));
  await at('/bookmarks');
  fireEvent.click(screen.getByRole('button', { name: 'Replace' }));
  await at('/sync');
  fireEvent.click(back());
  await at('/home');
  expect(back().disabled).toBe(true);
});
it('返回后访问新页面不会返回已丢弃的前进分支', async () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'Bookmarks' }));
  await at('/bookmarks');
  fireEvent.click(screen.getByRole('link', { name: 'Settings' }));
  await at('/settings');
  fireEvent.click(back());
  await at('/bookmarks');
  fireEvent.click(screen.getByRole('link', { name: 'Sync' }));
  await at('/sync');
  fireEvent.click(back());
  await at('/bookmarks');
  fireEvent.click(back());
  await at('/home');
  expect(back().disabled).toBe(true);
});
it('本页上一级优先于工作台路由返回', async () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'Bookmarks' }));
  await at('/bookmarks');
  fireEvent.click(screen.getByRole('button', { name: 'Enter folder' }));
  fireEvent.click(back());
  await at('/bookmarks');
  expect(back().disabled).toBe(false);
  fireEvent.click(back());
  await at('/home');
});
it('未保存提醒取消后不消耗记录，确认后才能返回', async () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'Settings' }));
  await at('/settings');
  fireEvent.click(screen.getByRole('button', { name: 'Change settings' }));
  fireEvent.click(back());
  fireEvent.click(await screen.findByRole('button', { name: 'Stay' }));
  await at('/settings');
  expect(back().disabled).toBe(false);
  fireEvent.click(back());
  fireEvent.click(await screen.findByRole('button', { name: 'Leave' }));
  await at('/home');
  expect(back().disabled).toBe(true);
});
it('独立弹窗显式置灰时不触发返回操作', () => {
  const onBack = vi.fn();
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <WorkbenchBackButton disabled onBack={onBack} />
    </IntlProvider>,
  );
  fireEvent.click(back());
  expect(back().disabled).toBe(true);
  expect(onBack).not.toHaveBeenCalled();
});
