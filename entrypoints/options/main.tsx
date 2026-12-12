import React from 'react';
import ReactDOM from 'react-dom/client';
import Root from '~/entrypoints/common/components/Root.tsx';
import App from './App.tsx';
import './workspace.css';
import './opendesign/index.css';
import './opendesign/bridge.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root pageContext="optionsPage">
      <App />
    </Root>
  </React.StrictMode>,
);
