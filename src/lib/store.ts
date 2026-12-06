import { useSyncExternalStore } from 'react';
import type { AppData } from './types';
import { defaultData, uid } from './seed';

const STORAGE_KEY = 'qlgncb-data-v1';

let current: AppData = load();
const listeners = new Set<() => void>();

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.personnel)) {
        return { ...defaultData(), ...parsed, settings: { ...defaultData().settings, ...parsed.settings } };
      }
    }
  } catch {
    // dữ liệu hỏng -> dùng mặc định
  }
  const fresh = defaultData();
  persist(fresh);
  return fresh;
}

function persist(data: AppData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // bỏ qua lỗi lưu (private mode...)
  }
}

function set(next: AppData) {
  current = next;
  persist(next);
  listeners.forEach((l) => l());
}

export function getData(): AppData {
  return current;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, getData, getData);
}

// ---- Mutations ----

export function updateData(fn: (draft: AppData) => AppData) {
  set(fn(current));
}

export function replaceAll(data: AppData) {
  set(data);
}

export function resetToSeed() {
  set(defaultData());
}

export function newId(): string {
  return uid();
}
