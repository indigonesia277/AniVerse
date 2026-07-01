export type Universe = 'hub' | 'anime' | 'marvel';

export type Tier = 'S' | 'A' | 'B' | 'C' | 'D' | 'UNRANKED';
export type CharTier = 'GOAT' | 'LEGEND' | 'ELITE' | 'GREAT' | 'GOOD' | 'UNRANKED';

export interface Anime {
  id: string;
  title: string;
  poster: string;
  banner?: string;
  tier: Tier;
  favoriteCharacters: Character[];
  progress?: string;
  status?: 'Completed' | 'Watching' | 'Dropped' | 'Complete' | 'On going' | 'Stopped';
  seasons?: Anime[];
}

export interface Character {
  id: string;
  animeId: string;
  name: string;
  image: string;
  tier: CharTier;
  order?: number;
}

export interface MarvelMedia {
  id: string;
  title: string;
  poster: string;
  type: 'movie' | 'series';
}

export interface UserProfile {
  name: string;
  avatar: string;
  bio: string;
  frame: string;
}

export interface AppState {
  universe: Universe;
  watchedAnime: Anime[];
  marvelMedia: MarvelMedia[];
  profile: UserProfile;
}
