import { Tab } from '../components/Navigation';
import { motion } from 'motion/react';
import { MarvelDashboard } from './MarvelDashboard';
import { MarvelLibrary } from './MarvelLibrary';

export function MarvelUniverse({ activeTab }: { activeTab: Tab }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-black text-white relative"
    >
      {/* Background Image */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <img referrerPolicy="no-referrer" src="https://image.tmdb.org/t/p/w1280/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg" className="w-full h-full object-cover opacity-30 mix-blend-screen" alt="Marvel Background" />
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/30 via-black/80 to-black"></div>
      </div>

      <div className="relative z-10 p-4 pt-8">
        {activeTab === 'home' && <MarvelDashboard />}
        {activeTab === 'library' && <MarvelLibrary />}
      </div>
    </motion.div>
  );
}
