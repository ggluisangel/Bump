import React from 'react';
import { User, Globe, Layers, Heart, MessageCircle } from 'lucide-react';
import { TabType } from '../types';

interface BottomNavProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  likesBadge?: number;
  chatsBadge?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  likesBadge = 99,
  chatsBadge = 3,
}) => {
  const tabs: { id: TabType; label: string; icon: React.ReactNode; badgeDot?: boolean }[] = [
    {
      id: 'perfil',
      label: 'Perfil',
      icon: <User className="w-6 h-6" />,
    },
    {
      id: 'mapa',
      label: 'Mapa',
      icon: <Globe className="w-6 h-6" />,
    },
    {
      id: 'personas',
      label: 'Personas',
      icon: <Layers className="w-6 h-6" />,
    },
    {
      id: 'likes',
      label: 'Likes',
      icon: <Heart className="w-6 h-6" />,
      badgeDot: (likesBadge || 0) > 0,
    },
    {
      id: 'chats',
      label: 'Chats',
      icon: <MessageCircle className="w-6 h-6" />,
      badgeDot: (chatsBadge || 0) > 0,
    },
  ];

  return (
    <nav id="lovvi-bottom-navigation" className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] max-w-md mx-auto">
      <div className="flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className="relative flex flex-col items-center justify-center flex-1 py-1 transition-all duration-200 active:scale-95 group focus:outline-none"
            >
              <div className="relative">
                <span
                  className={`transition-colors duration-200 ${
                    isActive ? 'text-slate-900 stroke-[2.5]' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                >
                  {tab.icon}
                </span>

                {/* Red/Pink notification badge dot */}
                {tab.badgeDot && (
                  <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 bg-[#FF3B6F] rounded-full border-2 border-white shadow-sm animate-pulse" />
                )}
              </div>

              <span
                className={`text-[11px] mt-1 font-medium tracking-tight transition-colors duration-200 ${
                  isActive ? 'text-slate-900 font-semibold' : 'text-slate-400'
                }`}
              >
                {tab.label}
              </span>

              {/* Active subtle pill indicator bar */}
              {isActive && (
                <span className="absolute -bottom-1 w-5 h-1 bg-slate-900 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
      {/* iOS Home indicator bar spacer */}
      <div className="w-32 h-1 bg-slate-900/40 rounded-full mx-auto mb-1.5" />
    </nav>
  );
};
