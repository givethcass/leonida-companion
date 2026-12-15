// What the player did in Comunidad during this visit: likes, follows and the photo sent to the contest.
// Shared by the feed and the photo viewer so both show the same thing. Nothing is saved.
import { useSyncExternalStore } from 'react';

interface Social { liked: ReadonlySet<string>; follow: Readonly<Record<string, boolean>>; entry: string | null }

let state: Social = { liked: new Set(), follow: {}, entry: null };
const listeners = new Set<() => void>();
const set = (next: Partial<Social>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useSocial() {
  const s = useSyncExternalStore(subscribe, () => state, () => state);
  return {
    ...s,
    isLiked: (id: string) => s.liked.has(id),
    toggleLike: (id: string) => {
      const liked = new Set(s.liked);
      if (liked.has(id)) liked.delete(id);
      else liked.add(id);
      set({ liked });
    },
    /** `seed` is whether the data already says the player follows this author. */
    follows: (author: string, seed: boolean) => s.follow[author] ?? seed,
    toggleFollow: (author: string, seed: boolean) => set({ follow: { ...s.follow, [author]: !(s.follow[author] ?? seed) } }),
    enter: (id: string | null) => set({ entry: id }),
  };
}
