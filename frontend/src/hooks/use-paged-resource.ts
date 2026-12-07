import { useState } from 'react';
import { PAGE_SIZE } from '../api/api.constants';
import type { Page } from '../api/api.types';
import { useApiResource } from './use-api-resource';

// A list loaded one page at a time. After a removal empties the page it was on, the list goes
// back one page instead of showing an empty one.
export function usePagedResource<T>(load: (offset: number) => Promise<Page<T>>, key = '') {
  const [offset, setOffset] = useState(0);
  const { resource, reload } = useApiResource(() => load(offset), `${key}|${offset}`);

  function reloadAfterRemoval() {
    if (resource.status === 'ready' && resource.data.items.length === 1 && offset > 0) {
      setOffset(offset - PAGE_SIZE);
    } else {
      reload();
    }
  }

  return { resource, reload, reloadAfterRemoval, offset, setOffset };
}
