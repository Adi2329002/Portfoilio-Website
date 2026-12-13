import { useEffect, useState } from 'react';
import { PILLAR_BY_ID } from '../data/pillars';

const EVENT = 'projectfilterchange';

function readFilter() {
  const value = new URLSearchParams(window.location.search).get('filter');
  return value && PILLAR_BY_ID[value] ? value : 'all';
}

/**
 * Sets the projects filter from anywhere (e.g. the hero badges).
 * The filter lives in the address bar as ?filter=cloud so links can be shared,
 * and changes without reloading the page.
 */
export function setProjectFilter(filter) {
  const url = new URL(window.location.href);
  if (filter === 'all') url.searchParams.delete('filter');
  else url.searchParams.set('filter', filter);
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(EVENT));
}

export function useProjectFilter() {
  const [filter, setFilter] = useState(readFilter);

  useEffect(() => {
    const sync = () => setFilter(readFilter());
    window.addEventListener(EVENT, sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  return [filter, setProjectFilter];
}
