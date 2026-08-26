import React from 'react';
import { Rocket, SlidersHorizontal, Settings, Edit3, Star } from 'lucide-react';
import { TabType } from '../types';
import { LovviLogo } from './LovviLogo';

interface HeaderProps {
  activeTab: TabType;
  onOpenBoost: () => void;
  onOpenFilters: () => void;
  onOpenSettings: () => void;
  onOpenEditProfile: () => void;
  onOpenGold: () => void;
  boostActive?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenBoost,
  onOpenFilters,
  onOpenSettings,
  onOpenEditProfile,
  onOpenGold,
  boostActive = false,
}) => {
  // Likes tab has its own dedicated golden gradient banner
  if (activeTab === 'likes') {
    return null;
  }

  return (
    <header id="lovvi-top-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between border-b border-slate-100 max-w-md mx-auto">
      {/* Left Action Button */}
      <div className="w-10 flex items-center justify-start">
        {activeTab === 'perfil' ? (
          <button
            id="btn-header-settings"
            onClick={onOpenSettings}
            className="p-2 text-slate-700 hover:text-slate-900 active:scale-90 transition-transform rounded-full hover:bg-slate-100"
            title="Configuración"
          >
            <Settings className="w-6 h-6" />
          </button>
        ) : activeTab === 'chats' ? (
          <div className="w-6" />
        ) : (
          <button
            id="btn-header-boost"
            onClick={onOpenBoost}
            className={`p-2 rounded-full active:scale-90 transition-all ${
              boostActive
                ? 'bg-amber-100 text-amber-600 shadow-sm animate-pulse'
                : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Boost de Perfil"
          >
            <div className="relative">
              <Rocket className="w-6 h-6 transform -rotate-45" />
              {boostActive && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full" />
              )}
            </div>
          </button>
        )}
      </div>

      {/* Center Logo */}
      <div className="flex-1 flex justify-center items-center">
        <LovviLogo size="md" />
      </div>

      {/* Right Action Button */}
      <div className="w-10 flex items-center justify-end">
        {activeTab === 'perfil' ? (
          <button
            id="btn-header-edit"
            onClick={onOpenEditProfile}
            className="p-2 text-slate-700 hover:text-slate-900 active:scale-90 transition-transform rounded-full hover:bg-slate-100"
            title="Editar Perfil"
          >
            <Edit3 className="w-6 h-6" />
          </button>
        ) : activeTab === 'chats' ? (
          <button
            id="btn-header-gold-star"
            onClick={onOpenGold}
            className="p-2 text-amber-500 hover:text-amber-600 active:scale-90 transition-transform rounded-full hover:bg-amber-50"
            title="Lovvi Gold VIP"
          >
            <div className="relative flex items-center justify-center">
              <Star className="w-7 h-7 fill-amber-400 text-amber-500" />
              <span className="absolute w-2 h-2 bg-rose-500 rounded-full top-0 right-0 border border-white" />
            </div>
          </button>
        ) : (
          <button
            id="btn-header-filters"
            onClick={onOpenFilters}
            className="p-2 text-slate-700 hover:text-slate-900 active:scale-90 transition-transform rounded-full hover:bg-slate-100"
            title="Filtros de búsqueda"
          >
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        )}
      </div>
    </header>
  );
};
