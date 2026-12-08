import { useCallback, useEffect, useRef, useState } from 'react';

import { formatAuthError } from '@/constants/strings';

type Subscribe<T> = (onData: (data: T) => void, onError: (e: Error) => void) => () => void;

export type SubscriptionState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
  retry: () => void;
};

/**
 * Subscribes to a realtime source and exposes loading / error / retry.
 * `key` identifies the subscription: when it changes the source is re-subscribed,
 * and when it is null nothing is subscribed (e.g. no signed-in user yet).
 */
export function useSubscription<T>(key: string | null, subscribe: Subscribe<T>): SubscriptionState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const subscribeRef = useRef(subscribe);
  useEffect(() => {
    subscribeRef.current = subscribe;
  });

  useEffect(() => {
    if (key === null) return;
    setError(null);
    const unsub = subscribeRef.current(
      (next) => {
        setData(next);
        setError(null);
      },
      (e) => setError(formatAuthError(e))
    );
    return unsub;
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { data, error, loading: data === null && error === null, retry };
}
