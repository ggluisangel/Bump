import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Plus, Minus, Compass, Heart, MessageCircle, Sparkles, Check, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { MatchCandidate, UserProfile } from '../../types';

interface MapaTabProps {
  candidates: MatchCandidate[];
  userProfile: UserProfile;
  onUpdateUserProfile: (updated: Partial<UserProfile>) => void;
  onSelectCandidateForChat: (candidate: MatchCandidate) => void;
  onLikeCandidate: (candidate: MatchCandidate) => void;
  onWaveCandidate: (candidate: MatchCandidate) => void;
}

export const MapaTab: React.FC<MapaTabProps> = ({
  candidates,
  userProfile,
  onUpdateUserProfile,
  onSelectCandidateForChat,
  onLikeCandidate,
  onWaveCandidate,
}) => {
  const [selectedCandidate, setSelectedCandidate] = useState<MatchCandidate | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [activeRegion, setActiveRegion] = useState<'all' | 'na' | 'sa' | 'eu'>('all');
  const [isDragging, setIsDragging] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const toggleMapVisibility = () => {
    onUpdateUserProfile({ mapVisible: !userProfile.mapVisible });
  };

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 2.2));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.8));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setMapPan({ x: 0, y: 0 });
  };

  // Geographic anchor positions for map projection
  const defaultPositions = [
    { top: '38%', left: '38%', ringColor: '#38bdf8', intentIcon: '💍', region: 'na' }, // Miami / Florida
    { top: '48%', left: '35%', ringColor: '#22c55e', intentIcon: '❤️', region: 'na' }, // Cuba / Caribe
    { top: '28%', left: '26%', ringColor: '#a855f7', intentIcon: '💬', region: 'na' }, // NY / Toronto
    { top: '32%', left: '18%', ringColor: '#22c55e', intentIcon: '✈️', region: 'na' }, // California
    { top: '56%', left: '34%', ringColor: '#ec4899', intentIcon: '❤️', region: 'sa' }, // Colombia
    { top: '74%', left: '52%', ringColor: '#22c55e', intentIcon: '💬', region: 'sa' }, // Brasil
    { top: '78%', left: '36%', ringColor: '#f59e0b', intentIcon: '❤️', region: 'sa' }, // Chile / Argentina
    { top: '26%', left: '76%', ringColor: '#ec4899', intentIcon: '✈️', region: 'eu' }, // España / Europa
    { top: '52%', left: '46%', ringColor: '#38bdf8', intentIcon: '💍', region: 'sa' }, // Venezuela
    { top: '42%', left: '24%', ringColor: '#a855f7', intentIcon: '❤️', region: 'na' }, // México
  ];

  // Safely map available real candidates to coordinates
  const mapPins = (candidates || [])
    .filter(c => c && c.id && c.photos && c.photos.length > 0)
    .map((candidate, idx) => {
      const pos = defaultPositions[idx % defaultPositions.length];
      return {
        candidate,
        top: pos.top,
        left: pos.left,
        size: idx % 3 === 0 ? 'xl' : idx % 2 === 0 ? 'lg' : 'md',
        ringColor: pos.ringColor,
        intentIcon: pos.intentIcon,
        flag: candidate.flagEmoji || '📍',
        region: pos.region,
      };
    })
    .filter(pin => {
      if (activeRegion === 'all') return true;
      return pin.region === activeRegion;
    });

  return (
    <div id="mapa-tab-container" className="relative w-full max-w-md mx-auto h-[calc(100vh-130px)] overflow-hidden bg-[#24a9e1] flex flex-col justify-between select-none">
      
      {/* Top Filter Chips */}
      <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-1.5 pointer-events-auto">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => { setActiveRegion('all'); handleResetZoom(); }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-md backdrop-blur-md ${
              activeRegion === 'all'
                ? 'bg-white text-slate-900 shadow-sky-900/20'
                : 'bg-white/80 text-slate-700 hover:bg-white'
            }`}
          >
            🌍 Todo el Mundo
          </button>
          <button
            onClick={() => { setActiveRegion('na'); setZoomLevel(1.4); setMapPan({ x: 30, y: 80 }); }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-md backdrop-blur-md ${
              activeRegion === 'na'
                ? 'bg-white text-slate-900 shadow-sky-900/20'
                : 'bg-white/80 text-slate-700 hover:bg-white'
            }`}
          >
            🗽 Norteamérica
          </button>
          <button
            onClick={() => { setActiveRegion('sa'); setZoomLevel(1.4); setMapPan({ x: 20, y: -60 }); }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-md backdrop-blur-md ${
              activeRegion === 'sa'
                ? 'bg-white text-slate-900 shadow-sky-900/20'
                : 'bg-white/80 text-slate-700 hover:bg-white'
            }`}
          >
            🌴 Sudamérica
          </button>
        </div>
      </div>

      {/* Floating Zoom & Pan Controls on right side */}
      <div className="absolute right-3 top-16 z-20 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-md text-slate-700 shadow-lg flex items-center justify-center active:scale-90 transition-transform font-bold hover:bg-white"
          title="Acercar mapa"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          onClick={handleZoomOut}
          className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-md text-slate-700 shadow-lg flex items-center justify-center active:scale-90 transition-transform font-bold hover:bg-white"
          title="Alejar mapa"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          onClick={handleResetZoom}
          className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-md text-slate-700 shadow-lg flex items-center justify-center active:scale-90 transition-transform font-bold hover:bg-white"
          title="Centrar mapa"
        >
          <Compass className="w-5 h-5 text-[#00AEF0]" />
        </button>
      </div>

      {/* Interactive Map Canvas Container */}
      <div
        className="relative w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
        onMouseDown={(e) => {
          setIsDragging(true);
          dragStartRef.current = { x: e.clientX - mapPan.x, y: e.clientY - mapPan.y };
        }}
        onMouseMove={(e) => {
          if (!isDragging) return;
          setMapPan({
            x: e.clientX - dragStartRef.current.x,
            y: e.clientY - dragStartRef.current.y,
          });
        }}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onTouchStart={(e) => {
          if (e.touches[0]) {
            setIsDragging(true);
            dragStartRef.current = { x: e.touches[0].clientX - mapPan.x, y: e.touches[0].clientY - mapPan.y };
          }
        }}
        onTouchMove={(e) => {
          if (!isDragging || !e.touches[0]) return;
          setMapPan({
            x: e.touches[0].clientX - dragStartRef.current.x,
            y: e.touches[0].clientY - dragStartRef.current.y,
          });
        }}
        onTouchEnd={() => setIsDragging(false)}
      >
        <motion.div
          animate={{ scale: zoomLevel, x: mapPan.x, y: mapPan.y }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          className="relative w-full h-full origin-center"
        >
          {/* Custom Stylized Realistic World Vector Map (Matching IMG_1292.png) */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1da1f2] via-[#2ba5e0] to-[#0284c7] opacity-95">
            {/* SVG Continents with lush green/lime gradients matching Bumpy map exactly */}
            <svg
              viewBox="0 0 800 1000"
              className="w-full h-full object-cover select-none pointer-events-none"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="landGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#86efac" />
                  <stop offset="50%" stopColor="#4ade80" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>
                <linearGradient id="arcticGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="100%" stopColor="#bae6fd" />
                </linearGradient>
                <filter id="landGlow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0284c7" floodOpacity="0.3"/>
                </filter>
              </defs>

              {/* Greenland & Arctic Ice */}
              <path
                d="M 320 40 Q 420 30 450 70 Q 480 120 420 150 Q 360 170 330 130 Z"
                fill="url(#arcticGradient)"
                filter="url(#landGlow)"
              />

              {/* North America (Canada & USA & Mexico) */}
              <path
                d="M 120 90 Q 240 70 340 100 Q 380 140 370 200 Q 330 240 360 290 Q 340 330 280 340 Q 230 360 210 420 Q 180 470 150 490 Q 120 440 100 370 Q 70 280 90 200 Q 80 140 120 90 Z"
                fill="url(#landGradient)"
                stroke="#15803d"
                strokeWidth="1.5"
                filter="url(#landGlow)"
              />

              {/* Central America Isthmus */}
              <path
                d="M 150 490 Q 190 510 240 540 Q 250 560 290 565 Q 260 580 220 550 Q 170 520 150 490 Z"
                fill="url(#landGradient)"
                stroke="#15803d"
                strokeWidth="1"
              />

              {/* Caribbean Islands */}
              <circle cx="280" cy="510" r="14" fill="#4ade80" />
              <circle cx="310" cy="525" r="9" fill="#4ade80" />
              <circle cx="345" cy="545" r="7" fill="#4ade80" />

              {/* South America */}
              <path
                d="M 280 570 Q 380 560 460 620 Q 480 690 420 780 Q 380 880 340 950 Q 310 970 300 930 Q 310 820 280 730 Q 240 650 280 570 Z"
                fill="url(#landGradient)"
                stroke="#15803d"
                strokeWidth="1.5"
                filter="url(#landGlow)"
              />

              {/* Europe & North Africa silhouette on the right */}
              <path
                d="M 580 120 Q 670 110 740 140 Q 770 190 730 240 Q 670 280 620 260 Q 560 230 580 170 Z"
                fill="url(#landGradient)"
                stroke="#15803d"
                strokeWidth="1.5"
                opacity="0.9"
              />
              <path
                d="M 580 270 Q 680 260 760 300 Q 770 380 710 440 Q 640 460 590 400 Q 560 330 580 270 Z"
                fill="url(#landGradient)"
                stroke="#15803d"
                strokeWidth="1.5"
                opacity="0.85"
              />

              {/* Geographic Labels matching IMG_1292.png typography */}
              <text x="210" y="240" fill="#991b1b" fontSize="22" fontWeight="900" letterSpacing="4" opacity="0.6">
                AMÉRICA
              </text>
              <text x="220" y="265" fill="#991b1b" fontSize="22" fontWeight="900" letterSpacing="4" opacity="0.6">
                DEL NORTE
              </text>

              <text x="560" y="440" fill="#0369a1" fontSize="18" fontWeight="700" letterSpacing="2" opacity="0.75">
                Océano
              </text>
              <text x="550" y="465" fill="#0369a1" fontSize="18" fontWeight="700" letterSpacing="2" opacity="0.75">
                Atlántico
              </text>
              <text x="570" y="490" fill="#0369a1" fontSize="18" fontWeight="700" letterSpacing="2" opacity="0.75">
                Norte
              </text>

              <text x="350" y="680" fill="#991b1b" fontSize="22" fontWeight="900" letterSpacing="4" opacity="0.6">
                AMÉRICA
              </text>
              <text x="360" y="705" fill="#991b1b" fontSize="22" fontWeight="900" letterSpacing="4" opacity="0.6">
                DEL SUR
              </text>

              {/* Equator & latitude subtle grid lines */}
              <line x1="0" y1="560" x2="800" y2="560" stroke="#ffffff" strokeWidth="1" strokeDasharray="6,6" opacity="0.3" />
              <line x1="0" y1="280" x2="800" y2="280" stroke="#ffffff" strokeWidth="1" strokeDasharray="6,6" opacity="0.25" />
              <line x1="0" y1="840" x2="800" y2="840" stroke="#ffffff" strokeWidth="1" strokeDasharray="6,6" opacity="0.25" />
            </svg>
          </div>

              {/* User's Own Location Pin if visible */}
          {userProfile.mapVisible && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{ top: '48%', left: '30%' }}
              className="absolute z-30 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
              onClick={() => showNotification(`Estás en ${userProfile.city || 'tu ubicación actual'}, visible en el mapa de Lovvi.`)}
            >
              <div className="relative flex items-center justify-center">
                {/* Glowing user pulsating wave rings */}
                <div className="absolute -inset-4 rounded-full bg-sky-400 opacity-40 animate-ping" />
                <div className="absolute -inset-2 rounded-full bg-[#00AEF0] opacity-60 animate-pulse" />
                
                {/* Avatar with blue glowing border */}
                <div className="w-14 h-14 rounded-full border-3 border-white shadow-2xl overflow-hidden relative z-10 bg-white">
                  <img
                    src={userProfile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                    alt={userProfile.name || 'Mi perfil'}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Country Flag Badge at bottom-left */}
                <span className="absolute -bottom-1 -left-1 z-20 text-lg rounded-full bg-white shadow-md w-6 h-6 flex items-center justify-center border border-slate-100">
                  {userProfile.flagEmoji || '📍'}
                </span>

                {/* "Tú" Badge */}
                <span className="absolute -top-2 bg-[#00AEF0] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md z-20 border border-white">
                  TÚ
                </span>
              </div>
            </motion.div>
          )}

          {/* Dynamic Match Profile Pins across the world */}
          {mapPins.map((pin, idx) => {
            const isSelected = selectedCandidate?.id === pin.candidate.id;
            const sizeClass = pin.size === 'xl' ? 'w-16 h-16' : pin.size === 'lg' ? 'w-14 h-14' : 'w-12 h-12';

            return (
              <motion.div
                key={idx}
                style={{ top: pin.top, left: pin.left }}
                className="absolute z-20 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                whileHover={{ scale: 1.15, zIndex: 40 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCandidate(pin.candidate)}
              >
                <div className="relative flex items-center justify-center">
                  
                  {/* Concentric Glowing Color Rings exactly like screenshot */}
                  <div
                    className="absolute -inset-2.5 rounded-full opacity-60 animate-pulse pointer-events-none"
                    style={{ backgroundColor: pin.ringColor }}
                  />
                  <div
                    className="absolute -inset-1 rounded-full border-2 border-white/80 pointer-events-none"
                    style={{ borderColor: pin.ringColor }}
                  />

                  {/* Multi-person cluster effect if secondary candidate exists */}
                  {pin.secondaryCandidate && (
                    <div className="absolute -right-5 top-0 w-11 h-11 rounded-full border-2 border-white shadow-lg overflow-hidden z-0 opacity-90">
                      <img
                        src={pin.secondaryCandidate.photos[0]}
                        alt={pin.secondaryCandidate.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute -bottom-1 -left-1 text-xs rounded-full bg-white shadow-sm w-4 h-4 flex items-center justify-center">
                        {pin.secondaryCandidate.flagEmoji}
                      </span>
                    </div>
                  )}

                  {/* Avatar Container */}
                  <div className={`${sizeClass} rounded-full border-2 border-white shadow-2xl overflow-hidden relative z-10 bg-slate-800`}>
                    <img
                      src={pin.candidate.photos[0]}
                      alt={pin.candidate.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Flag circle overlapping bottom-left */}
                  <div className="absolute -bottom-1.5 -left-1.5 z-20 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-sm border border-slate-100">
                    <span>{pin.flag}</span>
                    {pin.candidate.verified && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#00AEF0] rounded-full border border-white flex items-center justify-center">
                        <Check className="w-1.5 h-1.5 text-white stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Intent / Interaction Icon badge overlapping top-right */}
                  {pin.intentIcon && (
                    <div className="absolute -top-1.5 -right-1.5 z-20 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-slate-100">
                      <span>{pin.intentIcon}</span>
                    </div>
                  )}

                  {/* Tooltip Label on hover */}
                  <div className="absolute -bottom-7 bg-slate-900/90 backdrop-blur-md text-white text-[11px] font-bold px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 shadow-lg pointer-events-none">
                    {pin.candidate.name}, {pin.candidate.age}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Floating Bottom Action Banner matching IMG_1292.png */}
      <div className="relative z-30 px-5 pb-6 pt-2 w-full flex flex-col items-center">
        <button
          id="btn-map-visibility-toggle"
          onClick={toggleMapVisibility}
          className={`w-full py-3.5 px-6 rounded-2xl font-bold text-base shadow-xl flex items-center justify-center gap-2.5 active:scale-95 transition-all backdrop-blur-md border ${
            userProfile.mapVisible
              ? 'bg-[#00AEF0] text-white border-sky-300 shadow-sky-900/30'
              : 'bg-white/95 text-slate-800 border-white shadow-slate-900/20'
          }`}
        >
          {userProfile.mapVisible ? (
            <>
              <Eye className="w-5 h-5" />
              <span>Visible en el mapa</span>
            </>
          ) : (
            <>
              <EyeOff className="w-5 h-5 text-slate-500" />
              <span>Mostrarme en el mapa</span>
            </>
          )}
        </button>

        {/* Legal note matching screenshot */}
        <div className="flex items-center justify-center gap-2 mt-2 text-[11px] text-white/80 font-medium">
          <span> Mapas</span>
          <span>•</span>
          <span className="underline cursor-pointer hover:text-white">Aviso legal</span>
        </div>
      </div>

      {/* Toast Notification Banner */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-14 inset-x-4 z-40 bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl border border-white/20 text-center"
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Match Card Modal from Map */}
      <AnimatePresence>
        {selectedCandidate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-3 sm:p-4"
            onClick={() => setSelectedCandidate(null)}
          >
            <motion.div
              initial={{ y: 80, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 80, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 border border-slate-100"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={selectedCandidate.photos[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                      alt={selectedCandidate.name}
                      className="w-16 h-16 rounded-2xl object-cover shadow-md"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute -bottom-1 -left-1 text-lg rounded-full bg-white shadow-sm w-6 h-6 flex items-center justify-center">
                      {selectedCandidate.flagEmoji || '📍'}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-lg text-slate-900">
                        {selectedCandidate.name}, {selectedCandidate.age}
                      </h3>
                      {selectedCandidate.verified && (
                        <ShieldCheck className="w-4 h-4 text-[#00AEF0]" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#00AEF0]" />
                      {selectedCandidate.city || 'Ubicación oculta'} • a {selectedCandidate.distanceKm || 5} km
                    </p>
                    {selectedCandidate.intent && (
                      <span className="inline-block mt-1 bg-rose-50 text-[#FF3B6F] text-[11px] font-semibold px-2 py-0.5 rounded-full">
                        {selectedCandidate.intent}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedCandidate(null)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {selectedCandidate.bio && (
                <p className="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-2.5 rounded-xl">
                  "{selectedCandidate.bio}"
                </p>
              )}

              {/* Action Buttons inside map popup */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => {
                    onWaveCandidate(selectedCandidate);
                    showNotification(`¡Le enviaste un saludo 👋 a ${selectedCandidate.name}!`);
                    setSelectedCandidate(null);
                  }}
                  className="p-3 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100 active:scale-95 transition-all text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Saludar"
                >
                  <span className="text-lg">👋</span>
                </button>

                <button
                  onClick={() => {
                    onLikeCandidate(selectedCandidate);
                    showNotification(`¡Le diste Me Gusta ❤️ a ${selectedCandidate.name}!`);
                    setSelectedCandidate(null);
                  }}
                  className="flex-1 py-3 bg-rose-50 text-[#FF3B6F] font-bold rounded-xl hover:bg-rose-100 active:scale-95 transition-all text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-[#FF3B6F]" />
                  Dar Like
                </button>

                <button
                  onClick={() => {
                    onSelectCandidateForChat(selectedCandidate);
                    setSelectedCandidate(null);
                  }}
                  className="flex-1 py-3 bg-[#00AEF0] text-white font-bold rounded-xl shadow-md shadow-sky-200 hover:bg-sky-500 active:scale-95 transition-all text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chatear
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
