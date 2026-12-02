import { useSyncExternalStore } from "react";

/**
 * Profile photos chosen on My Settings, per persona. Kept in memory only (a prototype: nothing is uploaded),
 * and shared so the sidebar profile updates as soon as a photo is picked.
 */
const photos: Record<string, string | undefined> = {};
const listeners = new Set<() => void>();

export function setProfilePhoto(persona: string, url?: string) {
  photos[persona] = url;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useProfilePhoto = (persona: string) => useSyncExternalStore(subscribe, () => photos[persona]);
