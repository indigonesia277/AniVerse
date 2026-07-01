import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Film, Tv, Trash2 } from 'lucide-react';

export function MarvelDashboard() {
  const { marvelMedia, addMarvelMedia, removeMarvelMedia } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [deleteModeId, setDeleteModeId] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);
  const apiKey = (import.meta as any).env?.VITE_TMDB_API_KEY;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (deleteModeId) setDeleteModeId(null);
    };
    window.addEventListener('pointerdown', handleClickOutside);
    return () => window.removeEventListener('pointerdown', handleClickOutside);
  }, [deleteModeId]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    
    if (!apiKey) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (q.length < 3) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(q)}&include_adult=false`);
        if (!res.ok) {
           const text = await res.text();
           console.error("TMDB API error:", text);
           throw new Error("Network response was not ok");
        }
        const data = await res.json();
        const filtered = (data.results || []).filter((r: any) => r.media_type === 'movie' || r.media_type === 'tv');
        setResults(filtered.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500);
  };

  const handleAdd = (item: any) => {
    addMarvelMedia({
      id: String(item.id),
      title: item.title || item.name,
      poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster',
      type: item.media_type === 'tv' ? 'series' : 'movie',
    });
    setSearchQuery('');
    setResults([]);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800 uppercase drop-shadow-[0_2px_10px_rgba(239,68,68,0.5)]">
            Cinematic Log
          </h1>
        </div>
      </div>

      {!apiKey && (
        <div className="bg-red-900/30 border border-red-500/50 p-4 rounded-xl text-xs text-red-200">
          <strong>API Key Required:</strong> Set VITE_TMDB_API_KEY in .env to enable search.
        </div>
      )}

      <div className="relative z-20">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500/50" size={20} />
          <input
            type="text"
            placeholder="Search Movies or Series..."
            value={searchQuery}
            onChange={handleSearch}
            disabled={!apiKey}
            className="w-full bg-black border border-red-900/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-red-900 focus:outline-none focus:border-red-500 transition-colors backdrop-blur-md"
          />
        </div>

        <AnimatePresence>
          {searchQuery.length >= 3 && apiKey && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-zinc-950 border border-red-900/50 rounded-2xl overflow-hidden shadow-2xl z-50"
            >
              {isSearching ? (
                <div className="p-4 text-center text-sm text-red-500 animate-pulse">Scanning database...</div>
              ) : results.length > 0 ? (
                <div className="max-h-80 overflow-y-auto">
                  {results.map((r) => (
                    <div key={r.id} onClick={() => handleAdd(r)} className="flex gap-4 p-3 hover:bg-zinc-900 transition-colors items-center border-b border-white/5 last:border-0 cursor-pointer">
                      <img referrerPolicy="no-referrer" src={`https://image.tmdb.org/t/p/w200${r.poster_path}`} alt={r.title || r.name} className="w-12 h-16 object-cover rounded-md bg-zinc-800" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm truncate">{r.title || r.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] uppercase font-bold bg-white/10 text-white px-2 py-0.5 rounded-sm flex items-center gap-1">
                            {r.media_type === 'tv' ? <Tv size={10} /> : <Film size={10} />}
                            {r.media_type === 'tv' ? 'Series' : 'Movie'}
                          </span>
                          <span className="text-xs text-red-400">{(r.release_date || r.first_air_date || '').substring(0, 4)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-sm text-zinc-500">No records found.</div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {marvelMedia.map((media) => (
          <motion.div
            key={media.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-[2/3] rounded-2xl overflow-hidden group border border-white/10 shadow-lg cursor-pointer select-none [-webkit-touch-callout:none]"
            onPointerDown={(e) => {
              e.stopPropagation();
              isLongPress.current = false;
              pressTimer.current = setTimeout(() => {
                isLongPress.current = true;
                setDeleteModeId(media.id);
              }, 500);
            }}
            onPointerUp={(e) => {
              if (pressTimer.current) clearTimeout(pressTimer.current);
            }}
            onPointerLeave={() => {
              if (pressTimer.current) clearTimeout(pressTimer.current);
            }}
            onPointerCancel={() => {
              if (pressTimer.current) clearTimeout(pressTimer.current);
            }}
            onClick={(e) => {
              e.nativeEvent.stopImmediatePropagation();
              if (isLongPress.current) {
                isLongPress.current = false;
                return;
              }
              if (deleteModeId) {
                e.stopPropagation();
                setDeleteModeId(null);
                return;
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault();
            }}
          >
            <img referrerPolicy="no-referrer" src={media.poster} alt={media.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />
            
            <AnimatePresence>
              {deleteModeId === media.id && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.8 }} 
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20"
                >
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      removeMarvelMedia(media.id); 
                      setDeleteModeId(null); 
                    }}
                    className="p-4 bg-red-500 rounded-full text-white shadow-xl hover:bg-red-600 transition-colors"
                  >
                    <Trash2 size={24} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-sm font-black text-white uppercase tracking-tight leading-tight drop-shadow-md">{media.title}</h3>
              <div className="flex items-center gap-1 text-[10px] text-red-400 uppercase font-bold mt-2">
                {media.type === 'series' ? <Tv size={12} /> : <Film size={12} />}
                {media.type}
              </div>
            </div>
          </motion.div>
        ))}
        {marvelMedia.length === 0 && (
          <div className="col-span-2 text-center py-20 text-zinc-600 text-sm font-medium">
            Database empty.<br />Initialize log via search.
          </div>
        )}
      </div>
    </div>
  );
}
