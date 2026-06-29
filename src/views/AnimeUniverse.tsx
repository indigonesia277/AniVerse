import { Tab } from '../components/Navigation';
import { motion } from 'motion/react';
import { AnimeDashboard } from './AnimeDashboard';
import { AnimeLibrary } from './AnimeLibrary';
import bgImage from '../assets/images/anime_nature_bg_1782629430230.jpg';

export function AnimeUniverse({ activeTab }: { activeTab: Tab }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-black text-white relative"
    >
      {/* Background glowing effects and image */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <img referrerPolicy="no-referrer" src={bgImage} className="w-full h-full object-cover opacity-30 mix-blend-screen" alt="Anime Background" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/80 to-black"></div>
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-900/30 blur-[120px] rounded-full"></div>
      </div>

      <div className="relative z-10 p-4 pt-8">
        {activeTab === 'home' && <AnimeDashboard />}
        {activeTab === 'library' && <AnimeLibrary />}
      </div>
    </motion.div>
  );
}
