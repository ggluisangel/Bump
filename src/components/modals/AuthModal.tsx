import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, Mail, Lock, User, MapPin, Briefcase, Calendar, Sparkles, Check, AlertCircle, Loader2, KeyRound, ShieldAlert, Globe } from 'lucide-react';
import { api, AuthUser, RegisterPayload } from '../../services/api';
import { LovviLogo } from '../LovviLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
  initialMode?: 'login' | 'register';
}

const AVAILABLE_INTERESTS = [
  '☕ Cafés', '✈️ Viajes', '📸 Fotografía', '🏖️ Playas', '💃 Salsa',
  '💻 Tech', '🏕️ Senderismo', '🍳 Cocina', '🍷 Vino', '🎬 Cine',
  '🎾 Tenis', '🚴 Ciclismo', '🎸 Música', '🏛️ Arquitectura', '🐶 Mascotas'
];

const RELATIONSHIP_GOALS = [
  { label: 'Tener una relación', icon: '❤️' },
  { label: 'Matrimonio', icon: '💍' },
  { label: 'Conocer gente', icon: '✨' },
  { label: 'Citas casuales', icon: '☕' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login Form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register Form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAge, setRegAge] = useState<number>(24);
  const [regGender, setRegGender] = useState('Mujer');
  const [regCity, setRegCity] = useState('La Habana');
  const [regOccupation, setRegOccupation] = useState('Diseñadora');
  const [regBio, setRegBio] = useState('¡Hola! Me encanta viajar, la música y conocer personas auténticas ✨');
  const [regGoal, setRegGoal] = useState('Tener una relación');
  const [regInterests, setRegInterests] = useState<string[]>(['☕ Cafés', '✈️ Viajes', '🏖️ Playas']);
  const [regLat, setRegLat] = useState<number>(23.1136);
  const [regLng, setRegLng] = useState<number>(-82.3666);
  const [regPhotoUrl, setRegPhotoUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80');
  const [locating, setLocating] = useState(false);

  // Forgot Password Form
  const [forgotEmail, setForgotEmail] = useState('');

  if (!isOpen) return null;

  const handleGetLocation = () => {
    setLocating(true);
    setError(null);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setRegLat(position.coords.latitude);
          setRegLng(position.coords.longitude);
          setLocating(false);
          setSuccessMsg('📍 Ubicación GPS detectada correctamente.');
          setTimeout(() => setSuccessMsg(null), 3000);
        },
        () => {
          setLocating(false);
          setError('No se pudo obtener la ubicación GPS automática. Se usarán coordenadas predeterminadas.');
        },
        { timeout: 8000 }
      );
    } else {
      setLocating(false);
      setError('Geolocalización no soportada en este navegador.');
    }
  };

  const toggleInterest = (tag: string) => {
    if (regInterests.includes(tag)) {
      setRegInterests(regInterests.filter((t) => t !== tag));
    } else {
      if (regInterests.length < 5) {
        setRegInterests([...regInterests, tag]);
      }
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.login(loginEmail, loginPassword);
      if (res.success && res.user) {
        onSuccess(res.user);
        onClose();
      } else {
        setError(res.message || 'Error al iniciar sesión.');
      }
    } catch (err: any) {
      setError(err.message || 'Credenciales inválidas.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
    setError(null);
    setLoading(true);

    try {
      const res = await api.login(email, pass);
      if (res.success && res.user) {
        onSuccess(res.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error en inicio demo.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (regAge < 18) {
      setError('Debes ser mayor de 18 años para registrarte en Lovvi.');
      setLoading(false);
      return;
    }

    if (regPassword.length < 6) {
      setError('La contraseña debe tener un mínimo de 6 caracteres.');
      setLoading(false);
      return;
    }

    const payload: RegisterPayload = {
      name: regName,
      email: regEmail,
      password: regPassword,
      age: regAge,
      gender: regGender,
      city: regCity,
      occupation: regOccupation,
      bio: regBio,
      photos: [regPhotoUrl],
      interests: regInterests,
      relationshipGoal: regGoal,
      latitude: regLat,
      longitude: regLng,
    };

    try {
      const res = await api.register(payload);
      if (res.success && res.user) {
        onSuccess(res.user);
        onClose();
      } else {
        setError(res.message || 'Error al crear la cuenta.');
      }
    } catch (err: any) {
      setError(err.message || 'No se pudo completar el registro.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.resetPassword(forgotEmail);
      setSuccessMsg(res.message || 'Instrucciones enviadas con éxito.');
      setTimeout(() => {
        setMode('login');
        setSuccessMsg(null);
      }, 2500);
    } catch (err: any) {
      setError(err.message || 'Error al solicitar restablecimiento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-auto"
      >
        {/* Top Header Decoration */}
        <div className="bg-gradient-to-r from-[#00AEF0] via-[#38C6F4] to-[#FF3B6F] p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md flex items-center justify-center text-white transition-all active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-md">
              <Heart className="w-7 h-7 fill-white text-white" />
            </div>
            <div>
              <div className="text-2xl font-black tracking-tight flex items-center gap-1.5">
                <span>lovvi</span>
                <span className="text-xs px-2 py-0.5 bg-white/25 rounded-full font-semibold">Citas</span>
              </div>
              <p className="text-xs text-white/90 font-medium">
                {mode === 'login' && 'Inicia sesión para conectar con personas cerca de ti'}
                {mode === 'register' && 'Crea tu perfil y encuentra a tu persona ideal'}
                {mode === 'forgot' && 'Recupera el acceso a tu cuenta'}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex bg-black/20 p-1 rounded-2xl mt-4 backdrop-blur-md border border-white/20">
            <button
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/80 hover:text-white'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => { setMode('register'); setError(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/80 hover:text-white'
              }`}
            >
              Crear Cuenta
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-h-[75vh] overflow-y-auto">
          {/* Alerts */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-2xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-2xl flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1. LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Correo electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="ejemplo@lovvi.app"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-[#00AEF0] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 block">Contraseña</label>
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(null); }}
                    className="text-[11px] text-[#00AEF0] hover:underline font-semibold"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:border-[#00AEF0] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#00AEF0] to-[#FF3B6F] text-white font-bold rounded-2xl shadow-lg shadow-sky-200 hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Entrar a Lovvi'}
              </button>

              {/* Quick Demo Logins for Instant Testing */}
              <div className="pt-3 border-t border-slate-100">
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider text-center mb-2">
                  Cuentas de prueba rápida
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('marian@lovvi.app', 'lovvi123')}
                    className="p-2.5 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-200 rounded-2xl text-left transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#00AEF0] block">🇨🇺 Marian, 26</span>
                    <span className="text-[10px] text-slate-400 block">marian@lovvi.app</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('admin@lovvi.app', 'admin123')}
                    className="p-2.5 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-200 rounded-2xl text-left transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-800 group-hover:text-purple-600 block">🛡️ Admin Root</span>
                    <span className="text-[10px] text-slate-400 block">admin@lovvi.app</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* 2. REGISTER FORM */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Nombre</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Edad (≥ 18)</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="number"
                      min={18}
                      max={99}
                      required
                      value={regAge}
                      onChange={(e) => setRegAge(parseInt(e.target.value) || 18)}
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Género</label>
                  <select
                    value={regGender}
                    onChange={(e) => setRegGender(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  >
                    <option value="Mujer">Mujer</option>
                    <option value="Hombre">Hombre</option>
                    <option value="No binario">No binario</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Ciudad</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="Tu ciudad"
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Correo electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="tu.email@lovvi.app"
                    className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Contraseña (≥ 6)</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Ocupación</label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={regOccupation}
                      onChange={(e) => setRegOccupation(e.target.value)}
                      placeholder="Tu trabajo o estudio"
                      className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                    />
                  </div>
                </div>
              </div>

              {/* Relationship Goal */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">¿Qué estás buscando en Lovvi?</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {RELATIONSHIP_GOALS.map((goal) => (
                    <button
                      type="button"
                      key={goal.label}
                      onClick={() => setRegGoal(goal.label)}
                      className={`p-2 rounded-xl text-xs font-medium text-left border flex items-center gap-1.5 transition-all ${
                        regGoal === goal.label
                          ? 'border-[#FF3B6F] bg-rose-50 text-[#FF3B6F] font-bold shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{goal.icon}</span>
                      <span className="truncate">{goal.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Biografía breve</label>
                <textarea
                  rows={2}
                  value={regBio}
                  onChange={(e) => setRegBio(e.target.value)}
                  placeholder="Cuéntanos un poco sobre ti..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                />
              </div>

              {/* Interests chips */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">
                  Intereses ({regInterests.length}/5 seleccionados)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1">
                  {AVAILABLE_INTERESTS.map((tag) => {
                    const isSelected = regInterests.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => toggleInterest(tag)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
                          isSelected
                            ? 'bg-[#00AEF0] text-white border-[#00AEF0] font-bold shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GPS Location detection button */}
              <div className="p-2.5 bg-sky-50/70 border border-sky-100 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-sky-900 block">📍 Coordenadas de Ubicación</span>
                  <span className="text-[10px] text-sky-700">
                    Lat: {regLat.toFixed(3)}, Lng: {regLng.toFixed(3)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={locating}
                  className="px-3 py-1.5 bg-white text-[#00AEF0] hover:bg-sky-50 text-xs font-bold rounded-xl border border-sky-200 shadow-xs flex items-center gap-1 active:scale-95"
                >
                  {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
                  <span>Detectar GPS</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#00AEF0] to-[#FF3B6F] text-white font-bold rounded-2xl shadow-lg shadow-sky-200 hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Completar Registro en Lovvi'}
              </button>
            </form>
          )}

          {/* 3. FORGOT PASSWORD FORM */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="p-3 bg-sky-50 border border-sky-100 rounded-2xl text-xs text-sky-900 leading-relaxed">
                Ingresa el correo electrónico asociado a tu cuenta de Lovvi y te enviaremos un enlace seguro para restablecer tu contraseña.
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Correo electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="tu.correo@ejemplo.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#00AEF0] to-[#FF3B6F] text-white font-bold rounded-2xl shadow-lg shadow-sky-200 hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Enviar enlace de recuperación'}
              </button>

              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full py-2 text-xs text-slate-500 font-semibold hover:text-slate-800"
              >
                Volver a Iniciar Sesión
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
