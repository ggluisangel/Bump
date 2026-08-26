import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, Check, Heart, Eye, RotateCcw, Zap, Shield, Crown } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GoldUpgradeModalProps {
  onClose: () => void;
  onUpgradeSuccess: () => void;
}

export const GoldUpgradeModal: React.FC<GoldUpgradeModalProps> = ({
  onClose,
  onUpgradeSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'1month' | '6months' | '12months'>('6months');

  const handleSubscribe = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FBBF24', '#F59E0B', '#00AEF0', '#FF3B6F'],
    });
    onUpgradeSuccess();
    onClose();
  };

  const perks = [
    { icon: <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />, text: 'Descubre a quién le gustas sin límites' },
    { icon: <Eye className="w-5 h-5 text-[#00AEF0]" />, text: 'Mira quién visitó tu perfil' },
    { icon: <RotateCcw className="w-5 h-5 text-amber-500" />, text: 'Deshacer pases ilimitados' },
    { icon: <Zap className="w-5 h-5 text-emerald-500" />, text: '1 Boost gratis cada semana' },
    { icon: <Crown className="w-5 h-5 text-amber-500 fill-amber-400" />, text: 'Insignia dorada VIP en tu perfil' },
  ];

  return (
    <div id="gold-upgrade-modal" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative border border-amber-200"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with Gold Badge */}
        <div className="text-center pt-2 pb-4">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-400 to-amber-200 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-3">
            <Crown className="w-9 h-9 text-slate-950 fill-slate-950" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-1.5">
            <span>Lovvi</span>
            <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-transparent bg-clip-text">GOLD VIP</span>
          </h2>
          <p className="text-xs font-semibold text-slate-500 mt-1 max-w-xs mx-auto">
            Disfruta de la experiencia completa y conecta con personas de todo el mundo sin restricciones.
          </p>
        </div>

        {/* Perks list */}
        <div className="space-y-2.5 bg-amber-50/60 p-4 rounded-2xl border border-amber-100 mb-5">
          {perks.map((perk, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center shrink-0">
                {perk.icon}
              </div>
              <span className="text-xs font-bold text-slate-800">{perk.text}</span>
            </div>
          ))}
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <div
            onClick={() => setSelectedPlan('1month')}
            className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition-all ${
              selectedPlan === '1month'
                ? 'border-amber-400 bg-amber-50/50 shadow-sm'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <span className="text-xs text-slate-500 font-bold block">1 Mes</span>
            <span className="text-lg font-black text-slate-900 block mt-1">$9.99</span>
            <span className="text-[10px] text-slate-400 font-medium">/mes</span>
          </div>

          <div
            onClick={() => setSelectedPlan('6months')}
            className={`relative p-3 rounded-2xl border-2 text-center cursor-pointer transition-all ${
              selectedPlan === '6months'
                ? 'border-amber-500 bg-amber-50/80 shadow-md ring-2 ring-amber-300/50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs whitespace-nowrap">
              POPULAR
            </span>
            <span className="text-xs text-slate-700 font-bold block">6 Meses</span>
            <span className="text-lg font-black text-slate-900 block mt-1">$5.99</span>
            <span className="text-[10px] text-emerald-600 font-bold">Ahorra 40%</span>
          </div>

          <div
            onClick={() => setSelectedPlan('12months')}
            className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition-all ${
              selectedPlan === '12months'
                ? 'border-amber-400 bg-amber-50/50 shadow-sm'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <span className="text-xs text-slate-500 font-bold block">12 Meses</span>
            <span className="text-lg font-black text-slate-900 block mt-1">$3.99</span>
            <span className="text-[10px] text-emerald-600 font-bold">Ahorra 60%</span>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleSubscribe}
          className="w-full py-4 bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#D97706] text-slate-950 font-black text-base rounded-2xl shadow-xl hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5 fill-slate-950" />
          <span>Activar Lovvi Gold</span>
        </button>

        <p className="text-[11px] text-slate-400 text-center mt-3">
          Prueba gratuita por 3 días. Cancela en cualquier momento sin compromiso.
        </p>
      </motion.div>
    </div>
  );
};
