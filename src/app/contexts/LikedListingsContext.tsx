import { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "listyo_liked_listings";

interface LikedListingsContextValue {
  likedIds: Set<string>;
  isLiked: (id: string) => boolean;
  toggleLike: (id: string) => void;
}

const LikedListingsContext = createContext<LikedListingsContextValue | null>(null);

function loadFromStorage(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set<string>(parsed);
    }
  } catch {
    // ignore malformed data
  }
  return new Set<string>();
}

function saveToStorage(ids: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore storage errors (e.g. private browsing quota)
  }
}

export function LikedListingsProvider({ children }: { children: React.ReactNode }) {
  const [likedIds, setLikedIds] = useState<Set<string>>(loadFromStorage);

  // Persist to localStorage whenever the set changes
  useEffect(() => {
    saveToStorage(likedIds);
  }, [likedIds]);

  const isLiked = useCallback((id: string) => likedIds.has(id), [likedIds]);

  const toggleLike = useCallback((id: string) => {
    setLikedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  return (
    <LikedListingsContext.Provider value={{ likedIds, isLiked, toggleLike }}>
      {children}
    </LikedListingsContext.Provider>
  );
}

export function useLikedListings(): LikedListingsContextValue {
  const ctx = useContext(LikedListingsContext);
  if (!ctx) {
    throw new Error("useLikedListings must be used inside <LikedListingsProvider>");
  }
  return ctx;
}
