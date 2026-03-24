import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface FavoritesContextType {
  favorites: number[];
  addFavorite: (channelId: number) => void;
  removeFavorite: (channelId: number) => void;
  isFavorite: (channelId: number) => boolean;
  toggleFavorite: (channelId: number) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const STORAGE_KEY = 'auratv_favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch {
        setFavorites([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const addFavorite = (channelId: number) => {
    setFavorites((prev) => {
      if (prev.includes(channelId)) return prev;
      return [...prev, channelId];
    });
  };

  const removeFavorite = (channelId: number) => {
    setFavorites((prev) => prev.filter((id) => id !== channelId));
  };

  const isFavorite = (channelId: number) => favorites.includes(channelId);

  const toggleFavorite = (channelId: number) => {
    if (isFavorite(channelId)) {
      removeFavorite(channelId);
    } else {
      addFavorite(channelId);
    }
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
