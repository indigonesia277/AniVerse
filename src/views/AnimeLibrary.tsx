import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Tier, CharTier } from '../types';
import { createPortal } from 'react-dom';

const playDropSound = () => {
  // Simple satisfying short pop base64 audio
  const audio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=');
  // Since we don't have a real audio file that works perfectly across browsers for base64 without full encoding,
  // we'll use a very short empty or standard one. For a real app we'd load an asset.
  // We'll skip playing if it fails.
  audio.volume = 0.5;
  audio.play().catch(() => {});
};

export function AnimeLibrary() {
  const [view, setView] = useState<'anime' | 'character'>('anime');

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-100px)]">
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setView('anime')}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors ${view === 'anime' ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-400'}`}
        >
          Anime Ranking
        </button>
        <button
          onClick={() => setView('character')}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors ${view === 'character' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-400'}`}
        >
          Character Ranking
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-10">
        {view === 'anime' ? <AnimeRanking /> : <CharacterRanking />}
      </div>
    </div>
  );
}

function AnimeRanking() {
  const { watchedAnime, updateAnimeTier, reorderAnime } = useApp();
  const tiers: Tier[] = ['S', 'A', 'B', 'C', 'D', 'UNRANKED'];
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    playDropSound();

    const id = String(active.id);
    const overId = String(over.id);

    if (id !== overId) {
      if (tiers.includes(overId as Tier)) {
        updateAnimeTier(id, overId as Tier);
        return;
      }

      const overItem = watchedAnime.find(a => String(a.id) === overId);
      if (overItem) {
        if (activeItem && activeItem.tier !== overItem.tier) {
          updateAnimeTier(id, overItem.tier);
        }
        reorderAnime(id, overId);
      }
    }
  };

  const activeItem = activeId ? watchedAnime.find(a => String(a.id) === activeId) : null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="space-y-6">
        {tiers.map((tier) => (
          <TierRow key={tier} tier={tier} items={watchedAnime.filter((a) => a.tier === tier)} type="anime" />
        ))}
      </div>
      {createPortal(
        <DragOverlay>
          {activeItem ? <ItemCard item={activeItem} type="anime" isDragging /> : null}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}

function CharacterRanking() {
  const { watchedAnime, updateCharacterTier, reorderCharacter } = useApp();
  const allChars = watchedAnime.flatMap(a => a.favoriteCharacters || []).sort((a, b) => (a.order || 0) - (b.order || 0));
  const tiers: CharTier[] = ['GOAT', 'LEGEND', 'ELITE', 'GREAT', 'GOOD', 'UNRANKED'];
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    playDropSound();

    const id = String(active.id);
    const overId = String(over.id);

    if (id !== overId) {
      if (tiers.includes(overId as CharTier)) {
        updateCharacterTier(id, overId as CharTier);
        return;
      }

      const overItem = allChars.find(c => String(c.id) === overId);
      if (overItem) {
        // reorderCharacter now handles both changing tiers and reordering within the same tier
        reorderCharacter(id, overId);
      }
    }
  };

  const activeItem = activeId ? allChars.find(c => String(c.id) === activeId) : null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="space-y-6">
        {tiers.map((tier) => (
          <TierRow key={tier} tier={tier} items={allChars.filter((c) => c.tier === tier)} type="character" />
        ))}
      </div>
      {createPortal(
        <DragOverlay>
          {activeItem ? <ItemCard item={activeItem} type="character" isDragging /> : null}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}

function TierRow({ tier, items, type }: { key?: string | number; tier: string; items: any[]; type: 'anime' | 'character' }) {
  const { setNodeRef } = useSortable({ id: tier });

  const getTierColor = (t: string) => {
    switch (t) {
      case 'S': case 'GOAT': return 'bg-gradient-to-b from-red-600 to-red-900 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.8)] border-r-2 border-red-500';
      case 'A': case 'LEGEND': return 'bg-gradient-to-b from-orange-500 to-orange-800 text-orange-100 shadow-[0_0_20px_rgba(251,146,60,0.8)] border-r-2 border-orange-400';
      case 'B': case 'ELITE': return 'bg-gradient-to-b from-amber-500 to-amber-800 text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.8)] border-r-2 border-amber-400';
      case 'C': case 'GREAT': return 'bg-gradient-to-b from-emerald-500 to-emerald-800 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.8)] border-r-2 border-emerald-400';
      case 'D': case 'GOOD': return 'bg-gradient-to-b from-blue-600 to-blue-900 text-blue-100 shadow-[0_0_20px_rgba(59,130,246,0.8)] border-r-2 border-blue-500';
      default: return 'bg-gradient-to-b from-slate-700 to-slate-900 text-slate-300 border-r-2 border-slate-500 shadow-[inset_0_0_15px_rgba(0,0,0,0.5)]';
    }
  };

  const getTierLabel = (t: string) => {
    if (t === 'UNRANKED') return '?';
    return t;
  };

  return (
    <div className="flex bg-slate-900/60 backdrop-blur-md rounded-2xl overflow-hidden border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.6)] select-none hover:border-white/20 transition-all group">
      <div className={`w-24 sm:w-32 flex-shrink-0 flex items-center justify-center font-black text-sm sm:text-xl text-center p-2 relative overflow-hidden ${getTierColor(tier)}`}>
        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <span className="relative z-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] tracking-widest break-words">{getTierLabel(tier)}</span>
      </div>
      <div ref={setNodeRef} className="flex-1 p-3 min-h-[90px] flex gap-3 flex-wrap items-start content-start bg-black/40 shadow-inner">
        <SortableContext items={items.map(i => String(i.id))} strategy={rectSortingStrategy}>
          {items.map((item) => (
            <SortableItem key={item.id} id={String(item.id)} item={item} type={type} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}

function SortableItem({ id, item, type }: { key?: string | number; id: string; item: any; type: 'anime' | 'character' }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <ItemCard item={item} type={type} isDragging={isDragging} />
    </div>
  );
}

function ItemCard({ item, type, isDragging }: { item: any; type: 'anime' | 'character'; isDragging?: boolean }) {
  if (type === 'character') {
    return (
      <div className={`w-14 h-14 rounded-full overflow-hidden border-2 touch-none relative transition-all ${isDragging ? 'shadow-[0_0_30px_rgba(34,211,238,1)] scale-125 border-cyan-300 z-50 ring-4 ring-cyan-500/50' : 'shadow-xl border-slate-500 hover:border-cyan-400 hover:scale-110 hover:shadow-[0_0_15px_rgba(34,211,238,0.5)]'}`}>
        <img referrerPolicy="no-referrer" src={item.image} alt={item.name} className="w-full h-full object-cover pointer-events-none" />
      </div>
    );
  }

  return (
    <div className={`w-16 h-24 rounded-lg overflow-hidden touch-none relative transition-all ${isDragging ? 'shadow-[0_0_30px_rgba(34,211,238,1)] scale-125 border-2 border-cyan-300 z-50 ring-4 ring-cyan-500/50' : 'shadow-xl border border-slate-600 hover:border-cyan-400 hover:scale-110 hover:shadow-[0_0_15px_rgba(34,211,238,0.5)]'}`}>
      <img referrerPolicy="no-referrer" src={item.poster} alt={item.title} className="w-full h-full object-cover pointer-events-none" />
    </div>
  );
}
