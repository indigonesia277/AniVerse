import { useApp } from '../context/AppContext';
import { Film, Tv } from 'lucide-react';
import { motion } from 'motion/react';

export function MarvelLibrary() {
  const { marvelMedia } = useApp();

  const movies = marvelMedia.filter(m => m.type === 'movie');
  const series = marvelMedia.filter(m => m.type === 'series');

  return (
    <div className="flex flex-col gap-8 pb-10">
      <div className="mb-2">
        <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800 uppercase">
          Archive
        </h1>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
          <Film className="text-red-500" size={20} />
          <h2 className="text-xl font-bold uppercase tracking-wider">Movies</h2>
          <span className="ml-auto text-xs font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded">{movies.length}</span>
        </div>
        
        {movies.length > 0 ? (
          <div className="flex flex-col gap-3">
            {movies.map((m, idx) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={m.id}
                className="flex gap-4 p-2 rounded-xl bg-zinc-900/50 border border-white/5 items-center"
              >
                <img referrerPolicy="no-referrer" src={m.poster} alt={m.title} className="w-16 h-24 object-cover rounded-lg shadow-md" />
                <div className="flex-1">
                  <h3 className="font-bold text-sm uppercase">{m.title}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-600">No movies recorded.</p>
        )}
      </section>

      <section>
        <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
          <Tv className="text-red-500" size={20} />
          <h2 className="text-xl font-bold uppercase tracking-wider">Series</h2>
          <span className="ml-auto text-xs font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded">{series.length}</span>
        </div>
        
        {series.length > 0 ? (
          <div className="flex flex-col gap-3">
            {series.map((m, idx) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={m.id}
                className="flex gap-4 p-2 rounded-xl bg-zinc-900/50 border border-white/5 items-center"
              >
                <img referrerPolicy="no-referrer" src={m.poster} alt={m.title} className="w-16 h-24 object-cover rounded-lg shadow-md" />
                <div className="flex-1">
                  <h3 className="font-bold text-sm uppercase">{m.title}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-600">No series recorded.</p>
        )}
      </section>
    </div>
  );
}
