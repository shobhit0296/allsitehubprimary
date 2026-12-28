'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'ash_favorites';
const empty = new Set<string>();
const listeners = new Set<() => void>();
let current = empty;

let memoryOnly = false;

function publish(next: Set<string>) {
  current = next;

  listeners.forEach(listener => listener());
}

function refresh() {
  if (memoryOnly) return;
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    publish(new Set(Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : []));
  } catch {
    publish(new Set(current));
  }
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) refresh();
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    window.addEventListener('storage', onStorage);
    refresh();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('storage', onStorage);
  };
}

function save(next: Set<string>) {
  try {
    if (next.size) localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    else localStorage.removeItem(STORAGE_KEY);
    memoryOnly = false;
  } catch {
    memoryOnly = true;
  }
  publish(next);
}

function toggleBookmark(id: string) {
  const next = new Set(current);
  if (!next.delete(id)) next.add(id);
  save(next);
}

function clearAllBookmarks() {
  save(new Set());
}

const getSnapshot = () => current;
const serverSnapshot = () => empty;

export function useFavorites() {
  const bookmarks = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
  return { bookmarks, toggleBookmark, clearAllBookmarks, isLoaded: bookmarks !== empty };
}
