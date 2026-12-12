import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import Root from '~/entrypoints/common/components/Root.tsx';
import App from './App.tsx';
import '../options/workspace.css';
import '../options/opendesign/popup-entry.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root pageContext="popupPage">
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#673ab7',
            fontFamily:
              'Lexend, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          },
        }}
      >
        <App />
      </ConfigProvider>
    </Root>
  </React.StrictMode>,
);
