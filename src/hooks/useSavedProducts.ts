import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'tlb_saved_favorites_v1';
const SYNC_EVENT = 'tlb-saved-favorites-sync';

function readSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useSavedProducts() {
  const [savedIds, setSavedIds] = useState<string[]>(readSavedIds);

  useEffect(() => {
    const onSync = () => setSavedIds(readSavedIds());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        onSync();
      }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(SYNC_EVENT, onSync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SYNC_EVENT, onSync);
    };
  }, []);

  const toggleSaved = useCallback((productId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues cleanly
      }
      window.dispatchEvent(new Event(SYNC_EVENT));
      return next;
    });
  }, []);

  const clearSaved = useCallback(() => {
    setSavedIds([]);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch {
      // Ignore storage quota issues cleanly
    }
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  const isSaved = useCallback(
    (productId: string) => savedIds.includes(productId),
    [savedIds],
  );

  return { savedIds, toggleSaved, clearSaved, isSaved };
}
