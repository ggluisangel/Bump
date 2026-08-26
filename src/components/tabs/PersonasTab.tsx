import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { RotateCcw, X, Heart, MessageCircle, Share2, ShieldCheck, MapPin, Sparkles, ChevronUp, ChevronDown, Check, Info, ArrowUp, Briefcase, Ruler, Compass, Globe2 } from 'lucide-react';
import { MatchCandidate } from '../../types';

interface PersonasTabProps {
  candidates: MatchCandidate[];
  onLike: (candidate: MatchCandidate) => void;
  onPass: (candidate: MatchCandidate) => void;
  onRewind: () => void;
  onWave: (candidate: MatchCandidate) => void;
  onDirectMessage: (candidate: MatchCandidate) => void;
  canRewind: boolean;
}

export const PersonasTab: React.FC<PersonasTabProps> = ({
  candidates,
  onLike,
  onPass,
  onRewind,
  onWave,
  onDirectMessage,
  canRewind,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [waveFeedback, setWaveFeedback] = useState<string | null>(null);
  const [isScrolledDown, setIsScrolledDown] = useState(false);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeCandidate = candidates[currentIndex];

  // Motion values for horizontal card drag/swipe
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -20], [1, 0]);

  // Reset scroll and photo index when changing candidate
  useEffect(() => {
    setPhotoIndex(0);
    setIsScrolledDown(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [currentIndex]);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const scrollTop = scrollContainerRef.current.scrollTop;
      setIsScrolledDown(scrollTop > 120);
    }
  };

  const scrollToInfo = () => {
    if (scrollContainerRef.current) {
      const targetY = window.innerHeight * 0.65;
      scrollContainerRef.current.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextCandidate = () => {
    setPhotoIndex(0);
    if (currentIndex < candidates.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(candidates.length);
    }
  };

  const handleLikeAction = () => {
    if (!activeCandidate) return;
    onLike(activeCandidate);
    handleNextCandidate();
  };

  const handlePassAction = () => {
    if (!activeCandidate) return;
    onPass(activeCandidate);
    handleNextCandidate();
  };

  const handleWaveAction = () => {
    if (!activeCandidate) return;
    onWave(activeCandidate);
    setWaveFeedback(`¡Le enviaste un saludo a ${activeCandidate.name}! 👋`);
    setTimeout(() => setWaveFeedback(null), 2500);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (photoIndex > 0) {
      setPhotoIndex(prev => prev - 1);
    }
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeCandidate && photoIndex < activeCandidate.photos.length - 1) {
      setPhotoIndex(prev => prev + 1);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share && activeCandidate) {
      navigator.share({
        title: `Conoce a ${activeCandidate.name} en Lovvi`,
        text: `Mira el perfil de ${activeCandidate.name}, ${activeCandidate.age} años en Lovvi`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      alert('¡Enlace de perfil copiado al portapapeles!');
    }
  };

  if (!activeCandidate) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] px-6 text-center">
        <div className="w-24 h-24 bg-sky-50 rounded-full flex items-center justify-center mb-5 text-[#00AEF0] animate-bounce">
          <Sparkles className="w-12 h-12" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">¡Has visto todos los perfiles cercanos!</h3>
        <p className="text-sm text-slate-500 max-w-xs mb-6">
          Abre el mapa mundial o amplía tus filtros para seguir descubriendo personas increíbles en todo el mundo.
        </p>
        <button
          onClick={() => {
            setCurrentIndex(0);
            setPhotoIndex(0);
          }}
          className="px-6 py-3 bg-[#00AEF0] text-white font-semibold rounded-full shadow-lg shadow-sky-200 active:scale-95 transition-all"
        >
          Volver a explorar
        </button>
      </div>
    );
  }

  const currentPhoto = activeCandidate.photos[photoIndex] || activeCandidate.photos[0];

  return (
    <div id="personas-discovery-container" className="relative w-full h-[calc(100vh-125px)] max-w-md mx-auto overflow-hidden">
      
      {/* Toast Feedback for Wave */}
      <AnimatePresence>
        {waveFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-amber-400 text-slate-900 font-bold px-4 py-2 rounded-full shadow-xl text-sm flex items-center gap-2 border border-amber-300 pointer-events-none"
          >
            <span>👋</span> {waveFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Container for the Person (Swipe Up to Reveal Photos and Full Info) */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-auto scroll-smooth overscroll-contain px-3 pt-2 pb-28 no-scrollbar"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {/* MAIN HERO CARD (Swipeable Horizontally + Tap for Stories) */}
        <motion.div
          key={activeCandidate.id}
          style={{ x, rotate }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.x > 100) {
              handleLikeAction();
            } else if (info.offset.x < -100) {
              handlePassAction();
            }
          }}
          className="relative w-full aspect-[9/13.5] min-h-[500px] max-h-[610px] rounded-3xl overflow-hidden bg-slate-900 shadow-2xl select-none cursor-grab active:cursor-grabbing border border-slate-200/40"
        >
          {/* Background Portrait Image */}
          <img
            src={currentPhoto}
            alt={activeCandidate.name}
            className="w-full h-full object-cover pointer-events-none"
            referrerPolicy="no-referrer"
          />

          {/* Top Gradient Overlay */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/75 via-black/35 to-transparent pointer-events-none" />

          {/* Bottom Gradient Overlay */}
          <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none" />

          {/* Photo Navigation Stories Bars */}
          {activeCandidate.photos.length > 1 && (
            <div className="absolute top-2.5 inset-x-4 z-20 flex gap-1.5">
              {activeCandidate.photos.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 flex-1 rounded-full transition-all duration-200 ${
                    idx === photoIndex ? 'bg-white shadow-sm' : 'bg-white/35'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Tap areas for photo switching */}
          <div className="absolute inset-0 z-10 flex">
            <div
              onClick={handlePrevPhoto}
              className="w-1/2 h-3/4 cursor-pointer"
              title="Foto anterior"
            />
            <div
              onClick={handleNextPhoto}
              className="w-1/2 h-3/4 cursor-pointer"
              title="Foto siguiente"
            />
          </div>

          {/* Swipe Stamp Indicators */}
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-16 left-6 z-30 border-4 border-emerald-400 text-emerald-400 bg-black/40 backdrop-blur-sm font-black text-2xl uppercase tracking-wider px-4 py-1 rounded-xl rotate-[-15deg] pointer-events-none shadow-lg"
          >
            LIKE ❤️
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="absolute top-16 right-6 z-30 border-4 border-rose-500 text-rose-500 bg-black/40 backdrop-blur-sm font-black text-2xl uppercase tracking-wider px-4 py-1 rounded-xl rotate-[15deg] pointer-events-none shadow-lg"
          >
            PASAR ✖
          </motion.div>

          {/* Top Header Pill with Country Flag & Verified */}
          <div className="absolute top-5 inset-x-4 z-20 flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              {/* Country Flag Circle */}
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-md border border-white/30">
                {activeCandidate.flagEmoji}
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xl drop-shadow-md text-white tracking-tight">
                    {activeCandidate.name}, {activeCandidate.age}
                  </span>
                  {activeCandidate.verified && (
                    <span className="bg-[#00AEF0] text-white p-0.5 rounded-full inline-flex items-center justify-center w-4 h-4 shadow-sm" title="Perfil Verificado">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Relationship Intent Badge */}
                <div className="inline-flex items-center gap-1 bg-white/25 backdrop-blur-md px-2.5 py-0.5 rounded-full text-xs font-medium text-white mt-0.5 shadow-sm border border-white/20">
                  <span>{activeCandidate.intentIcon || '❤️'}</span>
                  <span>{activeCandidate.intent}</span>
                </div>
              </div>
            </div>

            {/* Share Profile Button */}
            <button
              onClick={handleShare}
              className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md border border-white/20 flex items-center justify-center text-white active:scale-90 transition-transform shadow-md"
              title="Compartir"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Summary on Card & Swipe-Up Trigger */}
          <div
            onClick={scrollToInfo}
            className="absolute bottom-3 inset-x-4 z-20 text-white cursor-pointer group"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-white/90 font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#00AEF0]" />
                <span>{activeCandidate.city} • a {activeCandidate.distanceKm} km de ti</span>
              </div>

              <p className="text-sm text-white/95 line-clamp-2 leading-snug drop-shadow-sm font-normal">
                {activeCandidate.bio}
              </p>

              {/* Quick Interest Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeCandidate.interests.slice(0, 3).map((tag, idx) => (
                  <span key={idx} className="bg-black/40 backdrop-blur-md text-white/90 text-xs px-2.5 py-0.5 rounded-full border border-white/15">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Visual Indicator: Swipe Up for More Info & Photos */}
            <div className="mt-3 flex items-center justify-center gap-1.5 py-1.5 px-3 bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-full border border-white/20 transition-all text-xs font-medium text-white shadow-md">
              <ChevronUp className="w-4 h-4 animate-bounce text-sky-200" />
              <span>Desliza hacia arriba para ver fotos e información</span>
            </div>
          </div>
        </motion.div>

        {/* DETAILED PROFILE SECTION (REVEALED ON SCROLL / SWIPE UP) */}
        <div id="candidate-full-details-section" className="mt-5 space-y-4 text-slate-800">
          
          {/* Header Card with Name, Intent & Location */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl">{activeCandidate.flagEmoji}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-2xl font-black text-slate-900">
                        {activeCandidate.name}, {activeCandidate.age}
                      </h2>
                      {activeCandidate.verified && (
                        <span className="bg-[#00AEF0] text-white p-0.5 rounded-full inline-flex items-center justify-center w-4 h-4 shadow-sm" title="Perfil Verificado">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      Activo(a) recientemente • {activeCandidate.city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Relationship Intent Badge */}
              <div className="px-3 py-1.5 bg-rose-50 text-[#FF3B6F] text-xs font-bold rounded-2xl border border-rose-100 flex items-center gap-1">
                <span>{activeCandidate.intentIcon || '❤️'}</span>
                <span>{activeCandidate.intent}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium pt-1 border-t border-slate-100">
              <MapPin className="w-4 h-4 text-[#00AEF0]" />
              <span>Vive en {activeCandidate.city}, a {activeCandidate.distanceKm} km de tu ubicación</span>
            </div>
          </div>

          {/* About Me / Bio Card */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Sobre mí
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed font-normal">
              {activeCandidate.bio}
            </p>
          </div>

          {/* Quick Info Grid (Job, Height, Zodiac, Languages) */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Información básica
            </h4>
            
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-[#00AEF0]" />
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Profesión</span>
                  <span className="text-xs font-bold text-slate-800 truncate block">{activeCandidate.job}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <Ruler className="w-4 h-4 text-emerald-500" />
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Estatura</span>
                  <span className="text-xs font-bold text-slate-800">{activeCandidate.height}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-purple-500" />
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Signo zodiacal</span>
                  <span className="text-xs font-bold text-slate-800">{activeCandidate.zodiac}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <Globe2 className="w-4 h-4 text-amber-500" />
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Idiomas</span>
                  <span className="text-xs font-bold text-slate-800">{activeCandidate.languages.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interests & Lifestyle */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Intereses y pasatiempos
            </h4>
            <div className="flex flex-wrap gap-2">
              {activeCandidate.interests.map((interest, idx) => (
                <span
                  key={idx}
                  className="bg-sky-50 text-sky-900 text-xs font-semibold px-3 py-1.5 rounded-full border border-sky-100 flex items-center gap-1 shadow-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {/* ALL PHOTOS STREAM / GALLERY (Full High-Resolution Cards) */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 px-1">
              Galería de fotos ({activeCandidate.photos.length})
            </h4>

            {activeCandidate.photos.map((photo, idx) => (
              <div key={idx} className="relative rounded-3xl overflow-hidden shadow-md bg-slate-900 border border-slate-100 aspect-[4/5]">
                <img
                  src={photo}
                  alt={`${activeCandidate.name} foto ${idx + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-semibold text-white">
                  {idx + 1} / {activeCandidate.photos.length}
                </div>
              </div>
            ))}
          </div>

          {/* Return to Top Button */}
          <div className="pt-2 flex justify-center pb-8">
            <button
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-full transition-all active:scale-95"
            >
              <ArrowUp className="w-4 h-4" />
              <span>Volver a la portada</span>
            </button>
          </div>

          {/* Bottom Spacer so content is completely visible above fixed buttons */}
          <div className="h-16" />
        </div>
      </div>

      {/* FLOATING & FIXED ACTION BUTTONS (STAYS PINNED ABOVE BOTTOM NAVIGATION AT ALL TIMES) */}
      <div
        id="personas-fixed-action-bar"
        className="fixed bottom-[68px] left-0 right-0 max-w-md mx-auto z-30 px-3 pb-1 pt-2 pointer-events-none"
      >
        <div className="flex items-center justify-center gap-3 sm:gap-4.5 pointer-events-auto bg-gradient-to-t from-white/90 via-white/80 to-transparent pt-3 pb-1 px-4 rounded-3xl backdrop-blur-[2px]">
          {/* 1. Undo / Rewind (Gray circle with rotate icon) */}
          <button
            id="btn-rewind-action"
            onClick={onRewind}
            disabled={!canRewind}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white shadow-xl border border-slate-200/80 flex items-center justify-center transition-all ${
              canRewind
                ? 'text-amber-500 hover:bg-amber-50 active:scale-90 cursor-pointer'
                : 'text-slate-300 opacity-60 cursor-not-allowed'
            }`}
            title="Deshacer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* 2. Dislike / Pass (Red cross) */}
          <button
            id="btn-pass-action"
            onClick={handlePassAction}
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white shadow-2xl border border-slate-200/80 text-[#FF4B60] hover:bg-rose-50 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
            title="Pasar"
          >
            <X className="w-7 h-7 stroke-[2.5]" />
          </button>

          {/* 3. Like / Heart (Big Pink Heart) */}
          <button
            id="btn-like-action"
            onClick={handleLikeAction}
            className="w-15 h-15 sm:w-16 sm:h-16 rounded-full bg-white shadow-2xl border border-slate-200/80 text-[#FF3B6F] hover:bg-pink-50 flex items-center justify-center active:scale-90 transition-transform group cursor-pointer"
            title="Me gusta"
          >
            <Heart className="w-9 h-9 fill-[#FF3B6F] group-hover:scale-110 transition-transform" />
          </button>

          {/* 4. Wave / Saludo (Yellow Hand with animated wave rings) */}
          <button
            id="btn-wave-action"
            onClick={handleWaveAction}
            className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-white shadow-2xl border border-slate-200/80 text-amber-500 hover:bg-amber-50 flex items-center justify-center active:scale-90 transition-transform group cursor-pointer"
            title="Saludar con la mano"
          >
            <span className="text-2xl group-hover:rotate-12 transition-transform select-none">👋</span>
            <span className="absolute inset-0 rounded-full border-2 border-amber-300 opacity-40 animate-ping pointer-events-none" />
          </button>

          {/* 5. Direct Message / Instant Lovvi (Blue/Cyan chat bubble with heart badge) */}
          <button
            id="btn-direct-message-action"
            onClick={() => onDirectMessage(activeCandidate)}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white shadow-xl border border-slate-200/80 text-[#00AEF0] hover:bg-sky-50 flex items-center justify-center active:scale-90 transition-transform relative cursor-pointer"
            title="Enviar mensaje directo"
          >
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 fill-sky-100" />
            <Heart className="w-2.5 h-2.5 fill-[#FF3B6F] text-[#FF3B6F] absolute top-2 right-2 sm:top-2.5 sm:right-2.5" />
          </button>
        </div>
      </div>

    </div>
  );
};

