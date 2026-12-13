import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Input } from 'antd';
import {
  AppstoreOutlined,
  DownOutlined,
  LinkOutlined,
  ProfileOutlined,
} from '@ant-design/icons';
import { browser, type Tabs } from 'wxt/browser';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import {
  canCustomizePageUrl,
  deleteIconRule,
  getMatchingIconRule,
  getSiteIconState,
  saveIconRule,
  validateIconPattern,
  watchSiteIconState,
  type SiteIconScope,
  type SiteIconRule,
} from '~/entrypoints/common/siteIcons';
import {
  BUILTIN_ICONS,
  ICON_CATEGORIES,
  normalizeUploadedIcon,
} from '~/entrypoints/common/siteIconImages';
import Favicon from './Favicon';
import { StyledSiteIconEditor } from './SiteIconEditor.styled';

export interface SiteIconEditorProps {
  target: Tabs.Tab;
  onClose: () => void;
}

export default function SiteIconEditor({ target, onClose }: SiteIconEditorProps) {
  const { $fmt } = useIntlUtls();
  const [rules, setRules] = useState<SiteIconRule[]>([]);
  const [editingRule, setEditingRule] = useState<SiteIconRule | null>(null);
  const [scope, setScope] = useState<SiteIconScope>('site');
  const [pattern, setPattern] = useState('');
  const [icon, setIcon] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const gridRef = useRef<HTMLDivElement>(null);
  const terms = query
    .trim()
    .toLowerCase()
    .split(/[\s_-]+/);
  const filtered = BUILTIN_ICONS.filter(
    item =>
      (category === 'all' ||
        category === item.category ||
        (category === 'common' && item.common)) &&
      terms.every(term => item.search.includes(term)),
  );
  const uploadRef = useRef<HTMLInputElement>(null);
  const expectedUrl = target.url || '';
  const supported = canCustomizePageUrl(expectedUrl) && target.id !== undefined;
  const matchingRule = getMatchingIconRule(rules, expectedUrl);
  const currentPattern =
    scope === 'custom'
      ? pattern
      : editingRule?.scope === scope
        ? editingRule.pattern
        : scope === 'page'
          ? expectedUrl
          : supported
            ? new URL(expectedUrl).origin
            : '';
  const validPattern = validateIconPattern(scope, currentPattern);
  const matches =
    validPattern &&
    !!getMatchingIconRule(
      [{ id: 'preview', scope, pattern: currentPattern, iconDataUrl: icon }],
      expectedUrl,
    );

  const resetCatalog = () => {
    const grid = gridRef.current;
    const body = grid?.closest('.icon-editor-body');
    const section = grid?.parentElement;
    if (body && section) {
      const offset =
        section.getBoundingClientRect().top - body.getBoundingClientRect().top;
      if (offset < 0) body.scrollTop += offset;
    }
  };

  const revealIcon = (index: number) => {
    requestAnimationFrame(() => {
      const item = gridRef.current?.children[index];
      if (item) item.scrollIntoView({ block: 'nearest' });
      else resetCatalog();
    });
  };

  const showSavedIcon = (value: string) => {
    const index = BUILTIN_ICONS.findIndex(item => item.value === value);
    setQuery('');
    setCategory('all');
    revealIcon(index);
    setIcon(value);
  };

  const errorMessage = (reason: unknown) => {
    const code = reason instanceof Error ? reason.message : '';
    const keys = {
      'unsupported-image': 'siteIcons.unsupportedImage',
      'image-too-large': 'siteIcons.imageTooLarge',
      'decode-failed': 'siteIcons.decodeFailed',
      'target-changed': 'siteIcons.targetChanged',
      'page-unavailable': 'siteIcons.pageUnavailable',
      'storage-failed': 'siteIcons.storageFailed',
      'unsupported-page': 'siteIcons.unsupported',
      'invalid-pattern': 'siteIcons.invalidPattern',
      'invalid-image': 'siteIcons.invalidImage',
      'icon-blocked': 'siteIcons.iconBlocked',
    } as const;
    return $fmt(keys[code as keyof typeof keys] || 'siteIcons.failed');
  };

  useEffect(() => {
    let mounted = true;
    getSiteIconState()
      .then(state => {
        if (!mounted) return;
        setRules(state.rules);
        const rule = getMatchingIconRule(state.rules, expectedUrl);
        if (rule) {
          setEditingRule(rule);
          setScope(rule.scope);
          setIcon(rule.iconDataUrl);
          setPattern(
            rule.scope === 'custom' ? rule.pattern : `${new URL(expectedUrl).origin}/*`,
          );
        } else if (supported) {
          setPattern(`${new URL(expectedUrl).origin}/*`);
        }
      })
      .catch(reason => {
        if (mounted) setError(errorMessage(reason));
      });
    if (supported) {
      browser.tabs
        .get(target.id!)
        .then(tab => {
          if (mounted && tab.url !== expectedUrl)
            setError($fmt('siteIcons.targetChanged'));
          else if (mounted) setReady(true);
        })
        .catch(() => {
          if (mounted) setError($fmt('siteIcons.targetChanged'));
        });
    }
    const unwatch = watchSiteIconState(state => {
      if (mounted) setRules(state.rules);
    });
    return () => {
      mounted = false;
      unwatch();
    };
  }, [target.id, expectedUrl]);

  const persist = async (removeRule?: SiteIconRule) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const state = removeRule
        ? await deleteIconRule({ id: removeRule.id, tabId: target.id!, expectedUrl })
        : await saveIconRule({
            tabId: target.id!,
            expectedUrl,
            scope,
            pattern: currentPattern,
            iconDataUrl: icon,
            ...(editingRule?.scope === scope ? { editingRuleId: editingRule.id } : {}),
          });
      setRules(state.rules);
      const next = getMatchingIconRule(state.rules, expectedUrl);
      if (removeRule) {
        if (editingRule?.id === removeRule.id) {
          setEditingRule(null);
          showSavedIcon(next?.iconDataUrl || '');
        }
      } else {
        setEditingRule(
          state.rules.find(
            rule => rule.scope === scope && rule.pattern === currentPattern,
          ) || null,
        );
      }
      setNotice(
        $fmt(
          removeRule
            ? removeRule.id !== matchingRule?.id
              ? 'siteIcons.deleted'
              : next
                ? 'siteIcons.inherited'
                : 'siteIcons.noRule'
            : 'siteIcons.saved',
        ),
      );
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <StyledSiteIconEditor
      className="site-icon-editor"
      aria-label={$fmt('siteIcons.change')}
    >
      <header className="popup-header">
        <button
          type="button"
          className="popup-icon-button"
          aria-label={$fmt('siteIcons.back')}
          onClick={onClose}
          disabled={busy}
        >
          <svg className="icon" aria-hidden="true">
            <use href="/opendesign/icons.svg#i-back" />
          </svg>
        </button>
        <h2>{$fmt('siteIcons.change')}</h2>
        <div className="popup-header-actions">
          <button
            type="button"
            className="popup-icon-button"
            aria-label={$fmt('common.close')}
            onClick={() => window.close()}
            disabled={busy}
          >
            <svg className="icon" aria-hidden="true">
              <use href="/opendesign/icons.svg#i-close" />
            </svg>
          </button>
        </div>
      </header>
      <div className="icon-editor-body">
        <div className="icon-target">
          <div className="target-icon">
            {icon ? (
              <img src={icon} alt="" />
            ) : (
              <Favicon pageUrl={expectedUrl} favIconUrl={target.favIconUrl} size={28} />
            )}
          </div>
          <div className="target-text">
            <strong title={target.title}>{target.title || expectedUrl}</strong>
            <small title={expectedUrl}>
              {supported && scope !== 'custom' ? currentPattern : expectedUrl}
            </small>
          </div>
        </div>
        {!supported ? (
          <Alert type="info" message={$fmt('siteIcons.unsupported')} />
        ) : (
          <>
            <section className="icon-editor-section">
              <div
                className="icon-scopes"
                role="group"
                aria-label={$fmt('siteIcons.scope')}
              >
                {(['site', 'page', 'custom'] as const).map(value => (
                  <button
                    key={value}
                    type="button"
                    className="icon-scope"
                    aria-pressed={scope === value}
                    onClick={() => setScope(value)}
                    disabled={busy}
                  >
                    {$fmt(`siteIcons.${value}`)}
                  </button>
                ))}
              </div>
              {scope === 'custom' && (
                <div className="scope-pattern">
                  <LinkOutlined className="editor-leading" aria-hidden="true" />
                  <Input
                    className="icon-custom-pattern"
                    aria-label={$fmt('siteIcons.pattern')}
                    value={pattern}
                    onChange={event => setPattern(event.target.value)}
                    disabled={busy}
                  />
                  <div className="hint">{$fmt('siteIcons.example')}</div>
                  <div className="match-state" data-matched={matches}>
                    {$fmt(
                      !validPattern
                        ? 'siteIcons.invalidPattern'
                        : matches
                          ? 'siteIcons.matches'
                          : 'siteIcons.notMatches',
                    )}
                  </div>
                </div>
              )}
            </section>
            <details className="saved-rules">
              <summary>
                <ProfileOutlined className="editor-leading" aria-hidden="true" />
                {$fmt({ id: 'siteIcons.manageRules', values: { count: rules.length } })}
                <DownOutlined className="rules-chevron" aria-hidden="true" />
              </summary>
              {matchingRule && (
                <p className="hint">
                  {$fmt(`siteIcons.${matchingRule.scope}`)} · {matchingRule.pattern}
                </p>
              )}
              <div className="hint editing-state">
                {$fmt(
                  editingRule?.scope === scope
                    ? 'siteIcons.editing'
                    : 'siteIcons.newRule',
                )}
              </div>
              {rules.map(rule => (
                <div className="saved-rule" key={rule.id}>
                  <img src={rule.iconDataUrl} alt="" />
                  <div className="saved-rule-text">
                    <strong>{$fmt(`siteIcons.${rule.scope}`)}</strong>
                    <span>{rule.pattern}</span>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    disabled={busy}
                    aria-label={$fmt({
                      id: 'siteIcons.editRule',
                      values: { pattern: rule.pattern },
                    })}
                    onClick={() => {
                      setEditingRule(rule);
                      setScope(rule.scope);
                      setPattern(rule.pattern);
                      showSavedIcon(rule.iconDataUrl);
                      setNotice('');
                      setError('');
                    }}
                  >
                    {$fmt('common.edit')}
                  </Button>
                  <Button
                    type="text"
                    danger
                    size="small"
                    disabled={!ready || busy}
                    aria-label={$fmt({
                      id: 'siteIcons.deleteRule',
                      values: { pattern: rule.pattern },
                    })}
                    onClick={() => persist(rule)}
                  >
                    {$fmt('common.remove')}
                  </Button>
                </div>
              ))}
              <p className="hint">
                {$fmt('siteIcons.priority')}
                <br />
                {$fmt('siteIcons.localOnly')}
              </p>
            </details>
            <section className="icon-editor-section">
              <div className="catalog-title">
                <h3>
                  <AppstoreOutlined className="editor-leading" aria-hidden="true" />
                  {$fmt('siteIcons.choose')}{' '}
                  <small aria-live="polite">{filtered.length}</small>
                </h3>
                <input
                  ref={uploadRef}
                  hidden
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon,.ico"
                  onChange={async event => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (!file) return;
                    setError('');
                    try {
                      setIcon(await normalizeUploadedIcon(file));
                      setNotice('');
                    } catch (reason) {
                      setError(errorMessage(reason));
                    }
                  }}
                />
              </div>
              <div className="catalog-filters">
                <Input
                  allowClear
                  disabled={busy}
                  value={query}
                  placeholder={$fmt('siteIcons.search')}
                  aria-label={$fmt('siteIcons.search')}
                  onChange={event => {
                    setQuery(event.target.value);
                    resetCatalog();
                  }}
                />
                <select
                  aria-label={$fmt('siteIcons.category')}
                  disabled={busy}
                  value={category}
                  onChange={event => {
                    setCategory(event.target.value);
                    resetCatalog();
                  }}
                >
                  {ICON_CATEGORIES.map(key => (
                    <option key={key} value={key}>
                      {$fmt(`siteIcons.${key}`)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="catalog-action"
                  aria-label={$fmt('siteIcons.upload')}
                  title={[$fmt('siteIcons.upload'), $fmt('siteIcons.uploadHint')].join(
                    '\n',
                  )}
                  onClick={() => uploadRef.current?.click()}
                  disabled={busy}
                >
                  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 16V3m-4 4 4-4 4 4M4 15v6h16v-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="catalog-action"
                  aria-label={$fmt('siteIcons.random')}
                  title={$fmt('siteIcons.random')}
                  onClick={() => {
                    const index = Math.floor(Math.random() * filtered.length);
                    revealIcon(index);
                    setIcon(filtered[index].value);
                    setNotice('');
                  }}
                  disabled={busy || !filtered.length}
                >
                  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 6h2c6 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2c2 0 3.5-1.5 5-3.5m4-5C15.5 7.5 17 6 19 6h2m-4-4 4 4-4 4" />
                  </svg>
                </button>
              </div>
              <div className="builtin-icon-grid" ref={gridRef}>
                {!filtered.length && (
                  <span className="catalog-empty" role="status">
                    {$fmt('siteIcons.empty')}
                  </span>
                )}
                {filtered.map(({ name, value }) => (
                  <button
                    key={name}
                    type="button"
                    disabled={busy}
                    className="builtin-icon"
                    title={name}
                    aria-label={name}
                    aria-pressed={icon === value}
                    onClick={() => {
                      setIcon(value);
                      setNotice('');
                    }}
                  >
                    <img loading="lazy" src={value} alt="" />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
      {error && <Alert type="error" message={error} />}
      {notice && <Alert type="success" message={notice} />}
      <div className="icon-editor-footer">
        {supported && (
          <div className="icon-selection">
            {icon && <img src={icon} alt="" />}
            <span>
              {$fmt(
                icon
                  ? 'siteIcons.selectedIcon'
                  : matchingRule
                    ? 'siteIcons.currentRule'
                    : 'siteIcons.noRule',
              )}
            </span>
            <button
              type="button"
              className="text-button"
              aria-label={$fmt('siteIcons.restore')}
              disabled={(!matchingRule && !icon) || !ready || busy}
              onClick={() => {
                if (matchingRule) persist(matchingRule);
                else setIcon('');
              }}
            >
              {$fmt('siteIcons.restoreDefault')}
            </button>
          </div>
        )}
        <Button
          className="button secondary"
          autoInsertSpace={false}
          onClick={onClose}
          disabled={busy}
        >
          {$fmt('siteIcons.cancel')}
        </Button>
        <Button
          className="button primary"
          autoInsertSpace={false}
          type="primary"
          loading={busy}
          aria-label={$fmt('siteIcons.save')}
          disabled={!supported || !ready || !validPattern || !icon}
          onClick={() => persist()}
        >
          {$fmt('siteIcons.save')}
        </Button>
      </div>
    </StyledSiteIconEditor>
  );
}
