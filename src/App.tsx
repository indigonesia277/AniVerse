import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navigation, Tab } from './components/Navigation';
import { HubView } from './views/HubView';
import { AnimeUniverse } from './views/AnimeUniverse';
import { MarvelUniverse } from './views/MarvelUniverse';
import { ProfileView } from './views/ProfileView';

function MainLayout() {
  const { universe } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('home');

  return (
    <div className={`min-h-screen bg-black text-white overflow-x-hidden relative selection:bg-cyan-500/30 ${universe !== 'hub' ? 'pb-32' : ''}`}>
      {universe === 'hub' && activeTab !== 'profile' && <HubView onChangeTab={setActiveTab} />}
      {activeTab === 'profile' && <ProfileView onBack={() => setActiveTab('home')} />}
      
      {universe === 'anime' && activeTab !== 'profile' && <AnimeUniverse activeTab={activeTab} />}
      {universe === 'marvel' && activeTab !== 'profile' && <MarvelUniverse activeTab={activeTab} />}
      
      {universe !== 'hub' && <Navigation activeTab={activeTab} onChangeTab={setActiveTab} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

