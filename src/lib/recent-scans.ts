"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "vibeshield.recent-scan-ids";
const EVENT = "vibeshield-scan-history";
const ID = /^[A-Za-z0-9_-]{32}$/;

export function reportIdFrom(value: string): string | null {
  const direct = value.trim();
  if (ID.test(direct)) return direct;
  try {
    const url = new URL(direct, window.location.origin);
    const path = /^\/report\/([A-Za-z0-9_-]{32})\/?$/.exec(url.pathname);
    return url.origin === window.location.origin && path ? path[1] : null;
  } catch {
    return null;
  }
}

function read() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function ids(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string" && ID.test(item)).slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function rememberScan(id: string) {
  if (!ID.test(id)) return;
  try {
    const previous = ids(read()).filter((item) => item !== id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([id, ...previous].slice(0, 8)));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // The scan still works if storage is disabled.
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useRecentScanIds() {
  return ids(useSyncExternalStore(subscribe, read, () => "[]"));
}
