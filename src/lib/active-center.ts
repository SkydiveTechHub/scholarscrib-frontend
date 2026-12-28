/**
 * Which center the tutor console is operating on when the account staffs
 * more than one. Survives navigation via localStorage (same browser profile).
 */

export const ACTIVE_CENTER_STORAGE_KEY = "sc.active_center_id";

export function readStoredActiveCenterId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(ACTIVE_CENTER_STORAGE_KEY);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

const CHANGE_EVENT = "sc:active-center-changed";

/** For useSyncExternalStore: fires on writes here and in other tabs. */
export function subscribeStoredActiveCenterId(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === ACTIVE_CENTER_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function writeStoredActiveCenterId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_CENTER_STORAGE_KEY, id);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Private mode / quota — panels still work with in-memory selection.
  }
}

export function pickActiveCenter<T extends { id: string }>(
  centers: T[],
  preferredId?: string | null,
): T | null {
  if (!centers.length) return null;
  if (preferredId) {
    const match = centers.find((c) => c.id === preferredId);
    if (match) return match;
  }
  const stored = readStoredActiveCenterId();
  if (stored) {
    const match = centers.find((c) => c.id === stored);
    if (match) return match;
  }
  return centers[0] ?? null;
}
