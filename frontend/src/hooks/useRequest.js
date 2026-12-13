import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Fetch data for a key. `loading` is derived (no setState inside the effect
 * body), so components re-render once per response.
 *  - data:     result for the current key (undefined while loading)
 *  - previous: last settled result (handy for keeping old content on screen)
 *  - reload(): refetch; reload({ silent: true }) keeps `data` while refetching
 */
export default function useRequest(key, fetcher, { enabled = true } = {}) {
  const [version, setVersion] = useState(0);
  const [silent, setSilent] = useState(false);
  const [state, setState] = useState({ key: null, data: undefined, error: null });
  const fetcherRef = useRef(fetcher);
  const fullKey = `${key}#${version}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    Promise.resolve()
      .then(() => fetcherRef.current())
      .then(
        (data) => {
          if (!active) return;
          setState({ key: fullKey, data, error: null });
          setSilent(false);
        },
        (error) => {
          if (!active) return;
          setState({ key: fullKey, data: undefined, error });
          setSilent(false);
        }
      );
    return () => {
      active = false;
    };
  }, [fullKey, enabled]);

  const settled = state.key === fullKey;
  const reload = useCallback((opts = {}) => {
    if (opts.silent) setSilent(true);
    setVersion((v) => v + 1);
  }, []);

  return {
    data: settled || silent ? state.data : undefined,
    previous: state.data,
    error: settled ? state.error : null,
    loading: enabled && !settled && !silent,
    refreshing: enabled && !settled,
    reload,
  };
}
