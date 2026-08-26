import React from 'react';
import { motion } from 'motion/react';
import { Camera, ChevronRight, Heart, Rocket, ShieldCheck, Check, Sparkles, Plus, Edit3, Award, Star, LogIn, LogOut, Shield } from 'lucide-react';
import { UserProfile } from '../../types';

interface PerfilTabProps {
  userProfile: UserProfile;
  onOpenEditProfile: () => void;
  onOpenGold: () => void;
  onOpenBoost: () => void;
  onOpenAuth?: () => void;
  onOpenAdmin?: () => void;
  onLogout?: () => void;
  isAuthenticated?: boolean;
}

export const PerfilTab: React.FC<PerfilTabProps> = ({
  userProfile,
  onOpenEditProfile,
  onOpenGold,
  onOpenBoost,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
  isAuthenticated = true,
}) => {
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (userProfile.completionPercentage / 100) * circumference;

  return (
    <div id="perfil-tab-container" className="relative w-full max-w-md mx-auto pb-28 px-4 pt-2 min-h-screen bg-[#fafaf9] space-y-4">
      
      {/* Top Account Action Bar */}
      <div className="flex items-center justify-between px-1">
        <button
          onClick={onOpenAdmin}
          className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-2xl border border-purple-200 transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Panel Admin</span>
        </button>

        {isAuthenticated ? (
          <button
            onClick={onLogout}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-2xl border border-rose-200 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar Sesión</span>
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-[#00AEF0] text-xs font-bold rounded-2xl border border-sky-200 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Iniciar Sesión / Registro</span>
          </button>
        )}
      </div>

      {/* Big Circular Profile Photo with Progress Ring matching IMG_1291.png */}
      <div className="flex flex-col items-center pt-1">
        <div className="relative w-52 h-52 flex items-center justify-center">
          
          {/* Circular SVG Progress Ring */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            {/* Background ring */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="#e2e8f0"
              strokeWidth="6"
              fill="transparent"
            />
            {/* Progress Cyan Ring */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="#00AEF0"
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Profile Picture inside circular ring */}
          <div className="absolute inset-3 rounded-full overflow-hidden shadow-xl border-4 border-white">
            <img
              src={userProfile.avatarUrl}
              alt={userProfile.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Percentage badge pill at bottom overlapping ring */}
          <div className="absolute -bottom-2 z-10 bg-[#00AEF0] text-white text-xs font-black px-3.5 py-1 rounded-full shadow-md border-2 border-white flex items-center gap-1">
            <span>{userProfile.completionPercentage}%</span>
          </div>
        </div>

        {/* Name, Age, Flag & Verified Badge */}
        <div className="flex items-center gap-2 mt-4">
          <span className="text-2xl">{userProfile.flagEmoji}</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {userProfile.name}, {userProfile.age}
          </h1>
          {userProfile.verified && (
            <span className="w-5 h-5 bg-[#00AEF0] text-white rounded-full flex items-center justify-center shadow-xs">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          {userProfile.city}, {userProfile.country} • {userProfile.job}
        </p>
      </div>

      {/* Action Card: "Añade tus fotos para aumentar las posibilidades" matching IMG_1291.png */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={onOpenEditProfile}
        className="bg-slate-100/90 hover:bg-slate-200/80 p-3.5 rounded-2xl flex items-center justify-between cursor-pointer border border-slate-200/60 shadow-xs transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#00AEF0] flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-700 leading-snug">
            Añade tus fotos para aumentar las posibilidades de tener nuevos Lovvis
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0 ml-2" />
      </motion.div>

      {/* Golden VIP Card: "Descubre quién vio tu perfil" matching IMG_1291.png */}
      <div className="relative bg-white rounded-3xl p-5 pt-6 shadow-md border border-amber-200/80 text-center space-y-3">
        {/* Heart icon in top yellow notch */}
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center shadow-md border-2 border-white">
          <Heart className="w-4 h-4 fill-slate-900 text-slate-900" />
        </div>

        {/* 3 Blurred Overlapping Avatars */}
        <div className="flex justify-center -space-x-3 pt-1">
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-400 to-rose-400 blur-xs border-2 border-white shadow-sm overflow-hidden" />
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-sky-400 to-amber-400 blur-xs border-2 border-white shadow-sm overflow-hidden" />
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-rose-400 to-indigo-400 blur-xs border-2 border-white shadow-sm overflow-hidden" />
        </div>

        {/* Text Details */}
        <div>
          <h3 className="text-sm font-black text-slate-900">
            Descubre quién vio tu perfil.
          </h3>
          <p className="text-xs font-bold text-slate-500 mt-0.5">
            Ya son 726 personas.
          </p>
        </div>

        {/* Pagination Dots */}
        <div className="flex justify-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
        </div>

        {/* Big Yellow Button: "Pásate a Gold" */}
        <button
          onClick={onOpenGold}
          className="w-full py-3.5 bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#D97706] text-slate-950 font-black text-sm rounded-2xl shadow-lg hover:brightness-105 active:scale-95 transition-all border border-amber-300 cursor-pointer"
        >
          Pásate a Gold
        </button>
      </div>

      {/* 2 Big Stat Tiles: Likes 0 & Boosts 0 matching IMG_1291.png */}
      <div className="grid grid-cols-2 gap-3">
        {/* Left Tile: Likes */}
        <motion.div
          whileTap={{ scale: 0.97 }}
          onClick={onOpenGold}
          className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center cursor-pointer"
        >
          <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center text-white shadow-md mb-2">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <span className="text-xs font-bold text-slate-600">
            Likes <span className="text-slate-900 font-black">{userProfile.likesCount}</span>
          </span>
        </motion.div>

        {/* Right Tile: Boosts */}
        <motion.div
          whileTap={{ scale: 0.97 }}
          onClick={onOpenBoost}
          className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center cursor-pointer"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-md mb-2">
            <Rocket className="w-6 h-6 transform -rotate-45" />
          </div>
          <span className="text-xs font-bold text-slate-600">
            Boosts <span className="text-slate-900 font-black">{userProfile.boostsCount}</span>
          </span>
        </motion.div>
      </div>

      {/* User Info Overview & Tags */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-800">Sobre ti</h3>
          <button onClick={onOpenEditProfile} className="text-xs text-[#00AEF0] font-bold flex items-center gap-1 cursor-pointer">
            <Edit3 className="w-3.5 h-3.5" />
            Editar
          </button>
        </div>
        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl leading-relaxed">
          {userProfile.bio}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {userProfile.interests.map((tag, idx) => (
            <span key={idx} className="bg-sky-50 text-[#00AEF0] text-xs font-bold px-2.5 py-1 rounded-full border border-sky-100">
              {tag}
            </span>
          ))}
        </div>
      </div>

    </div>
  );
};

