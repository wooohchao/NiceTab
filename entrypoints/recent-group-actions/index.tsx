import ReactDOM from 'react-dom/client';
import { StyleProvider } from '@ant-design/cssinjs';
import { StyleSheetManager } from 'styled-components';
import { ConfigProvider } from 'antd';
import Root from '~/entrypoints/common/components/Root';
import {
  OPEN_RECENT_PICKER,
  type RecentGroupPicker,
} from '~/entrypoints/common/recentGroupPicker';
import App from './App';

function showPicker(data: RecentGroupPicker, onClose: () => void) {
  const host = document.createElement('woootab-recent-group');
  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = `
    :host { all: initial !important; }
    dialog { outline: none; padding: 0; border: 0; width: min(464px, 94vw); max-height: 92dvh;
      border-radius: 18px; box-shadow: 0 18px 64px #19133338; }
    dialog::backdrop { background: rgb(24 18 44 / 24%); }
  `;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'woootab · ' + data.groupName);
  shadow.append(style, dialog);
  document.documentElement.append(host);
  const root = ReactDOM.createRoot(dialog);
  const close = () => {
    onClose();
    dialog.close();
    root.unmount();
    host.remove();
  };
  dialog.addEventListener('keydown', event => event.stopPropagation());
  root.render(
    <StyleProvider container={shadow}>
      <StyleSheetManager target={shadow}>
        <Root pageContext="contentScriptPage" messageContainer={dialog}>
          <ConfigProvider theme={{ token: { colorPrimary: '#673ab7' } }}>
            <App data={data} close={close} />
          </ConfigProvider>
        </Root>
      </StyleSheetManager>
    </StyleProvider>,
  );
  dialog.showModal();
  return close;
}

export default defineUnlistedScript(() => {
  // 同一网页再次点击分组时，复用隔离环境里的监听器。
  const state = globalThis as typeof globalThis & { woootabPickerInstalled?: boolean };
  if (state.woootabPickerInstalled) return;
  state.woootabPickerInstalled = true;
  let dismiss: (() => void) | undefined;
  browser.runtime.onMessage.addListener((message: unknown) => {
    if (
      !message ||
      typeof message !== 'object' ||
      !('type' in message) ||
      message.type !== OPEN_RECENT_PICKER
    )
      return;
    dismiss?.();
    dismiss = showPicker(message as RecentGroupPicker, () => {
      dismiss = undefined;
    });
    return Promise.resolve(true);
  });
});
