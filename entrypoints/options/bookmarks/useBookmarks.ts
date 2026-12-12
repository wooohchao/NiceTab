import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getBookmarkModel,
  subscribeBookmarks,
  type BookmarkModel,
} from './bookmarkUtils';

export default function useBookmarks() {
  const [model, setModel] = useState<BookmarkModel | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);
  const mounted = useRef(true);
  const reload = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const granted = await browser.permissions.contains({ permissions: ['bookmarks'] });
      const next = granted ? await getBookmarkModel() : null;
      if (!mounted.current || id !== requestId.current) return;
      setAuthorized(granted);
      setModel(next);
      setError('');
    } catch (e) {
      if (!mounted.current || id !== requestId.current) return;
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (mounted.current && id === requestId.current) setLoading(false);
    }
  }, []);

  // Call directly from the button; no asynchronous work precedes request().
  const enable = async () => {
    const result = browser.permissions.request({ permissions: ['bookmarks'] });
    setLoading(true);
    try {
      const granted = await result;
      if (mounted.current) {
        setAuthorized(granted);
        if (!granted) setError('bookmarks.permissionDenied');
        else await reload();
      }
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    mounted.current = true;
    reload();
    const permissionChanged = () => {
      reload();
    };
    browser.permissions.onAdded.addListener(permissionChanged);
    browser.permissions.onRemoved.addListener(permissionChanged);
    return () => {
      mounted.current = false;
      requestId.current++;
      browser.permissions.onAdded.removeListener(permissionChanged);
      browser.permissions.onRemoved.removeListener(permissionChanged);
    };
  }, [reload]);

  useEffect(() => {
    if (authorized)
      return subscribeBookmarks(() => {
        reload();
      });
  }, [authorized, reload]);

  return { model, authorized, loading, error, reload, enable };
}
