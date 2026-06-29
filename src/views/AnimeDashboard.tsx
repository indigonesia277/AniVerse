import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Trash2, X, ChevronLeft } from 'lucide-react';
import { Anime } from '../types';

export function AnimeDashboard() {
  const { watchedAnime, addAnime, removeAnime } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null);
  const [deleteModeId, setDeleteModeId] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  useEffect(() => {
    const handleClickOutside = () => {
      if (deleteModeId) setDeleteModeId(null);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [deleteModeId]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    
    if (debounceRef.current) clearTimeout(debounceRef.current);
    
    if (q.length < 3) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const fetchAnime = async (query: string, retries = 2): Promise<any> => {
          try {
            const graphqlQuery = `
              query ($search: String) {
                Page(page: 1, perPage: 8) {
                  media(search: $search, type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
                    id
                    idMal
                    title {
                      romaji
                      english
                    }
                    coverImage {
                      large
                    }
                    bannerImage
                    seasonYear
                    episodes
                  }
                }
              }
            `;
            const res = await fetch('https://graphql.anilist.co', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
              },
              body: JSON.stringify({
                query: graphqlQuery,
                variables: { search: query }
              })
            });
            if (res.status === 429 && retries > 0) {
              await new Promise(r => setTimeout(r, 1000));
              return fetchAnime(query, retries - 1);
            }
            if (!res.ok) return null;
            const json = await res.json();
            return json.data.Page.media.map((m: any) => ({
              mal_id: m.idMal || m.id, // Fallback to Anilist ID if no MAL ID
              anilist_id: m.id,
              title: m.title.english || m.title.romaji,
              title_english: m.title.english || m.title.romaji,
              images: {
                jpg: {
                  image_url: m.coverImage?.large,
                  large_image_url: m.coverImage?.large
                }
              },
              year: m.seasonYear,
              episodes: m.episodes,
              trailer: {
                images: {
                  maximum_image_url: m.bannerImage
                }
              }
            }));
          } catch {
            return null;
          }
        };

        const data = await fetchAnime(q);
        if (data) {
          setResults(data);
        } else {
          setResults([]);
        }
      } finally {
        setIsSearching(false);
      }
    }, 800);
  };

  const handleAdd = (item: any) => {
    addAnime({
      id: String(item.mal_id),
      title: item.title_english || item.title,
      poster: item.images.jpg.large_image_url,
      banner: item.trailer?.images?.maximum_image_url || '',
      tier: 'UNRANKED',
      favoriteCharacters: [],
    });
    setSearchQuery('');
    setResults([]);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
            Watched Anime
          </h1>
        </div>
      </div>

      <div className="relative z-[100]">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500/50" size={20} />
          <input
            type="text"
            placeholder="Search Anime to add..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full bg-slate-900/80 border border-cyan-900/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors backdrop-blur-md"
          />
        </div>

        <AnimatePresence>
          {searchQuery.length >= 3 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-cyan-900/50 rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl z-[150]"
            >
              {isSearching ? (
                <div className="p-4 text-center text-sm text-cyan-400 animate-pulse">Searching the universe...</div>
              ) : results.length > 0 ? (
                <div className="max-h-80 overflow-y-auto">
                  {results.map((r) => (
                    <div key={r.mal_id} onClick={() => handleAdd(r)} className="flex gap-4 p-3 hover:bg-slate-800 transition-colors items-center border-b border-white/5 last:border-0 cursor-pointer">
                      <img referrerPolicy="no-referrer" src={r.images.jpg.image_url} alt={r.title} className="w-12 h-16 object-cover rounded-md" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">{r.title_english || r.title}</h4>
                        <p className="text-xs text-slate-400 truncate">{r.year || 'N/A'} • {r.episodes ? `${r.episodes} eps` : 'Ongoing'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-sm text-slate-400">No signals found.</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {watchedAnime.map((anime) => (
          <motion.div
            key={anime.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-[2/3] rounded-2xl overflow-hidden group border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.5)] cursor-pointer"
            onPointerDown={(e) => {
              e.stopPropagation();
              isLongPress.current = false;
              pressTimer.current = setTimeout(() => {
                isLongPress.current = true;
                setDeleteModeId(anime.id);
              }, 500);
            }}
            onPointerUp={() => {
              if (pressTimer.current) clearTimeout(pressTimer.current);
            }}
            onPointerLeave={() => {
              if (pressTimer.current) clearTimeout(pressTimer.current);
            }}
            onClick={(e) => {
              e.nativeEvent.stopImmediatePropagation();
              if (isLongPress.current) {
                isLongPress.current = false;
                return;
              }
              if (deleteModeId) {
                setDeleteModeId(null);
                return;
              }
              setSelectedAnime(anime);
            }}
          >
            <img referrerPolicy="no-referrer" src={anime.poster} alt={anime.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
              <h3 className="text-sm font-black text-white line-clamp-2 leading-tight uppercase font-display drop-shadow-md">{anime.title}</h3>
              <p className="text-[10px] text-cyan-400 mt-1 font-bold tracking-widest uppercase">{anime.tier !== 'UNRANKED' ? `Tier: ${anime.tier}` : 'Unranked'}</p>
            </div>
            
            <AnimatePresence>
              {deleteModeId === anime.id && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.8 }} 
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20"
                >
                  <button 
                    onClick={(e) => { 
                      e.nativeEvent.stopImmediatePropagation();
                      removeAnime(anime.id); 
                      setDeleteModeId(null); 
                    }}
                    className="p-4 bg-red-500 rounded-full text-white shadow-xl hover:bg-red-600 transition-colors"
                  >
                    <Trash2 size={24} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        {watchedAnime.length === 0 && (
          <div className="col-span-2 text-center py-20 text-slate-500 text-sm">
            Your Anime Universe is empty.<br />Search and add your first anime above.
          </div>
        )}
      </div>

      {selectedAnime && (
        <AnimeDetailsModal anime={selectedAnime} onClose={() => setSelectedAnime(null)} />
      )}
    </div>
  );
}

export function AnimeDetailsModal({ anime: initialAnime, onClose }: { anime: Anime; onClose: () => void }) {
  const { watchedAnime, addFavoriteCharacter, removeFavoriteCharacter, updateAnimeProgress, updateAnimeStatus } = useApp();
  const anime = watchedAnime.find(a => a.id === initialAnime.id) || initialAnime;
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [allCharacters, setAllCharacters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.history.pushState({ modalOpen: true }, '');
    const onPopState = () => {
      onClose();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const handleManualClose = () => {
    window.history.back();
  };

  useEffect(() => {
    if (isAdding && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isAdding]);

  useEffect(() => {
    async function fetchCharacters() {
      setIsLoading(true);
      try {
        const query = `
          query ($idMal: Int) {
            Media(idMal: $idMal, type: ANIME) {
              characters(page: 1, perPage: 25, sort: ROLE) {
                edges {
                  role
                  node {
                    id
                    name {
                      full
                    }
                    image {
                      large
                    }
                  }
                }
              }
            }
          }
        `;
        const res = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            query,
            variables: { idMal: parseInt(anime.id) }
          })
        });
        const json = await res.json();
        if (json.data && json.data.Media && json.data.Media.characters) {
          const mappedChars = json.data.Media.characters.edges.map((edge: any) => ({
            role: edge.role,
            character: {
              mal_id: edge.node.id, // Anilist ID used internally for favorite characters
              name: edge.node.name?.full,
              images: { jpg: { image_url: edge.node.image?.large } }
            }
          }));
          setAllCharacters(mappedChars);
        } else {
          // Fallback if idMal fails (e.g., they added an anime that didn't have idMal so we used anilist id)
          const fallbackQuery = query.replace('idMal: $idMal', 'id: $idMal');
          const resFallback = await fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ query: fallbackQuery, variables: { idMal: parseInt(anime.id) } })
          });
          const jsonFallback = await resFallback.json();
          if (jsonFallback.data && jsonFallback.data.Media) {
            const mappedCharsFallback = jsonFallback.data.Media.characters.edges.map((edge: any) => ({
              role: edge.role,
              character: { mal_id: edge.node.id, name: edge.node.name?.full, images: { jpg: { image_url: edge.node.image?.large } } }
            }));
            setAllCharacters(mappedCharsFallback);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCharacters();
  }, [anime.id]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value.toLowerCase();
    setSearchQuery(q);

    if (q.length < 2) {
      setResults([]);
      return;
    }

    const filtered = allCharacters
      .filter((c) => c.character?.name?.toLowerCase().includes(q))
      .slice(0, 10);
    setResults(filtered);
  };

  const handleAddChar = (charData: any) => {
    const char = charData.character;
    
    // Format name properly: "Roronoa, Zoro" -> "Roronoa Zoro"
    const formattedName = char.name?.includes(',') 
      ? `${char.name.split(',')[0].trim()} ${char.name.split(',')[1].trim()}` 
      : (char.name || 'Unknown');

    addFavoriteCharacter(anime.id, {
      id: String(char.mal_id),
      animeId: anime.id,
      name: formattedName,
      image: char.images.jpg.image_url,
      tier: 'UNRANKED',
    });
    setSearchQuery('');
    setResults([]);
  };

  const getDisplayName = (name: string) => {
    return name; // Show full name, CSS line-clamp will handle long names
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950 overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-32">
        <div className="relative h-64 flex-shrink-0">
          <img referrerPolicy="no-referrer" src={anime.banner || anime.poster} alt="Banner" className="w-full h-full object-cover opacity-40 mix-blend-screen" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
          <button onClick={handleManualClose} className="absolute top-safe-top mt-4 left-4 p-3 bg-black/60 backdrop-blur-md rounded-full text-white z-50 shadow-lg border border-white/10 hover:bg-white/20 transition-colors">
            <ChevronLeft size={24} />
          </button>
        </div>

        <div className="px-4 -mt-24 relative z-10 flex gap-5 items-end mb-6">
          <img referrerPolicy="no-referrer" src={anime.poster} alt={anime.title} className="w-28 h-40 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.8)] border-2 border-slate-800 object-cover" />
          <div className="pb-2">
            <h2 className="text-2xl font-black leading-tight font-display text-white drop-shadow-md">{anime.title}</h2>
            <div className="mt-3 relative inline-flex items-center">
              <div className={`absolute left-3 w-2.5 h-2.5 rounded-full border border-slate-900 z-10 ${
                ['On going', 'Watching'].includes(anime.status || 'Watching') ? 'bg-cyan-500' :
                ['Complete', 'Completed'].includes(anime.status || '') ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
              <select 
                value={
                  anime.status === 'Watching' ? 'On going' :
                  anime.status === 'Completed' ? 'Complete' :
                  anime.status === 'Dropped' ? 'Stopped' :
                  (anime.status || 'On going')
                } 
                onChange={(e) => updateAnimeStatus(anime.id, e.target.value as any)}
                className="appearance-none bg-slate-900/80 text-xs font-mono font-bold text-white pl-8 pr-8 py-2 rounded-full uppercase tracking-[0.2em] backdrop-blur-sm border border-cyan-500/50 focus:outline-none focus:border-cyan-400 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)] hover:shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all"
              >
                <option value="On going">On going</option>
                <option value="Complete">Complete</option>
                <option value="Stopped">Stopped</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-white">
                <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 mb-8">
          <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest border-b border-cyan-900/30 pb-2 mb-4">What I Have Watched</h3>
          <textarea
            value={anime.progress || ''}
            onChange={(e) => updateAnimeProgress(anime.id, e.target.value)}
            placeholder="E.g. Watched Season 1 and Season 2..."
            rows={2}
            className="w-full bg-slate-900/80 border border-cyan-900/50 rounded-2xl py-3 px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors shadow-inner resize-none"
          />
        </div>

        <div className="px-4">
          <div className="flex justify-between items-center mb-4 border-b border-cyan-900/30 pb-2">
            <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest">Favourite Characters</h3>
            <button onClick={() => setIsAdding(!isAdding)} className="text-xs uppercase tracking-widest font-bold text-white bg-cyan-600 px-3 py-1 rounded hover:bg-cyan-500 transition-colors">
              {isAdding ? 'Close' : 'Add'}
            </button>
          </div>
          
          <AnimatePresence>
            {isAdding && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative mb-8 z-50 overflow-visible">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={isLoading ? "Loading universe data..." : "Search characters in this anime..."}
                  value={searchQuery}
                  onChange={handleSearch}
                  disabled={isLoading}
                  className="w-full bg-slate-900/80 border border-cyan-900/50 rounded-2xl py-4 px-5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50 shadow-inner"
                />
                {results.length > 0 && searchQuery.length >= 2 && (
                  <div className="absolute top-full left-0 right-0 mt-3 bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto z-50 pointer-events-auto">
                    {results.map((c) => (
                      <div key={c.character.mal_id} onClick={() => handleAddChar(c)} className="flex gap-4 p-3 hover:bg-slate-700 items-center border-b border-white/5 last:border-0 cursor-pointer transition-colors">
                        <img referrerPolicy="no-referrer" src={c.character.images.jpg.image_url} alt={c.character.name} className="w-12 h-12 rounded-full object-cover border border-slate-600" />
                        <div className="flex-1 flex flex-col">
                          <span className="text-sm font-bold text-white">
                            {c.character.name?.includes(',') ? `${c.character.name.split(',')[0].trim()} ${c.character.name.split(',')[1].trim()}` : (c.character.name || 'Unknown')}
                          </span>
                          <span className="text-[10px] text-cyan-400 uppercase tracking-widest mt-0.5">{c.role}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap gap-5">
            {(anime.favoriteCharacters || []).map((c) => (
              <div key={c.id} className="flex flex-col items-center gap-2 w-[72px] relative group">
                <div className="relative">
                  <img referrerPolicy="no-referrer" src={c.image} alt={c.name} className="w-16 h-16 rounded-full object-cover border-2 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-transform group-hover:scale-110" />
                  <button 
                    onClick={() => removeFavoriteCharacter(anime.id, c.id)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X size={12} strokeWidth={3} />
                  </button>
                </div>
                <span className="text-[10px] text-center leading-tight line-clamp-2 font-bold text-slate-300">{getDisplayName(c.name)}</span>
              </div>
            ))}
            {(anime.favoriteCharacters || []).length === 0 && (
              <div className="text-slate-500/50 text-xs uppercase tracking-widest w-full text-center py-8 font-bold">No favourite characters added.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
