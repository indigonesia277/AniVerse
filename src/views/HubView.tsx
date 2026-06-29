import { useApp } from '../context/AppContext';
import { Tab } from '../components/Navigation';
import { motion } from 'motion/react';
import { UserCircle, Sparkles } from 'lucide-react';

export function HubView({ onChangeTab }: { onChangeTab: (t: Tab) => void }) {
  const { setUniverse, profile, user } = useApp();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative flex flex-col h-screen overflow-hidden bg-black"
    >
      {/* Dynamic Animated Background */}
      <div className="absolute inset-0 z-0 bg-black overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-black to-black opacity-90"></div>
        
        {/* Animated Orbs */}
        <motion.div 
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3], x: [0, 50, 0], y: [0, -50, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -left-32 w-[30rem] h-[30rem] bg-cyan-600/30 blur-[120px] rounded-full mix-blend-screen"
        />
        <motion.div 
          animate={{ scale: [1, 1.4, 1], opacity: [0.2, 0.5, 0.2], x: [0, -50, 0], y: [0, 50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-32 -right-32 w-[40rem] h-[40rem] bg-red-600/20 blur-[150px] rounded-full mix-blend-screen"
        />
        <motion.div 
          animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.3, 0.1], x: [0, 100, 0], y: [0, 100, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 5 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-purple-600/20 blur-[180px] rounded-full mix-blend-screen"
        />
        
        {/* Starfield / Grid Overlay */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2094&auto=format&fit=crop')] opacity-30 mix-blend-screen bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_10%,transparent_100%)]"></div>
      </div>

      <div className="flex justify-between items-center p-6 relative z-10 pt-12 md:px-12">
        <motion.div 
          initial={{ y: -30, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ duration: 1, delay: 0.2, type: "spring" }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="text-cyan-400 w-8 h-8 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
            </motion.div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-red-400 uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.6)] font-display">AniVerse</h1>
          </div>
          <p className="text-xs sm:text-sm text-cyan-300 mt-2 font-bold tracking-[0.3em] uppercase ml-11 drop-shadow-[0_0_10px_rgba(34,211,238,0.9)]">Select Your Domain</p>
        </motion.div>
        
        <motion.button 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          transition={{ duration: 0.5, type: 'spring' }}
          onClick={() => onChangeTab('profile')} 
          className="rounded-full overflow-hidden border-2 border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:border-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] transition-all group"
        >
          {(profile.avatar || user?.photoURL) ? (
            <img referrerPolicy="no-referrer" src={profile.avatar || user?.photoURL || ''} alt="Profile" className="w-12 h-12 object-cover group-hover:scale-110 transition-transform duration-500" />
          ) : (
            <UserCircle size={48} className="text-gray-400" />
          )}
        </motion.button>
      </div>

      <div className="flex-1 flex flex-col gap-6 justify-center max-w-[280px] sm:max-w-xs mx-auto w-full relative z-10 pb-8">
        {/* Anime Portal */}
        <motion.button
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.05, ease: "easeOut" }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setUniverse('anime')}
          className="relative overflow-hidden rounded-[2rem] aspect-[4/3] w-full group text-left border border-white/10 shadow-[0_15px_40px_-15px_rgba(6,182,212,0.3)] backdrop-blur-md"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/80 via-indigo-950/80 to-black/80 z-0"></div>
          {/* One Piece Backdrop */}
          <img referrerPolicy="no-referrer" src="https://image.tmdb.org/t/p/w1280/2rmK7mnchw9Xr3XdiTFSxTTLXqv.jpg" alt="One Piece" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen transition-transform duration-700 group-hover:scale-110 group-hover:opacity-60" />
          
          {/* Neon Glow overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10 transition-opacity duration-300 group-hover:opacity-80"></div>
          
          <div className="relative z-20 h-full flex flex-col justify-end p-6">
            <h2 className="text-3xl font-black text-white tracking-wider mb-1 drop-shadow-[0_0_15px_rgba(34,211,238,1)] font-display uppercase">Anime</h2>
            <p className="text-cyan-100 text-xs font-medium max-w-[180px] leading-relaxed opacity-80">
              Save your watch history and rank them
            </p>
          </div>
        </motion.button>

        {/* Marvel Portal */}
        <motion.button
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setUniverse('marvel')}
          className="relative overflow-hidden rounded-[2rem] aspect-[4/3] w-full group text-left border border-white/10 shadow-[0_15px_40px_-15px_rgba(239,68,68,0.3)] backdrop-blur-md"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-red-950/80 via-red-900/80 to-black/80 z-0"></div>
          {/* Infinity War Backdrop */}
          <img referrerPolicy="no-referrer" src="https://image.tmdb.org/t/p/w1280/lmZFxXgJE3vgrciwuDib0N8CfQo.jpg" alt="Marvel" className="absolute inset-0 w-full h-full object-cover object-[center_top_20%] opacity-40 mix-blend-screen transition-transform duration-700 group-hover:scale-110 group-hover:opacity-60" />
          
          {/* Cinematic overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10 transition-opacity duration-300 group-hover:opacity-80"></div>
          
          <div className="relative z-20 h-full flex flex-col justify-end p-6">
            <h2 className="text-3xl font-black text-white tracking-wider mb-1 drop-shadow-[0_0_15px_rgba(239,68,68,1)] font-display uppercase">Marvel</h2>
            <p className="text-red-100 text-xs font-medium max-w-[180px] leading-relaxed opacity-80">
              Enter the Marvel Multiverse
            </p>
          </div>
        </motion.button>
      </div>
    </motion.div>
  );
}
