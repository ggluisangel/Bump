import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, Heart, Sparkles, X, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { MatchCandidate, UserProfile } from '../../types';

interface MatchCelebrationModalProps {
  candidate: MatchCandidate;
  userProfile: UserProfile;
  onClose: () => void;
  onStartChat: (candidate: MatchCandidate) => void;
}

export const MatchCelebrationModal: React.FC<MatchCelebrationModalProps> = ({
  candidate,
  userProfile,
  onClose,
  onStartChat,
}) => {
  useEffect(() => {
    // Fire festive match celebration confetti
    confetti({
      particleCount: 100,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#FF3B6F', '#00AEF0', '#FBBF24', '#ffffff'],
    });
  }, []);

  return (
    <div id="match-celebration-modal" className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="w-full max-w-sm text-center text-white space-y-6"
      >
        {/* Celebration Title */}
        <div className="space-y-1">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.1 }}
            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-rose-500 to-[#FF3B6F] px-4 py-1 rounded-full text-xs font-black tracking-wider uppercase shadow-lg mb-2"
          >
            <Sparkles className="w-4 h-4" />
            ¡Es un Lovvi Match!
          </motion.div>

          <h1 className="text-4xl font-black tracking-tight drop-shadow-md">
            ¡Se gustan mutuamente!
          </h1>
          <p className="text-sm text-white/80 font-medium">
            Tú y {candidate.name} tienen ganas de conocerse
          </p>
        </div>

        {/* Overlapping Heart Match Avatars */}
        <div className="relative flex justify-center items-center py-4">
          {/* Heart icon badge in middle */}
          <div className="absolute z-20 w-14 h-14 bg-white rounded-full flex items-center justify-center text-[#FF3B6F] shadow-2xl animate-bounce">
            <Heart className="w-8 h-8 fill-[#FF3B6F]" />
          </div>

          {/* User avatar */}
          <div className="w-28 h-28 rounded-full border-4 border-white shadow-2xl overflow-hidden transform -translate-x-4">
            <img
              src={userProfile.avatarUrl}
              alt="user"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Candidate avatar */}
          <div className="w-28 h-28 rounded-full border-4 border-white shadow-2xl overflow-hidden transform translate-x-4">
            <img
              src={candidate.photos[0]}
              alt={candidate.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          <button
            onClick={() => onStartChat(candidate)}
            className="w-full py-4 bg-gradient-to-r from-[#00AEF0] to-sky-500 text-white font-black text-base rounded-2xl shadow-xl hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Enviar mensaje a {candidate.name}</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-3.5 bg-white/15 hover:bg-white/20 text-white font-bold text-sm rounded-2xl backdrop-blur-md active:scale-95 transition-all"
          >
            Seguir explorando
          </button>
        </div>
      </motion.div>
    </div>
  );
};
