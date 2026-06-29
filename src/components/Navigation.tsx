import React from 'react';
import { Home, Newspaper, Library, User, ChevronLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export type Tab = 'home' | 'library' | 'profile';

export function Navigation({ activeTab, onChangeTab }: { activeTab: Tab; onChangeTab: (t: Tab) => void }) {
  const { universe, setUniverse } = useApp();

  const isAnime = universe === 'anime';
  const isMarvel = universe === 'marvel';

  const themeColors = isAnime
    ? 'text-cyan-400 bg-slate-900/90 border border-cyan-900/50 shadow-[0_10px_30px_-5px_rgba(6,182,212,0.3)]'
    : isMarvel
    ? 'text-red-500 bg-black/90 border border-red-900/50 shadow-[0_10px_30px_-5px_rgba(239,68,68,0.3)]'
    : 'text-white bg-black/80 border border-white/10 shadow-2xl';

  const activeColor = isAnime ? 'text-cyan-400 bg-cyan-950/50' : isMarvel ? 'text-red-500 bg-red-950/50' : 'text-white bg-white/10';
  const inactiveColor = 'text-gray-500 hover:text-gray-300';

  const handleNavClick = (tab: Tab) => {
    // If we are in the hub and clicking library, default to anime universe
    if (universe === 'hub' && tab === 'library') {
      setUniverse('anime');
    }
    onChangeTab(tab);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 w-[92%] max-w-[360px] pb-safe">
      <div className={cn('flex items-center justify-around h-16 rounded-full px-2 backdrop-blur-2xl', themeColors)}>
        {universe !== 'hub' && (
          <button
            onClick={() => {
              if (activeTab !== 'home') {
                onChangeTab('home');
              } else {
                setUniverse('hub');
              }
            }}
            className="flex items-center justify-center w-12 h-12 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <NavItem
          icon={<Home size={22} strokeWidth={2} />}
          label="Home"
          isActive={false}
          onClick={() => {
            setUniverse('hub');
            onChangeTab('home');
          }}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
        />
        <NavItem
          icon={<Library size={22} strokeWidth={isActive(activeTab, 'library') ? 2.5 : 2} />}
          label="Library"
          isActive={activeTab === 'library'}
          onClick={() => handleNavClick('library')}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
        />
        <NavItem
          icon={<User size={22} strokeWidth={isActive(activeTab, 'profile') ? 2.5 : 2} />}
          label="Profile"
          isActive={activeTab === 'profile'}
          onClick={() => handleNavClick('profile')}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
        />
      </div>
    </div>
  );
}

function isActive(current: string, tab: string) {
  return current === tab;
}

function NavItem({
  icon,
  label,
  isActive,
  onClick,
  activeColor,
  inactiveColor,
}: {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  activeColor: string;
  inactiveColor: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300',
        isActive ? activeColor : inactiveColor
      )}
    >
      <div className={cn("transition-transform duration-300", isActive ? 'scale-110' : 'scale-100')}>
        {icon}
      </div>
    </button>
  );
}
