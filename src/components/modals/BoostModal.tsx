import React from 'react';
import { motion } from 'motion/react';
import { X, Rocket, Zap, Clock, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface BoostModalProps {
  onClose: () => void;
  onActivateBoost: () => void;
  boostActive: boolean;
}

export const BoostModal: React.FC<BoostModalProps> = ({
  onClose,
  onActivateBoost,
  boostActive,
}) => {
  const handleBoost = () => {
    confetti({
      particleCount: 60,
      spread: 60,
      colors: ['#10B981', '#00AEF0', '#FBBF24'],
    });
    onActivateBoost();
    onClose();
  };

  return (
    <div id="boost-modal" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl relative text-center space-y-4"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl">
          <Rocket className="w-9 h-9 transform -rotate-45" />
        </div>

        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {boostActive ? '¡Boost Activo en tu Perfil!' : 'Impulsa tu Perfil con Boost'}
          </h2>
          <p className="text-xs font-semibold text-slate-500 mt-1 max-w-xs mx-auto">
            {boostActive
              ? 'Tu perfil está siendo mostrado a 10x más personas en tu área y en el mapa mundial.'
              : 'Multiplica por 10 tus visualizaciones y obtén nuevos Lovvis al instante durante 30 minutos.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 py-2">
          <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 flex flex-col items-center">
            <Zap className="w-5 h-5 text-emerald-600 mb-1" />
            <span className="text-xs font-black text-emerald-950">10x Visibilidad</span>
            <span className="text-[10px] text-emerald-700">Prioridad máxima</span>
          </div>
          <div className="bg-sky-50 p-3 rounded-2xl border border-sky-100 flex flex-col items-center">
            <Clock className="w-5 h-5 text-[#00AEF0] mb-1" />
            <span className="text-xs font-black text-sky-950">30 Minutos</span>
            <span className="text-[10px] text-sky-700">Duración garantizada</span>
          </div>
        </div>

        <button
          onClick={handleBoost}
          className={`w-full py-4 rounded-2xl font-black text-base shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ${
            boostActive
              ? 'bg-slate-100 text-slate-700'
              : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-200'
          }`}
        >
          <Rocket className="w-5 h-5" />
          <span>{boostActive ? 'Boost ya está activo' : 'Activar Boost Ahora'}</span>
        </button>
      </motion.div>
    </div>
  );
};
