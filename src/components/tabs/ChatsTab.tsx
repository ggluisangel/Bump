import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SlidersHorizontal, Star, ShieldCheck, Check, Sparkles, ChevronRight, Search } from 'lucide-react';
import { ChatConversation, MatchCandidate } from '../../types';

interface ChatsTabProps {
  conversations: ChatConversation[];
  newBumpsCandidates: MatchCandidate[];
  onOpenConversation: (conversation: ChatConversation) => void;
  onOpenCandidateChat: (candidate: MatchCandidate) => void;
  onOpenGold: () => void;
  onToggleFavorite: (chatId: string) => void;
}

export const ChatsTab: React.FC<ChatsTabProps> = ({
  conversations,
  newBumpsCandidates,
  onOpenConversation,
  onOpenCandidateChat,
  onOpenGold,
  onToggleFavorite,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOnlyUnread, setFilterOnlyUnread] = useState(false);

  const filteredChats = conversations.filter(chat => {
    const matchesName = chat.partner.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterOnlyUnread) return matchesName && chat.unreadCount > 0;
    return matchesName;
  });

  return (
    <div id="chats-tab-container" className="relative w-full max-w-md mx-auto pb-24 min-h-screen bg-white">
      
      {/* Top Golden VIP Banner matching IMG_1290.png */}
      <div className="p-3 pt-2">
        <motion.div
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenGold}
          className="bg-gradient-to-r from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D] p-3.5 rounded-3xl shadow-sm border border-amber-200/60 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            {/* Blurred Glowing Avatar Circle with notification dot */}
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-rose-400 p-0.5 shadow-md">
                <div className="w-full h-full rounded-full overflow-hidden bg-amber-100 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-rose-400 blur-md" />
                </div>
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#FF3B6F] rounded-full border-2 border-white animate-pulse" />
            </div>

            <div className="space-y-0.5">
              <h3 className="font-black text-slate-900 text-sm leading-tight flex items-center gap-1.5">
                <span>Descubre quién te dio like.</span>
                <span className="text-[#00AEF0] font-black">Ya son 99+</span>
              </h3>
              <p className="text-xs font-semibold text-slate-700/80">
                No te pierdas tus Lovvis
              </p>
            </div>
          </div>

          <ChevronRight className="w-5 h-5 text-slate-800 shrink-0" />
        </motion.div>
      </div>

      {/* Horizontal Carousel: "Nuevos Lovvis / Nuevos Bumps" matching IMG_1290.png */}
      <div className="px-4 pt-2 pb-3">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xl font-black tracking-tight text-[#00AEF0] flex items-center gap-1.5">
            <span>Nuevos Lovvis</span>
          </h2>
          <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {newBumpsCandidates.length}
          </span>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
          {newBumpsCandidates.map((candidate) => (
            <motion.div
              key={candidate.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenCandidateChat(candidate)}
              className="flex flex-col items-center cursor-pointer group shrink-0"
            >
              {/* Vertical Card Avatar */}
              <div className="relative w-20 h-28 rounded-2xl overflow-hidden shadow-md bg-slate-800 border-2 border-white group-hover:border-[#00AEF0] transition-all">
                <img
                  src={candidate.photos[0]}
                  alt={candidate.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />

                {/* Country Flag Circle overlapping bottom-left corner */}
                <div className="absolute bottom-1.5 left-1.5 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center text-xs border border-slate-100">
                  <span>{candidate.flagEmoji}</span>
                </div>

                {/* Online / Unread indicator dot in top-right or bottom-right */}
                {candidate.online ? (
                  <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                ) : (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#FF3B6F] rounded-full border-2 border-white animate-pulse" />
                )}
              </div>

              {/* Name + Verified Camera badge below */}
              <div className="flex items-center gap-1 mt-1.5 max-w-[80px] justify-center">
                <span className="text-xs font-bold text-slate-800 truncate">
                  {candidate.name}
                </span>
                {candidate.verified && (
                  <span className="w-3.5 h-3.5 bg-[#00AEF0] text-white rounded-full flex items-center justify-center text-[8px] shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Section: "Chats (Todos)" matching IMG_1290.png */}
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <h2 className="text-xl font-black tracking-tight text-[#00AEF0]">
              Chats
            </h2>
            <span className="text-slate-400 font-bold text-base">
              (Todos)
            </span>
          </div>

          <button
            onClick={() => setFilterOnlyUnread(!filterOnlyUnread)}
            className={`p-2 rounded-full active:scale-90 transition-all ${
              filterOnlyUnread ? 'bg-sky-100 text-[#00AEF0]' : 'text-slate-700 hover:bg-slate-100'
            }`}
            title="Filtrar no leídos"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Filter */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en tus conversaciones..."
            className="w-full bg-slate-100 rounded-2xl pl-10 pr-4 py-2 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-[#00AEF0]"
          />
        </div>

        {/* Chat Conversation List */}
        <div className="divide-y divide-slate-100">
          {filteredChats.map((chat) => (
            <motion.div
              key={chat.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => onOpenConversation(chat)}
              className="py-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 rounded-2xl px-2 -mx-2 transition-colors"
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                {/* Avatar with Country Flag Badge attached at bottom-left corner */}
                <div className="relative shrink-0">
                  <img
                    src={chat.partner.photos[0]}
                    alt={chat.partner.name}
                    className="w-14 h-14 rounded-full object-cover shadow-sm border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Circular Country Flag attached */}
                  <span className="absolute -bottom-1 -left-1 text-sm rounded-full bg-white shadow-md w-5 h-5 flex items-center justify-center border border-slate-100">
                    {chat.partner.flagEmoji}
                  </span>

                  {/* Online green indicator dot */}
                  {chat.partner.online && (
                    <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
                  )}
                </div>

                {/* Chat Partner Name & Snippet */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 text-base truncate">
                      {chat.partner.name}
                    </span>
                    {chat.partner.verified && (
                      <span className="w-4 h-4 bg-[#00AEF0] text-white rounded-full flex items-center justify-center text-[9px] shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                    {chat.lastMessage}
                  </p>
                </div>
              </div>

              {/* Right Side: Unread Dot and Star */}
              <div className="flex flex-col items-end gap-1.5 ml-2 shrink-0">
                {chat.unreadCount > 0 && (
                  <span className="w-2.5 h-2.5 bg-[#FF3B6F] rounded-full shadow-xs animate-pulse" />
                )}
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(chat.id);
                  }}
                  className="p-1 text-slate-300 hover:text-amber-400 active:scale-90 transition-transform"
                  title="Favorito"
                >
                  <Star className={`w-4 h-4 ${chat.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
