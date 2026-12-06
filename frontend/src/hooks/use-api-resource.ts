import { useEffect, useRef, useState } from 'react';

export type Resource<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' };

// Loads from the API when the key changes and again on reload. A reload keeps showing the data
// it already has; an answer that arrives after a newer request started is ignored.
export function useApiResource<T>(
  load: () => Promise<T>,
  key: string,
): { resource: Resource<T>; reload: () => void } {
  const [resource, setResource] = useState<Resource<T>>({ status: 'loading' });
  const [version, setVersion] = useState(0);
  const loadedKey = useRef<string | null>(null);

  useEffect(() => {
    let current = true;
    if (loadedKey.current !== key) {
      setResource({ status: 'loading' });
    }
    load().then(
      (data) => {
        if (!current) return;
        loadedKey.current = key;
        setResource({ status: 'ready', data });
      },
      () => {
        if (current) setResource({ status: 'error' });
      },
    );
    return () => {
      current = false;
    };
    // load is a new function on every render; the key and the reload say when to fetch again
  }, [key, version]);

  return { resource, reload: () => setVersion((value) => value + 1) };
}
