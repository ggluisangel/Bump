import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, SlidersHorizontal, MapPin, Check, Globe, Heart } from 'lucide-react';
import { FilterSettings } from '../../types';

interface FiltersModalProps {
  filters: FilterSettings;
  onClose: () => void;
  onApplyFilters: (filters: FilterSettings) => void;
}

export const FiltersModal: React.FC<FiltersModalProps> = ({
  filters,
  onClose,
  onApplyFilters,
}) => {
  const [localFilters, setLocalFilters] = useState<FilterSettings>(filters);

  const intentOptions = [
    { label: 'Cualquiera', icon: '✨' },
    { label: 'Tener una relación', icon: '❤️' },
    { label: 'Matrimonio', icon: '💍' },
    { label: 'Conocer gente', icon: '💬' },
    { label: 'Citas casuales', icon: '🥂' },
  ];

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  return (
    <div id="filters-modal" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#00AEF0]" />
            Filtros de búsqueda
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Distance Range */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">Distancia máxima</label>
            <span className="text-xs font-bold text-[#00AEF0]">{localFilters.maxDistanceKm} km</span>
          </div>
          <input
            type="range"
            min={5}
            max={500}
            step={5}
            value={localFilters.maxDistanceKm}
            onChange={(e) => setLocalFilters({ ...localFilters, maxDistanceKm: Number(e.target.value) })}
            className="w-full accent-[#00AEF0] h-2 bg-slate-100 rounded-lg cursor-pointer"
          />
        </div>

        {/* Age Range Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">Rango de edad</label>
            <span className="text-xs font-bold text-[#00AEF0]">
              {localFilters.ageRange[0]} - {localFilters.ageRange[1]} años
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={18}
              max={65}
              value={localFilters.ageRange[0]}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val < localFilters.ageRange[1]) {
                  setLocalFilters({ ...localFilters, ageRange: [val, localFilters.ageRange[1]] });
                }
              }}
              className="w-full accent-[#00AEF0] h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <input
              type="range"
              min={18}
              max={65}
              value={localFilters.ageRange[1]}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val > localFilters.ageRange[0]) {
                  setLocalFilters({ ...localFilters, ageRange: [localFilters.ageRange[0], val] });
                }
              }}
              className="w-full accent-[#00AEF0] h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Verified Only Toggle */}
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
          <div>
            <span className="text-xs font-bold text-slate-800 block">Solo perfiles verificados</span>
            <span className="text-[11px] text-slate-400">Verifica que las fotos coinciden con la persona real</span>
          </div>
          <input
            type="checkbox"
            checked={localFilters.verifiedOnly}
            onChange={(e) => setLocalFilters({ ...localFilters, verifiedOnly: e.target.checked })}
            className="w-5 h-5 accent-[#00AEF0] rounded cursor-pointer"
          />
        </div>

        {/* Global Dating Mode */}
        <div className="flex items-center justify-between p-3 bg-sky-50 rounded-2xl border border-sky-100">
          <div>
            <span className="text-xs font-bold text-sky-900 block flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#00AEF0]" />
              Modo Global (Todo el mundo)
            </span>
            <span className="text-[11px] text-sky-700">Explora perfiles en América, Europa y más allá</span>
          </div>
          <input
            type="checkbox"
            checked={localFilters.globalMode}
            onChange={(e) => setLocalFilters({ ...localFilters, globalMode: e.target.checked })}
            className="w-5 h-5 accent-[#00AEF0] rounded cursor-pointer"
          />
        </div>

        {/* Intent filter */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Intención</label>
          <div className="grid grid-cols-2 gap-2">
            {intentOptions.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLocalFilters({ ...localFilters, intent: opt.label })}
                className={`py-2 px-3 rounded-xl text-xs font-bold text-left flex items-center gap-2 border transition-all ${
                  localFilters.intent === opt.label
                    ? 'border-[#00AEF0] bg-sky-50 text-[#00AEF0]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{opt.icon}</span>
                <span className="truncate">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Apply Button */}
        <button
          onClick={handleApply}
          className="w-full py-3.5 bg-[#00AEF0] text-white font-bold text-sm rounded-2xl shadow-lg shadow-sky-200 hover:bg-sky-500 active:scale-95 transition-all"
        >
          Aplicar Filtros
        </button>
      </motion.div>
    </div>
  );
};
