import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Send, Heart, Sparkles, ShieldCheck } from 'lucide-react';
import { MatchCandidate } from '../../types';

interface DirectMessageModalProps {
  candidate: MatchCandidate;
  onClose: () => void;
  onSendDirectMessage: (candidate: MatchCandidate, message: string) => void;
}

export const DirectMessageModal: React.FC<DirectMessageModalProps> = ({
  candidate,
  onClose,
  onSendDirectMessage,
}) => {
  const [message, setMessage] = useState('');

  const quickStarters = [
    `¡Hola ${candidate.name}! Me encantó tu foto de ${candidate.city} ✨`,
    `¿Cómo estás? Vi que te gusta ${candidate.interests[0] || 'viajar'} ☕`,
    `¡Hola! Tu perfil me pareció genial, ¿qué planes tienes hoy? 👋`,
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    onSendDirectMessage(candidate, message.trim());
    onClose();
  };

  return (
    <div id="direct-message-modal" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl relative space-y-4"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with target user avatar */}
        <div className="flex items-center gap-3 pt-1">
          <div className="relative">
            <img
              src={candidate.photos[0]}
              alt={candidate.name}
              className="w-14 h-14 rounded-2xl object-cover shadow-sm"
              referrerPolicy="no-referrer"
            />
            <span className="absolute -bottom-1 -left-1 text-xs rounded-full bg-white shadow-xs w-4 h-4 flex items-center justify-center">
              {candidate.flagEmoji}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-base text-slate-900">
                Mensaje directo a {candidate.name}
              </h3>
              {candidate.verified && (
                <ShieldCheck className="w-4 h-4 text-[#00AEF0]" />
              )}
            </div>
            <p className="text-xs text-slate-500">{candidate.city} • {candidate.intent}</p>
          </div>
        </div>

        {/* Quick Starters */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#00AEF0]" />
            Respuestas rápidas
          </label>
          <div className="flex flex-col gap-1.5">
            {quickStarters.map((starter, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMessage(starter)}
                className="bg-slate-50 hover:bg-sky-50 border border-slate-100 text-slate-700 text-xs p-2 rounded-xl text-left transition-colors truncate"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>

        {/* Message Input Form */}
        <form onSubmit={handleSend} className="space-y-3 pt-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder={`Escribe algo agradable para ${candidate.name}...`}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-800 outline-none focus:border-[#00AEF0] focus:bg-white resize-none"
          />

          <button
            type="submit"
            disabled={!message.trim()}
            className="w-full py-3.5 bg-gradient-to-r from-[#00AEF0] to-sky-500 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-lg shadow-sky-200 hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Enviar mensaje directo</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
