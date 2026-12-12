(() => {
  'use strict';
  const selector = ".brand-wordmark-text,.nav-item>span,.sidebar-caption>span,.category-inbox>span:not(.count),.category-name,.group-name,.tree-folder-name,.tree-section-label>span,.admin-side-link>span:not(.side-count),.admin-side-label,#admin-sidebar-title,.collection-heading h1,#admin-title,.group-toggle h2,.bookmark-group-label h2,.folder-card-name,.site-name,.site-domain,.panel-title h2,.open-section-name,.open-tab-name,.panel-tools .checkbox-label>span,.popup-header h2,.popup-tab-name,.popup-group-toggle>span:nth-child(2),.icon-target strong,.icon-target small,.icon-pattern,.icon-selection>span,.snapshot-name h3,.snapshot-name p,.recycle-group-heading h3,.recycle-group-heading p,.recycle-tab>span,.connection-info h2,.dialog-detail strong,.dialog-detail p,#dialog-title,.search-result-copy strong,.search-result-copy small";
  const focusable = 'button,a[href],input,select,textarea,summary,[tabindex]';
  const tooltip = document.createElement('div');
  tooltip.id = 'full-text-tooltip';
  tooltip.className = 'full-text-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.setAttribute('popover', 'manual');
  tooltip.hidden = true;
  document.body.append(tooltip);

  let active = null;
  let owner = null;
  let hovered = null;
  let dismissed = null;
  let showTimer;
  let hideTimer;
  let queued = false;
  const observed = new Set();
  const addedFocus = new WeakSet();
  const clipped = el => el?.isConnected && el.getClientRects().length > 0 &&
    el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
  const text = el => el.textContent.trim();
  const focusOwner = el => el.closest(focusable) || el;

  function hide() {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    if (owner) {
      const ids = (owner.getAttribute('aria-describedby') || '').split(/\s+/)
        .filter(id => id && id !== tooltip.id);
      if (ids.length) owner.setAttribute('aria-describedby', ids.join(' '));
      else owner.removeAttribute('aria-describedby');
    }
    if (typeof tooltip.hidePopover === 'function' && tooltip.matches(':popover-open')) tooltip.hidePopover();
    tooltip.hidden = true;
    active = owner = null;
  }

  function position() {
    const rect = active.getBoundingClientRect();
    tooltip.style.left = '12px';
    tooltip.style.top = '12px';
    const box = tooltip.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.left, innerWidth - box.width - 12));
    let top = rect.bottom + 7;
    if (top + box.height > innerHeight - 12) top = rect.top - box.height - 7;
    top = Math.max(12, Math.min(top, innerHeight - box.height - 12));
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
  }

  function show(el) {
    clearTimeout(hideTimer);
    if (!clipped(el) || dismissed === el || !text(el)) return;
    if (active === el) return;
    hide();
    active = el;
    owner = focusOwner(el);
    tooltip.textContent = text(el);
    // Keep the fallback within a modal dialog; supported browsers use the top layer.
    (el.closest('dialog[open]') || document.body).append(tooltip);
    tooltip.hidden = false;
    if (typeof tooltip.showPopover === 'function') tooltip.showPopover();
    const ids = new Set((owner.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    ids.add(tooltip.id);
    owner.setAttribute('aria-describedby', [...ids].join(' '));
    position();
  }

  function candidate(target) {
    if (!(target instanceof Element) || tooltip.contains(target)) return null;
    const label = target.closest(selector);
    if (label && clipped(label)) return label;
    const control = target.closest(focusable);
    if (!control) return null;
    return [...control.querySelectorAll(selector)].find(clipped) || null;
  }

  function laterHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (tooltip.matches(':hover') || hovered === active ||
          (owner && owner.contains(document.activeElement))) return;
      hide();
    }, 160);
  }

  function refresh() {
    queued = false;
    for (const el of document.querySelectorAll(selector)) {
      el.classList.add('single-line-text');
      if (!observed.has(el)) {
        observed.add(el);
        resizeObserver?.observe(el);
      }
      // Avoid two overlapping browser and custom tooltips for the same label.
      const titled = el.closest('[title]');
      if (titled && (titled.title === text(el) || titled.title.startsWith(text(el) + ' · '))) {
        titled.removeAttribute('title');
      }
      if (clipped(el) && !el.closest(focusable)) {
        el.tabIndex = 0;
        addedFocus.add(el);
      } else if (!clipped(el) && addedFocus.has(el)) {
        el.removeAttribute('tabindex');
        addedFocus.delete(el);
      }
    }
    for (const el of observed) {
      if (!el.isConnected) {
        resizeObserver?.unobserve(el);
        observed.delete(el);
      }
    }
    if (active && (!clipped(active) || text(active) !== tooltip.textContent)) hide();
  }
  function scheduleRefresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(refresh);
  }
  const resizeObserver = typeof ResizeObserver === 'function'
    ? new ResizeObserver(scheduleRefresh) : null;
  const mutationObserver = new MutationObserver(records => {
    if (records.some(r => !tooltip.contains(r.target) &&
        [...r.addedNodes, ...r.removedNodes].some(n => n !== tooltip))) scheduleRefresh();
    else if (records.some(r => r.type !== 'childList' && !tooltip.contains(r.target))) scheduleRefresh();
  });
  mutationObserver.observe(document.body, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ['hidden', 'open']
  });

  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    if (tooltip.contains(event.target)) { clearTimeout(hideTimer); return; }
    const el = candidate(event.target);
    if (hovered === el) return;
    hovered = el;
    dismissed = null;
    clearTimeout(showTimer);
    if (el) showTimer = setTimeout(() => show(el), 260);
    else laterHide();
  });
  document.addEventListener('pointerout', event => {
    if (tooltip.contains(event.relatedTarget)) {
      hovered = null;
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      return;
    }
    if (hovered && !focusOwner(hovered).contains(event.relatedTarget)) {
      hovered = null;
      dismissed = null;
      clearTimeout(showTimer);
    }
    laterHide();
  });
  document.addEventListener('focusin', event => {
    dismissed = null;
    const el = candidate(event.target);
    if (el) show(el);
    else if (!tooltip.contains(event.target)) hide();
  });
  document.addEventListener('focusout', laterHide);
  tooltip.addEventListener('pointerleave', laterHide);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) { dismissed = active; hide(); }
  });
  document.addEventListener('pointerdown', event => {
    if (!tooltip.contains(event.target)) hide();
  });
  document.addEventListener('scroll', event => {
    if (!tooltip.contains(event.target)) hide();
  }, true);
  window.addEventListener('resize', () => { hide(); scheduleRefresh(); });
  window.addEventListener('blur', hide);
  document.fonts?.ready.then(scheduleRefresh);
  refresh();
})();
