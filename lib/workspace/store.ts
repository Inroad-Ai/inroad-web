"use client";

import { useCallback, useSyncExternalStore } from "react";

import { decodeJwt } from "jose";

import { getAccessToken } from "@/lib/auth-native/browser";

const PREFIX = "inroad:ws:v1";
const listeners = new Set<() => void>();
const cache = new Map<string, unknown>();

/** The signed-in user's id, or "anon" before sign-in or on the server. */
export function currentUserId(): string {
  if (typeof window === "undefined") return "anon";
  const token = getAccessToken();
  if (!token) return "anon";
  try {
    return decodeJwt(token).sub ?? "anon";
  } catch {
    return "anon";
  }
}

function fullKey(scope: string, key: string): string {
  return `${PREFIX}:${scope}:${key}`;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function read<T>(scope: string, key: string, fallback: T): T {
  const k = fullKey(scope, key);
  if (cache.has(k)) return cache.get(k) as T;
  let value: T = fallback;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(k);
      if (raw !== null) value = JSON.parse(raw) as T;
    } catch {
      // Unreadable or blocked storage: use the default for this tab.
    }
  }
  cache.set(k, value);
  return value;
}

function write<T>(scope: string, key: string, value: T) {
  const k = fullKey(scope, key);
  cache.set(k, value);
  try {
    window.localStorage.setItem(k, JSON.stringify(value));
  } catch {
    // Quota or blocked storage: the in-memory copy still works.
  }
  emit();
}

/** Read or write a value for the signed-in user from outside React. */
export function readUser<T>(key: string, fallback: T): T {
  return read(currentUserId(), key, fallback);
}
export function writeUser<T>(key: string, value: T) {
  write(currentUserId(), key, value);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type Updater<T> = T | ((previous: T) => T);

function useScoped<T>(scopeOf: () => string, key: string, initial: T) {
  const get = useCallback(() => read(scopeOf(), key, initial), [scopeOf, key, initial]);
  const value = useSyncExternalStore(subscribe, get, () => initial);
  const set = useCallback(
    (next: Updater<T>) => {
      const scope = scopeOf();
      const previous = read(scope, key, initial);
      write(scope, key, typeof next === "function" ? (next as (p: T) => T)(previous) : next);
    },
    [scopeOf, key, initial],
  );
  return [value, set] as const;
}

const userScope = () => currentUserId();

/**
 * Per-user state kept in localStorage. Pass a module-level constant as
 * `initial` so its identity is stable. Same key, same default everywhere.
 */
export function useUserState<T>(key: string, initial: T) {
  return useScoped(userScope, key, initial);
}
