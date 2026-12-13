"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_EVENT = "desk-local-storage";

function subscribeStorage(cb: () => void) {
  window.addEventListener(STORAGE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(STORAGE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function writeLocalValue(key: string, raw: string | null) {
  try {
    if (raw === null) localStorage.removeItem(key);
    else localStorage.setItem(key, raw);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {}
}

export function useLocalString(key: string, fallback: string): string {
  const getSnapshot = useCallback(() => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  }, [key, fallback]);

  return useSyncExternalStore(subscribeStorage, getSnapshot, () => fallback);
}

export function useLocalJson<T>(
  key: string,
  fallback: T,
  validate?: (parsed: unknown) => parsed is T,
): T {
  const fallbackJson = JSON.stringify(fallback);
  const raw = useLocalString(key, fallbackJson);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!validate || validate(parsed)) return parsed as T;
  } catch {}
  return fallback;
}
