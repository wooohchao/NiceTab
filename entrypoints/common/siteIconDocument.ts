// This controller changes favicon links only. It never changes page content or navigation.
const OWN_ICON = 'data-woootab-site-icon';
const ATTRS = ['href', 'rel', 'type', 'sizes', 'media'] as const;
type IconAttributes = Record<(typeof ATTRS)[number], string | null>;
const isIcon = (link: HTMLLinkElement) =>
  link.rel.toLowerCase().split(/\s+/).includes('icon');
const snapshot = (link: HTMLLinkElement): IconAttributes =>
  Object.fromEntries(
    ATTRS.map(name => [name, link.getAttribute(name)]),
  ) as IconAttributes;

export function createSiteIconDocument(
  doc: Document,
  reportOriginal: (href: string) => void,
) {
  let selected = '';
  let overridden = false;
  let owned: HTMLLinkElement | undefined;
  const originals = new Map<HTMLLinkElement, IconAttributes>();
  const observe = () =>
    observer.observe(doc.documentElement || doc, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    });
  const capture = (records: MutationRecord[]) => {
    for (const record of records) {
      const link = record.target;
      // A site may reuse our only icon node (querySelector('link[rel=icon]')).
      // Once it supplies a different href, that node is a real page declaration.
      if (
        link === owned &&
        record.attributeName === 'href' &&
        owned.getAttribute('href') !== selected
      ) {
        originals.set(owned, snapshot(owned));
        owned.removeAttribute(OWN_ICON);
        owned = undefined;
      }
      if (
        record.type === 'attributes' &&
        link instanceof HTMLLinkElement &&
        originals.has(link)
      ) {
        const name = record.attributeName as (typeof ATTRS)[number];
        originals.get(link)![name] = link.getAttribute(name);
      }
    }
  };
  const originalHref = () => {
    const links = [...doc.querySelectorAll<HTMLLinkElement>('link[rel]')].filter(
      link => link !== owned && isIcon(link),
    );
    const last = links.at(-1);
    if (!last) return '';
    const href = originals.get(last)?.href ?? last.getAttribute('href');
    try {
      return href ? new URL(href, doc.baseURI).href : '';
    } catch {
      return '';
    }
  };
  const restore = (link: HTMLLinkElement, attrs: IconAttributes) => {
    for (const name of ATTRS) {
      const value = attrs[name];
      if (value === null) link.removeAttribute(name);
      else link.setAttribute(name, value);
    }
  };
  const render = (records: MutationRecord[] = []) => {
    capture(records);
    observer.disconnect();
    if (!selected) {
      owned?.remove();
      owned = undefined;
      originals.forEach((attrs, link) => {
        restore(link, attrs);
        // Chrome can retain the removed custom candidate until an original link
        // is reattached. Keep the same node, listeners, and sibling position.
        if (overridden && link.isConnected && link.parentNode) {
          const parent = link.parentNode;
          const next = link.nextSibling;
          link.remove();
          parent.insertBefore(link, next);
        }
      });
      originals.clear();
      if (
        overridden &&
        doc.head &&
        ![...doc.querySelectorAll<HTMLLinkElement>('link[rel]')].some(isIcon)
      ) {
        // Chrome otherwise keeps the previous custom icon when this page originally
        // declared none. Re-request its standard fallback once, even when it is 404.
        const fallback = doc.createElement('link');
        fallback.rel = 'icon';
        fallback.href = new URL('/favicon.ico', doc.URL).href;
        doc.head.append(fallback);
      }
      overridden = false;
    } else {
      overridden = true;
      for (const link of doc.querySelectorAll<HTMLLinkElement>('link[rel]')) {
        if (link === owned) continue;
        if (!isIcon(link)) {
          const attrs = originals.get(link);
          if (attrs) {
            restore(link, attrs);
            originals.delete(link);
          }
          continue;
        }
        if (!originals.has(link)) originals.set(link, snapshot(link));
        link.href = selected;
        link.type = 'image/png';
        link.removeAttribute('sizes');
      }
      if (doc.head) {
        owned ??= doc.createElement('link');
        owned.setAttribute(OWN_ICON, '');
        owned.rel = 'icon';
        owned.type = 'image/png';
        owned.href = selected;
        doc.head.append(owned);
      }
    }
    observe();
    const href = originalHref();
    if (href && href !== selected) reportOriginal(href);
  };
  const observer = new MutationObserver(records => {
    // Ignore unrelated body mutations; only favicon/head replacement affects this controller.
    if (
      records.some(
        record =>
          (record.type === 'attributes' && record.target instanceof HTMLLinkElement) ||
          [...record.addedNodes, ...record.removedNodes].some(
            node =>
              node === owned ||
              node instanceof HTMLLinkElement ||
              node instanceof HTMLHeadElement ||
              (node instanceof Element && !!node.querySelector('link[rel]')),
          ),
      )
    )
      render(records);
  });
  observe();
  return {
    apply(iconDataUrl: string) {
      selected = iconDataUrl;
      render(observer.takeRecords());
    },
    getOriginalHref: originalHref,
    dispose() {
      selected = '';
      render(observer.takeRecords());
      observer.disconnect();
    },
  };
}
