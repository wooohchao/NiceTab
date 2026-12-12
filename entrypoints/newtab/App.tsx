import { lazy, Suspense, useEffect, useState } from 'react';
import Root from '~/entrypoints/common/components/Root';
import { resolveLanguage } from '~/entrypoints/common/constants';
import { getCustomLocaleMessages } from '~/entrypoints/common/locale';
import { settingsUtils } from '~/entrypoints/common/storage';

const Workbench = lazy(async () => {
  await import('../options/workspace.css');
  await import('../options/opendesign/index.css');
  await import('../options/opendesign/bridge.css');
  const script = document.createElement('script');
  script.src = browser.runtime.getURL('/opendesign/text-overflow.js');
  document.head.appendChild(script);
  return import('../options/App');
});
const NiceNewTab = lazy(() => import('../nice-newtab/App'));

export default function NewTab() {
  const [display, setDisplay] = useState<'homePage' | 'niceNewtab'>();
  useEffect(() => {
    let mounted = true;
    document.title = getCustomLocaleMessages(
      resolveLanguage(browser.i18n.getUILanguage()),
    )['newtab.title'];
    void settingsUtils.getSettings().then(async settings => {
      if (!mounted) return;
      if (settings.newTabDisplay === 'default') {
        const tab = await browser.tabs.getCurrent();
        if (mounted && tab?.id !== undefined) {
          await browser.tabs.update(tab.id, {
            url: import.meta.env.FIREFOX ? 'about:home' : 'chrome://new-tab-page/',
          });
        }
        return;
      }
      setDisplay(settings.newTabDisplay === 'niceNewtab' ? 'niceNewtab' : 'homePage');
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (!display) return null;
  return (
    <Root pageContext={display === 'homePage' ? 'optionsPage' : 'newtabPage'}>
      <Suspense fallback={null}>
        {display === 'homePage' ? <Workbench nativeNewTab /> : <NiceNewTab />}
      </Suspense>
    </Root>
  );
}
