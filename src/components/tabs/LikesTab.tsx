import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, SlidersHorizontal, Sparkles, Lock, Check, Eye, ChevronRight } from 'lucide-react';
import { MatchCandidate } from '../../types';

interface LikesTabProps {
  likesList: Array<{
    id: string;
    candidate: MatchCandidate;
    interestTag: string;
    blurred: boolean;
    timestamp: string;
  }>;
  onOpenGold: () => void;
  onSelectCandidateForChat: (candidate: MatchCandidate) => void;
  isGold: boolean;
  onRevealLike: (id: string) => void;
}

export const LikesTab: React.FC<LikesTabProps> = ({
  likesList,
  onOpenGold,
  onSelectCandidateForChat,
  isGold,
  onRevealLike,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'likes' | 'visits' | 'sent'>('likes');
  const [selectedMatchPreview, setSelectedMatchPreview] = useState<MatchCandidate | null>(null);

  const handleCardClick = (likeItem: typeof likesList[0]) => {
    if (isGold || !likeItem.blurred) {
      setSelectedMatchPreview(likeItem.candidate);
    } else {
      // If user clicks, either reveal or prompt Gold
      onOpenGold();
    }
  };

  return (
    <div id="likes-tab-container" className="relative w-full max-w-md mx-auto pb-28 min-h-screen bg-[#fafaf9]">
      
      {/* Top Golden Header Banner matching IMG_1293.png */}
      <div className="bg-gradient-to-b from-[#F7B928] via-[#FBBF24] to-[#F59E0B] pt-4 pb-7 px-5 text-slate-900 rounded-b-[32px] shadow-lg relative overflow-hidden">
        {/* Decorative subtle ambient glows */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />

        {/* Top bar with filter icon */}
        <div className="flex justify-end mb-2">
          <button
            onClick={onOpenGold}
            className="p-2 text-slate-900 hover:bg-black/10 rounded-full active:scale-90 transition-transform"
            title="Filtros de likes"
          >
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        </div>

        {/* Central Heart Badge */}
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg mb-3 border-2 border-white/60">
            <div className="relative">
              <Heart className="w-7 h-7 fill-slate-900 text-slate-900" />
              <Heart className="w-4 h-4 fill-slate-900 text-white absolute -bottom-0.5 -right-1" />
            </div>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-950 mb-1">
            Les gustaste
          </h1>
          <p className="text-sm font-semibold text-slate-900/85 max-w-xs">
            ¡Pásate a Gold para ver a quién le gustas!
          </p>
        </div>
      </div>

      {/* Subtabs Bar matching IMG_1293.png */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 shadow-xs">
        <button
          onClick={() => setActiveSubTab('likes')}
          className={`flex-1 py-3 text-center text-sm font-bold transition-all relative ${
            activeSubTab === 'likes' ? 'text-slate-950' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>99+ me gusta</span>
          {activeSubTab === 'likes' && (
            <span className="absolute bottom-0 inset-x-6 h-0.5 bg-slate-950 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('visits')}
          className={`flex-1 py-3 text-center text-sm font-bold transition-all relative ${
            activeSubTab === 'visits' ? 'text-slate-950' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="relative inline-block">
            99+ visitas
            <span className="absolute -top-0.5 -right-2 w-2 h-2 bg-[#FF3B6F] rounded-full" />
          </span>
          {activeSubTab === 'visits' && (
            <span className="absolute bottom-0 inset-x-6 h-0.5 bg-slate-950 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('sent')}
          className={`flex-1 py-3 text-center text-sm font-bold transition-all relative ${
            activeSubTab === 'sent' ? 'text-slate-950' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span>99+ enviados</span>
          {activeSubTab === 'sent' && (
            <span className="absolute bottom-0 inset-x-6 h-0.5 bg-slate-950 rounded-full" />
          )}
        </button>
      </div>

      {/* 2x2 Grid of Blurred Cards matching IMG_1293.png */}
      <div className="p-4">
        {likesList.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-3 my-4">
            <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
              <Heart className="w-8 h-8 fill-amber-400/20 text-amber-500" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Aún no tienes likes</h3>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Tus likes recibidos en tiempo real aparecerán aquí cuando otros usuarios se interesen en tu perfil.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {likesList.map((item, idx) => {
              const isBlurred = !isGold && item.blurred;

              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCardClick(item)}
                  className="relative aspect-[3/4.2] rounded-3xl overflow-hidden shadow-md bg-slate-800 cursor-pointer border border-slate-200/60 group"
                >
                  {/* Profile Photo (blurred or clear if Gold) */}
                  <img
                    src={item.candidate.photos[0]}
                    alt={item.candidate.name}
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      isBlurred ? 'filter blur-xl scale-125 opacity-80' : 'filter-none scale-100 opacity-100'
                    }`}
                    referrerPolicy="no-referrer"
                  />

                  {/* Dark Vignette Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />

                  {/* Center "Toca para revelar" on first cards */}
                  {isBlurred && idx === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center text-white z-10">
                      <span className="font-bold text-sm tracking-tight drop-shadow-md mb-2">
                        Toca para revelar
                      </span>
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center animate-bounce">
                        <span className="text-xl">👆</span>
                      </div>
                    </div>
                  )}

                  {/* Lock icon badge if locked & not card 0 */}
                  {isBlurred && idx > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 opacity-70 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-amber-300 border border-white/20">
                        <Lock className="w-5 h-5" />
                      </div>
                    </div>
                  )}

                  {/* Bottom Floating Pill with Category Tag and Mini Avatar */}
                  <div className="absolute bottom-3 inset-x-3 z-10">
                    <div className="inline-flex items-center gap-1.5 bg-amber-200/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-slate-900 shadow-md border border-white/40">
                      <span>{item.interestTag || 'Nuevo Like'}</span>
                      <div className="w-4 h-4 rounded-full overflow-hidden border border-white">
                        <img
                          src={item.candidate.photos[0]}
                          alt="thumb"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>

                    {/* Horizontal Story / Verification indicators */}
                    <div className="flex items-center justify-between mt-2 px-0.5">
                      <div className="h-1 w-12 bg-white/60 rounded-full" />
                      <div className="flex items-center gap-1">
                        {item.candidate.verified && (
                          <span className="w-3.5 h-3.5 rounded-full bg-[#00AEF0] flex items-center justify-center text-white text-[9px]">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      </div>
                    </div>
                  </div>

                  {/* If unlocked with Gold, show Name & Age directly */}
                  {!isBlurred && (
                    <div className="absolute top-2.5 left-2.5 z-10 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-lg text-white text-xs font-bold">
                      {item.candidate.name}, {item.candidate.age} {item.candidate.flagEmoji}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom Sticky CTA matching IMG_1293.png */}
      <div className="fixed bottom-20 left-0 right-0 z-30 px-5 max-w-md mx-auto">
        <button
          id="btn-discover-who-liked-you"
          onClick={onOpenGold}
          className="w-full py-4 px-6 bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#D97706] text-slate-950 font-black text-base rounded-2xl shadow-2xl hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 border-2 border-amber-300/60"
        >
          <Sparkles className="w-5 h-5 fill-slate-950 text-slate-950" />
          <span>Descubre quién te dio like</span>
        </button>
      </div>

      {/* Detail Popup for Unlocked Match */}
      <AnimatePresence>
        {selectedMatchPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-3"
            onClick={() => setSelectedMatchPreview(null)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={selectedMatchPreview.photos[0]}
                  alt={selectedMatchPreview.name}
                  className="w-16 h-16 rounded-2xl object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="font-bold text-lg text-slate-900 flex items-center gap-1.5">
                    {selectedMatchPreview.name}, {selectedMatchPreview.age} {selectedMatchPreview.flagEmoji}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedMatchPreview.city} • {selectedMatchPreview.job}</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                {selectedMatchPreview.bio}
              </p>

              <button
                onClick={() => {
                  onSelectCandidateForChat(selectedMatchPreview);
                  setSelectedMatchPreview(null);
                }}
                className="w-full py-3 bg-[#00AEF0] text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2"
              >
                <span>Chatear ahora</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
