"use client";

import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;

const listenersByKey = new Map<string, Set<Listener>>();
const rawCache = new Map<string, { raw: string | null; parsed: unknown }>();
const clientDefaultCache = new Map<string, unknown>();

function subscribeKey(key: string, listener: Listener): () => void {
  let set = listenersByKey.get(key);
  if (!set) {
    set = new Set();
    listenersByKey.set(key, set);
  }
  set.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) {
      rawCache.delete(key);
      listener();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    set?.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function emitKey(key: string): void {
  const set = listenersByKey.get(key);
  if (!set) return;
  for (const listener of set) {
    listener();
  }
}

export function useLocalStorageState<T>(
  key: string,
  serverDefaultValue: T,
  merge?: (parsed: unknown, fallback: T) => T,
  createClientDefault?: () => T
): [T, (next: T | ((prev: T) => T)) => void] {
  const getFallbackClientValue = useCallback((): T => {
    if (!createClientDefault) return serverDefaultValue;
    if (!clientDefaultCache.has(key)) {
      clientDefaultCache.set(key, createClientDefault());
    }
    return clientDefaultCache.get(key) as T;
  }, [key, serverDefaultValue, createClientDefault]);

  const getSnapshot = useCallback((): T => {
    if (typeof window === "undefined") return serverDefaultValue;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return getFallbackClientValue();
    }

    const cached = rawCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed as T;
    }

    const fallback = getFallbackClientValue();
    let parsed: T = fallback;
    if (raw !== null) {
      try {
        const json = JSON.parse(raw) as unknown;
        parsed = merge ? merge(json, fallback) : (json as T);
      } catch {
        parsed = fallback;
      }
    }

    rawCache.set(key, { raw, parsed });
    return parsed;
  }, [key, serverDefaultValue, merge, getFallbackClientValue]);

  const getServerSnapshot = useCallback(
    (): T => serverDefaultValue,
    [serverDefaultValue]
  );

  const value = useSyncExternalStore(
    useCallback((cb) => subscribeKey(key, cb), [key]),
    getSnapshot,
    getServerSnapshot
  );

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      const serialized = JSON.stringify(next);
      rawCache.set(key, { raw: serialized, parsed: next });
      try {
        window.localStorage.setItem(key, serialized);
      } catch {
        // Ignore quota errors gracefully
      }
      emitKey(key);
    },
    [key, getSnapshot]
  );

  return [value, setValue];
}
