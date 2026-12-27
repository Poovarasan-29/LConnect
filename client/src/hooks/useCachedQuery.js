import { useCallback, useEffect, useRef, useState } from 'react';
import { getCached, setCached } from '../services/queryCache.js';

/**
 * Shows the previously loaded data immediately and refreshes it quietly in the background,
 * so moving between tabs never flashes a full-page loading state.
 */
export default function useCachedQuery(key, fetcher, { enabled = true } = {}) {
  const cached = enabled ? getCached(key) : null;
  const [data, setData] = useState(cached);
  const [loading, setLoading] = useState(enabled && !cached);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(
    async (showSpinner) => {
      if (!enabled) return;
      if (showSpinner) setLoading(true);
      else setRefreshing(true);
      try {
        const result = await fetcherRef.current();
        setData(result);
        setCached(key, result);
        setError('');
      } catch (err) {
        setError(err.friendlyMessage || 'Could not load this page.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [key, enabled]
  );

  useEffect(() => {
    if (!enabled) return;
    const existing = getCached(key);
    if (existing) {
      setData(existing);
      setLoading(false);
      run(false);
    } else {
      setData(null);
      run(true);
    }
  }, [key, enabled, run]);

  const update = useCallback(
    (updater) => {
      setData((current) => {
        const next = typeof updater === 'function' ? updater(current) : updater;
        setCached(key, next);
        return next;
      });
    },
    [key]
  );

  return { data, loading, refreshing, error, refresh: () => run(false), setData: update };
}
