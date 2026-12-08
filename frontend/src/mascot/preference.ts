import { useSyncExternalStore } from "react";
import { mascotStorageKey } from "../mascot.config";

const key = `${mascotStorageKey}-dismissed`;
const listeners = new Set<() => void>();

function readPreference() {
  try { return localStorage.getItem(key) !== "1"; }
  catch { return true; }
}

let enabled = readPreference();

function notify() {
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
  if (event.key !== key && event.key !== null) return;
  enabled = readPreference();
  notify();
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export function setMascotEnabled(value: boolean) {
  enabled = value;
  try {
    if (value) localStorage.removeItem(key);
    else localStorage.setItem(key, "1");
  } catch { /* The preference still applies to this session. */ }
  notify();
}

export function useMascotEnabled() {
  return useSyncExternalStore(subscribe, () => enabled, () => true);
}
