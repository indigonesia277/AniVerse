import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Award, Tv, Film, PlayCircle, Star, X, ChevronLeft, LogIn, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AvatarCropModal } from '../components/AvatarCropModal';

const FRAMES = [
  { id: 'none', label: 'None', class: 'border-transparent' },
  { id: 'neon-cyan', label: 'Neon Cyan', class: 'border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]' },
  { id: 'neon-red', label: 'Neon Red', class: 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' },
  { id: 'gold', label: 'Legendary Gold', class: 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' },
  { id: 'purple', label: 'Void Purple', class: 'border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]' },
  { id: 'neon-green', label: 'Neon Green', class: 'border-green-400 shadow-[0_0_15px_rgba(74,222,128,0.5)]' },
  { id: 'neon-pink', label: 'Neon Pink', class: 'border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.5)]' },
  { id: 'neon-blue', label: 'Neon Blue', class: 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' },
  { id: 'neon-orange', label: 'Neon Orange', class: 'border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]' },
  { id: 'neon-yellow', label: 'Neon Yellow', class: 'border-yellow-300 shadow-[0_0_15px_rgba(253,224,71,0.5)]' },
  { id: 'neon-teal', label: 'Neon Teal', class: 'border-teal-400 shadow-[0_0_15px_rgba(45,212,191,0.5)]' },
  { id: 'neon-violet', label: 'Neon Violet', class: 'border-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.5)]' }
];

export function ProfileView({ onBack }: { onBack?: () => void }) {
  const { profile, watchedAnime, marvelMedia, universe, updateProfile, user, login, logoutUser, loading } = useApp();
  const [showSettings, setShowSettings] = useState(false);
  const [uploadUrl, setUploadUrl] = useState('');
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);

  const isAnime = universe === 'anime';
  const isMarvel = universe === 'marvel';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCropImageSrc(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (croppedUrl: string) => {
    updateProfile({ avatar: croppedUrl });
    setCropImageSrc(null);
  };

  const currentFrame = FRAMES.find(f => f.id === profile.frame)?.class || FRAMES[0].class;

  const marvelMovies = marvelMedia.filter((m) => m.type === 'movie').length;
  const marvelSeries = marvelMedia.filter((m) => m.type === 'series').length;
  const totalAnime = watchedAnime.length;
  const totalChars = watchedAnime.reduce((acc, a) => acc + (a.favoriteCharacters || []).length, 0);

  const bgTheme = isAnime
    ? 'bg-gradient-to-b from-slate-900 to-black'
    : isMarvel
    ? 'bg-gradient-to-b from-red-950 to-black'
    : 'bg-gradient-to-b from-zinc-900 to-black';

  if (loading) {
    return <div className={`min-h-screen ${bgTheme} flex items-center justify-center`}><div className="animate-pulse text-white font-bold uppercase tracking-widest">Loading...</div></div>;
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`min-h-screen ${bgTheme} px-4 py-8`}
      >
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            {onBack && (
              <button onClick={onBack} className="p-2 -ml-2 bg-white/5 rounded-full hover:bg-white/10 transition-all">
                <ChevronLeft size={24} />
              </button>
            )}
            <h1 className="text-2xl font-black font-display uppercase tracking-widest">Command Center</h1>
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-3 bg-white/5 rounded-full hover:bg-white/20 transition-all shadow-lg"
          >
            <Settings size={22} className={isMarvel ? "text-red-400" : isAnime ? "text-cyan-400" : "text-white"} />
          </button>
        </div>

        <div className="flex flex-col items-center mb-12 mt-6">
          <div className="relative group cursor-pointer" onClick={() => setShowSettings(true)}>
            <img
              src={profile.avatar || user?.photoURL || "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=200&auto=format&fit=crop"}
              alt={profile.name}
              className={`w-36 h-36 rounded-full object-cover border-4 transition-all ${currentFrame}`}
            />
            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-xs font-bold uppercase tracking-widest">Edit</span>
            </div>
            <div className={`absolute bottom-0 right-2 p-3 rounded-full border-4 border-black ${isMarvel ? 'bg-gradient-to-tr from-red-600 to-orange-500' : isAnime ? 'bg-gradient-to-tr from-cyan-400 to-blue-600' : 'bg-gradient-to-tr from-amber-400 to-amber-600'}`}>
              <Award size={20} className="text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-black mt-6 font-display uppercase tracking-wider">
            {profile.name !== 'Explorer' && profile.name 
              ? profile.name 
              : user?.displayName 
                ? user.displayName 
                : profile.name || 'Ultimate Collector'}
          </h2>
          <p className="text-gray-400 text-sm font-medium tracking-widest uppercase mt-1 text-center px-4 max-w-sm">{profile.bio || 'Ultimate Collector'}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <StatCard icon={<PlayCircle />} label="Anime Watched" value={totalAnime} color="text-cyan-400" />
          <StatCard icon={<Star />} label="Fav Characters" value={totalChars} color="text-purple-400" />
          <StatCard icon={<Film />} label="Marvel Movies" value={marvelMovies} color="text-red-500" />
          <StatCard icon={<Tv />} label="Marvel Series" value={marvelSeries} color="text-red-400" />
        </div>

        <h3 className="text-sm font-bold mb-4 border-b border-white/10 pb-2 uppercase tracking-widest text-gray-500 mt-10">Achievements</h3>
        <div className="space-y-3">
          <Achievement
            title="The Journey Begins"
            desc="Added your first Anime or Marvel media."
            completed={totalAnime > 0 || marvelMedia.length > 0}
            activeColor={isMarvel ? "text-red-500 bg-red-500/20" : isAnime ? "text-cyan-400 bg-cyan-400/20" : "text-amber-500 bg-amber-500/20"}
          />
          <Achievement
            title="Otaku Ascendant"
            desc="Watched 10 Anime series."
            completed={totalAnime >= 10}
            activeColor="text-cyan-400 bg-cyan-400/20"
          />
          <Achievement
            title="Avenger Level"
            desc="Watched 5 Marvel movies."
            completed={marvelMovies >= 5}
            activeColor="text-red-500 bg-red-500/20"
          />
        </div>
      </motion.div>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col px-4 py-8 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black font-display uppercase tracking-widest">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="p-2 bg-white/10 rounded-full">
                <X size={24} />
              </button>
            </div>

            <div className="mb-6 space-y-6">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Account Synchronization</h3>
                {user ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <img referrerPolicy="no-referrer" src={user.photoURL || ''} alt="User" className="w-10 h-10 rounded-full" />
                      <div>
                        <div className="font-bold">{user.displayName}</div>
                        <div className="text-xs text-gray-400">{user.email}</div>
                      </div>
                    </div>
                    <button 
                      onClick={logoutUser}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-xl font-bold uppercase tracking-widest transition-colors"
                    >
                      <LogOut size={18} /> Logout
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-gray-300 mb-4">Login with Google to automatically save and sync your collection across devices.</p>
                    <button 
                      onClick={login}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-bold uppercase tracking-widest transition-colors"
                    >
                      <LogIn size={18} /> Login with Google
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Display Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm font-bold focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Bio / About Me</label>
                <textarea
                  value={profile.bio}
                  onChange={(e) => updateProfile({ bio: e.target.value })}
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Custom Profile Picture</label>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Paste Image URL..."
                      value={uploadUrl}
                      onChange={(e) => setUploadUrl(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                    <button 
                      onClick={() => { if(uploadUrl) updateProfile({ avatar: uploadUrl }); setUploadUrl(''); }}
                      className="px-4 py-3 bg-cyan-600 rounded-xl text-xs font-bold uppercase tracking-wider"
                    >
                      Set
                    </button>
                  </div>
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-center border-dashed text-gray-400">
                      Or tap to upload from device
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Avatar Frame</label>
                <div className="flex flex-wrap gap-3">
                  {FRAMES.map((frame) => (
                    <button
                      key={frame.id}
                      onClick={() => updateProfile({ frame: frame.id })}
                      className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border-2 transition-all ${profile.frame === frame.id ? frame.class + ' bg-white/10' : 'border-white/10 text-gray-500 hover:border-white/30'}`}
                    >
                      {frame.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setShowSettings(false)}
              className="mt-10 w-full py-4 rounded-xl font-bold uppercase tracking-widest bg-white text-black hover:bg-gray-200 transition-colors"
            >
              Save & Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {cropImageSrc && (
        <AvatarCropModal
          imageSrc={cropImageSrc}
          onClose={() => setCropImageSrc(null)}
          onCropComplete={handleCropComplete}
        />
      )}
    </>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="bg-white/5 border border-white/5 rounded-3xl p-5 flex flex-col items-start backdrop-blur-md shadow-lg">
      <div className={`${color} mb-3 scale-110`}>{icon}</div>
      <div className="text-3xl font-black font-display">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function Achievement({ title, desc, completed, activeColor }: { title: string; desc: string; completed: boolean; activeColor: string }) {
  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${completed ? 'bg-white/5 border-white/10' : 'bg-transparent border-white/5 opacity-40 grayscale'}`}>
      <div className={`p-3 rounded-full ${completed ? activeColor : 'bg-white/5 text-gray-500'}`}>
        <Award size={20} />
      </div>
      <div>
        <h4 className="font-bold text-sm uppercase tracking-wide">{title}</h4>
        <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">{desc}</p>
      </div>
    </div>
  );
}
