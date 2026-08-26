import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Camera, Plus, Check, MapPin, Sparkles } from 'lucide-react';
import { UserProfile } from '../../types';

interface EditProfileModalProps {
  userProfile: UserProfile;
  onClose: () => void;
  onSave: (updated: Partial<UserProfile>) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  userProfile,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [age, setAge] = useState(userProfile.age);
  const [city, setCity] = useState(userProfile.city);
  const [job, setJob] = useState(userProfile.job);
  const [bio, setBio] = useState(userProfile.bio);
  const [intent, setIntent] = useState(userProfile.intent);
  const [tagInput, setTagInput] = useState('');
  const [interests, setInterests] = useState<string[]>(userProfile.interests);

  const intentOptions = [
    { label: 'Tener una relación', icon: '❤️' },
    { label: 'Matrimonio', icon: '💍' },
    { label: 'Conocer gente', icon: '💬' },
    { label: 'Citas casuales', icon: '🥂' },
    { label: 'Compañero de viaje', icon: '✈️' },
  ];

  const handleAddInterest = () => {
    if (tagInput.trim() && !interests.includes(tagInput.trim())) {
      setInterests([...interests, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveInterest = (tag: string) => {
    setInterests(interests.filter(t => t !== tag));
  };

  const handleSave = () => {
    onSave({
      name,
      age: Number(age) || 26,
      city,
      job,
      bio,
      intent,
      interests,
      completionPercentage: Math.min(100, Math.max(50, 40 + interests.length * 10)),
    });
    onClose();
  };

  return (
    <div id="edit-profile-modal" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-xl font-bold text-slate-900">Editar Perfil</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Photos Grid */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Fotos del perfil</label>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-sm border-2 border-[#00AEF0]">
              <img
                src={userProfile.avatarUrl}
                alt="user avatar"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 right-1 bg-[#00AEF0] text-white p-1 rounded-full text-[10px]">
                Principal
              </span>
            </div>
            {userProfile.photos.slice(1).map((photo, i) => (
              <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-sm border border-slate-200">
                <img
                  src={photo}
                  alt={`photo ${i + 2}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
            <button
              onClick={() => alert('Simulador: Puedes añadir fotos desde tu galería en Lovvi')}
              className="aspect-[3/4] rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50 flex flex-col items-center justify-center text-[#00AEF0] hover:bg-sky-100 transition-colors"
            >
              <Plus className="w-6 h-6 mb-1" />
              <span className="text-[11px] font-bold">Añadir</span>
            </button>
          </div>
        </div>

        {/* Basic Fields */}
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-bold text-slate-600 block mb-1">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#00AEF0]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Edad</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#00AEF0]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Ciudad</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#00AEF0]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Ocupación</label>
            <input
              type="text"
              value={job}
              onChange={(e) => setJob(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-[#00AEF0]"
            />
          </div>
        </div>

        {/* Intention selection */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">¿Qué buscas en Lovvi?</label>
          <div className="grid grid-cols-2 gap-2">
            {intentOptions.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setIntent(opt.label)}
                className={`py-2 px-3 rounded-xl text-xs font-bold text-left flex items-center gap-2 border transition-all ${
                  intent === opt.label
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

        {/* Bio */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">Acerca de mí (Bio)</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 outline-none focus:border-[#00AEF0]"
            placeholder="Cuéntanos sobre ti, tus pasiones y tus planes..."
          />
        </div>

        {/* Interests */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Intereses</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {interests.map((tag) => (
              <span key={tag} className="bg-sky-50 text-[#00AEF0] text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-sky-100">
                {tag}
                <X className="w-3 h-3 cursor-pointer hover:text-rose-500" onClick={() => handleRemoveInterest(tag)} />
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddInterest(); } }}
              placeholder="Ej: Viajes, Café, Música..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 outline-none"
            />
            <button
              type="button"
              onClick={handleAddInterest}
              className="px-3 py-1.5 bg-[#00AEF0] text-white rounded-xl text-xs font-bold"
            >
              Añadir
            </button>
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full py-3.5 bg-[#00AEF0] text-white font-black text-sm rounded-2xl shadow-lg shadow-sky-200 hover:bg-sky-500 active:scale-95 transition-all"
        >
          Guardar Cambios
        </button>
      </motion.div>
    </div>
  );
};
