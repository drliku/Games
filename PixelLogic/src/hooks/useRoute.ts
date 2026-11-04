import { useEffect, useState } from 'react';
import type { Difficulty } from '../types/puzzle';

export type Route =
  | { page: 'home' }
  | { page: 'how' }
  | { page: 'select'; difficulty: Difficulty }
  | { page: 'play'; id: string };

const DIFFS = ['beginner', 'easy', 'medium', 'hard'];

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'how') return { page: 'how' };
  if (parts[0] === 'select' && DIFFS.includes(parts[1])) return { page: 'select', difficulty: parts[1] as Difficulty };
  if (parts[0] === 'play' && parts[1]) return { page: 'play', id: decodeURIComponent(parts[1]) };
  return { page: 'home' };
}

export const hrefFor = (r: Route): string =>
  r.page === 'home' ? '#/' : r.page === 'how' ? '#/how' : r.page === 'select' ? `#/select/${r.difficulty}` : `#/play/${encodeURIComponent(r.id)}`;

export const navigate = (r: Route) => {
  window.location.hash = hrefFor(r);
};

/** Hash-based routing so refreshing keeps the player on the same screen. */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
