"use client";
import { useCallback, useSyncExternalStore } from "react";

/** State kept in this browser. Every component using the same key stays in step, across tabs too. */
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
if (typeof window !== "undefined") window.addEventListener("storage", () => listeners.forEach((l) => l()));

function read<T>(key: string, initial: T): T {
  let raw: string | null = null;
  try { raw = localStorage.getItem(key); } catch { /* storage may be blocked */ }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: unknown = initial;
  try { if (raw !== null) value = JSON.parse(raw); } catch { /* damaged value: start again */ }
  cache.set(key, { raw, value });
  return value as T;
}

/** `initial` must be a constant defined outside the component. */
export function useStored<T>(key: string, initial: T): [T, (next: (current: T) => T) => void] {
  const value = useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => read(key, initial),
    () => initial,
  );
  const update = useCallback((next: (current: T) => T) => {
    try { localStorage.setItem(key, JSON.stringify(next(read(key, initial)))); } catch { /* storage may be blocked */ }
    listeners.forEach((l) => l());
  }, [key, initial]);
  return [value, update];
}

export const NO_SLUGS: string[] = [];
export const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [item, ...list]);
export const pushRecent = (list: string[], item: string, max: number) => [item, ...list.filter((x) => x !== item)].slice(0, max);
