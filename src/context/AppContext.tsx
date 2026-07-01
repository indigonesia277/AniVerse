import React, { createContext, useContext, useEffect, useState } from 'react';
import { Anime, AppState, Character, MarvelMedia, Universe, UserProfile } from '../types';
import { auth, db, signInWithGoogle, logout } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AppContextType extends AppState {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logoutUser: () => Promise<void>;
  setUniverse: (u: Universe) => void;
  addAnime: (anime: Anime) => void;
  removeAnime: (id: string) => void;
  updateAnimeTier: (id: string, tier: Anime['tier']) => void;
  reorderAnime: (activeId: string, overId: string) => void;
  addFavoriteCharacter: (animeId: string, char: Character) => void;
  removeFavoriteCharacter: (animeId: string, charId: string) => void;
  updateCharacterTier: (id: string, tier: Character['tier']) => void;
  reorderCharacter: (activeId: string, overId: string) => void;
  addMarvelMedia: (media: MarvelMedia) => void;
  removeMarvelMedia: (id: string) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  updateAnimeProgress: (id: string, progress: string) => void;
  updateAnimeStatus: (id: string, status: Anime['status']) => void;
  addAnimeSeason: (parentId: string, season: Anime) => void;
  removeAnimeSeason: (parentId: string, seasonId: string) => void;
}

const defaultState: AppState = {
  universe: 'hub',
  watchedAnime: [],
  marvelMedia: [],
  profile: {
    name: 'Explorer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Explorer',
    bio: 'Ultimate Collector',
    frame: 'none'
  },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('aniverse_state');
    return saved ? JSON.parse(saved) : defaultState;
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setState(prev => {
              const mergedProfile = data.profile || prev.profile;
              if (mergedProfile.name === 'Explorer' && currentUser.displayName) {
                mergedProfile.name = currentUser.displayName;
              }
              if (mergedProfile.avatar === 'https://api.dicebear.com/7.x/avataaars/svg?seed=Explorer' && currentUser.photoURL) {
                mergedProfile.avatar = currentUser.photoURL;
              }
              return {
                ...prev,
                ...data,
                watchedAnime: data.watchedAnime || [],
                marvelMedia: data.marvelMedia || [],
                profile: mergedProfile,
                universe: data.universe || prev.universe,
              };
            });
          } else {
            const newProfile = { ...state.profile };
            if (currentUser.displayName) newProfile.name = currentUser.displayName;
            if (currentUser.photoURL) newProfile.avatar = currentUser.photoURL;
            const newState = { ...state, profile: newProfile };
            setState(newState);
            await setDoc(docRef, newState);
          }
        } catch (error) {
          console.error("Error fetching user data", error);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('aniverse_state', JSON.stringify(state));
    if (user && !loading) {
      // Sync state to Firestore, omitting any functions
      const { universe, watchedAnime, marvelMedia, profile } = state;
      setDoc(doc(db, 'users', user.uid), { universe, watchedAnime, marvelMedia, profile }).catch(console.error);
    }
  }, [state, user, loading]);

  const login = async () => {
    try {
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
    }
  };

  const logoutUser = async () => {
    try {
      await logout();
      setUser(null);
    } catch (e) {
      console.error(e);
    }
  };

  const setUniverse = (universe: Universe) => setState((s) => ({ ...s, universe }));

  const addAnime = (anime: Anime) => setState((s) => {
    if (s.watchedAnime.find((a) => a.id === anime.id)) return s;
    return { ...s, watchedAnime: [...s.watchedAnime, anime] };
  });

  const removeAnime = (id: string) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.filter((a) => a.id !== id),
  }));

  const updateAnimeTier = (id: string, tier: Anime['tier']) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => (a.id === id ? { ...a, tier } : a)),
  }));

  const reorderAnime = (activeId: string, overId: string) => setState((s) => {
    const oldIndex = s.watchedAnime.findIndex(a => a.id === activeId);
    const newIndex = s.watchedAnime.findIndex(a => a.id === overId);
    if (oldIndex === -1 || newIndex === -1) return s;
    const newAnime = [...s.watchedAnime];
    const [moved] = newAnime.splice(oldIndex, 1);
    newAnime.splice(newIndex, 0, moved);
    return { ...s, watchedAnime: newAnime };
  });

  const addFavoriteCharacter = (animeId: string, char: Character) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => {
      if (a.id === animeId) {
        if ((a.favoriteCharacters || []).find((c) => c.id === char.id)) return a;
        return { ...a, favoriteCharacters: [...(a.favoriteCharacters || []), char] };
      }
      return a;
    }),
  }));

  const removeFavoriteCharacter = (animeId: string, charId: string) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => {
      if (a.id === animeId) {
        return { ...a, favoriteCharacters: (a.favoriteCharacters || []).filter(c => c.id !== charId) };
      }
      return a;
    }),
  }));

  const updateCharacterTier = (id: string, tier: Character['tier']) => setState((s) => {
    const allChars = s.watchedAnime.flatMap(a => a.favoriteCharacters || []);
    const maxOrder = Math.max(...allChars.filter(c => c.tier === tier).map(c => c.order || 0), -1);
    
    return {
      ...s,
      watchedAnime: s.watchedAnime.map((a) => ({
        ...a,
        favoriteCharacters: (a.favoriteCharacters || []).map((c) => 
          c.id === id ? { ...c, tier, order: maxOrder + 1 } : c
        ),
      })),
    };
  });

  const reorderCharacter = (activeId: string, overId: string) => setState((s) => {
    const allChars = s.watchedAnime.flatMap(a => a.favoriteCharacters || []);
    const activeChar = allChars.find(c => c.id === activeId);
    const overChar = allChars.find(c => c.id === overId);
    if (!activeChar || !overChar) return s;

    const tier = overChar.tier;
    let tierChars = allChars.filter(c => c.tier === tier);
    
    // Ensure activeChar is included if moving between tiers
    if (activeChar.tier !== tier) {
       tierChars.push(activeChar);
    }
    
    tierChars.sort((a, b) => (a.order || 0) - (b.order || 0));

    const oldIndex = tierChars.findIndex(c => c.id === activeId);
    const newIndex = tierChars.findIndex(c => c.id === overId);

    if (oldIndex !== -1 && newIndex !== -1) {
      const [moved] = tierChars.splice(oldIndex, 1);
      tierChars.splice(newIndex, 0, moved);
    }

    const orderMap = new Map<string, number>();
    tierChars.forEach((c, index) => {
      orderMap.set(c.id, index);
    });

    return {
      ...s,
      watchedAnime: s.watchedAnime.map(a => ({
        ...a,
        favoriteCharacters: (a.favoriteCharacters || []).map(c => {
          if (c.id === activeId && c.tier !== tier) {
             return { ...c, tier, order: orderMap.get(c.id)! };
          }
          if (orderMap.has(c.id)) {
            return { ...c, order: orderMap.get(c.id)! };
          }
          return c;
        })
      }))
    };
  });

  const addMarvelMedia = (media: MarvelMedia) => setState((s) => {
    if (s.marvelMedia.find((m) => m.id === media.id)) return s;
    return { ...s, marvelMedia: [...s.marvelMedia, media] };
  });

  const removeMarvelMedia = (id: string) => setState((s) => ({
    ...s,
    marvelMedia: s.marvelMedia.filter((m) => m.id !== id),
  }));

  const updateProfile = (profile: Partial<UserProfile>) => setState((s) => ({
    ...s,
    profile: { ...s.profile, ...profile },
  }));

  const updateAnimeProgress = (id: string, progress: string) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => (a.id === id ? { ...a, progress } : a)),
  }));

  const updateAnimeStatus = (id: string, status: Anime['status']) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => (a.id === id ? { ...a, status } : a)),
  }));

  const addAnimeSeason = (parentId: string, season: Anime) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => {
      if (a.id === parentId) {
        if ((a.seasons || []).find((se) => se.id === season.id)) return a;
        return { ...a, seasons: [...(a.seasons || []), season] };
      }
      return a;
    }),
  }));

  const removeAnimeSeason = (parentId: string, seasonId: string) => setState((s) => ({
    ...s,
    watchedAnime: s.watchedAnime.map((a) => {
      if (a.id === parentId) {
        return { ...a, seasons: (a.seasons || []).filter(se => se.id !== seasonId) };
      }
      return a;
    }),
  }));

  return (
    <AppContext.Provider
      value={{
        ...state,
        user,
        loading,
        login,
        logoutUser,
        setUniverse,
        addAnime,
        removeAnime,
        updateAnimeTier,
        reorderAnime,
        addFavoriteCharacter,
        removeFavoriteCharacter,
        updateCharacterTier,
        reorderCharacter,
        addMarvelMedia,
        removeMarvelMedia,
        updateProfile,
        updateAnimeProgress,
        updateAnimeStatus,
        addAnimeSeason,
        removeAnimeSeason,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
