import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Heart,
  Mail,
  Lock,
  User,
  Calendar,
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Globe,
  Server,
  Settings2,
  Activity,
  RefreshCw,
  ArrowRight,
  Database
} from 'lucide-react';
import {
  api,
  AuthUser,
  RegisterPayload,
  getApiBaseUrl,
  setApiBaseUrl,
  isDirectBackendMode,
  setDirectBackendMode,
  DEFAULT_BACKEND_URL
} from '../../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
  initialMode?: 'login' | 'register';
  canClose?: boolean;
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
  canClose = true,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Backend Config State
  const [backendUrl, setBackendUrlState] = useState<string>(getApiBaseUrl());
  const [isDirect, setIsDirect] = useState<boolean>(isDirectBackendMode());
  const [showBackendConfig, setShowBackendConfig] = useState(false);
  const [pingStatus, setPingStatus] = useState<{ testing: boolean; connected?: boolean; latency?: number; message?: string } | null>(null);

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
  const [regCountry, setRegCountry] = useState('Cuba');
  const [regCountryCode, setRegCountryCode] = useState('CU');
  const [regFlagEmoji, setRegFlagEmoji] = useState('🇨🇺');
  const [regOccupation, setRegOccupation] = useState('Diseñadora');
  const [regBio, setRegBio] = useState('¡Hola! Buscando conectar de verdad ✨');
  const [regGoal, setRegGoal] = useState('Tener una relación');
  const [regInterests, setRegInterests] = useState<string[]>(['☕ Cafés', '✈️ Viajes', '🏖️ Playas']);
  const [regLat, setRegLat] = useState<number>(23.1136);
  const [regLng, setRegLng] = useState<number>(-82.3666);
  const [regPhotoUrl, setRegPhotoUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80');
  const [locating, setLocating] = useState(false);

  // Forgot Password Form
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Auto test backend connection on mount
      handleTestBackend();
    }
  }, [isOpen]);

  const handleTestBackend = async (urlToTest?: string) => {
    const target = urlToTest || backendUrl;
    setPingStatus({ testing: true });
    try {
      const res = await api.testConnection(target);
      setPingStatus({
        testing: false,
        connected: res.success,
        latency: res.latencyMs,
        message: res.message,
      });
    } catch (err: any) {
      setPingStatus({
        testing: false,
        connected: false,
        message: err.message || 'Error de conexión',
      });
    }
  };

  const handleSaveBackendUrl = (newUrl: string) => {
    setBackendUrlState(newUrl);
    setApiBaseUrl(newUrl);
    handleTestBackend(newUrl);
  };

  const handleToggleDirectMode = (direct: boolean) => {
    setIsDirect(direct);
    setDirectBackendMode(direct);
  };

  const handleGetLocation = () => {
    setLocating(true);
    setError(null);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setRegLat(position.coords.latitude);
          setRegLng(position.coords.longitude);
          setLocating(false);
          setSuccessMsg('📍 Ubicación GPS detectada.');
          setTimeout(() => setSuccessMsg(null), 3000);
        },
        () => {
          setLocating(false);
          setError('No se pudo obtener la ubicación GPS automática.');
        },
        { timeout: 8000 }
      );
    } else {
      setLocating(false);
      setError('Geolocalización no soportada.');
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
      const res = await api.login(loginEmail.trim(), loginPassword);
      if (res.success && res.user) {
        onSuccess(res.user);
        onClose();
      } else {
        setError(res.message || 'Error al iniciar sesión.');
      }
    } catch (err: any) {
      setError(err.message || 'No se pudo conectar con el servidor. Revisa la URL del backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (regAge < 18) {
      setError('Debes ser mayor de 18 años para registrarte.');
      setLoading(false);
      return;
    }

    if (regPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      setLoading(false);
      return;
    }

    const payload: RegisterPayload = {
      name: regName.trim(),
      email: regEmail.trim(),
      password: regPassword,
      age: regAge,
      gender: regGender,
      city: regCity,
      country: regCountry,
      countryCode: regCountryCode,
      flagEmoji: regFlagEmoji,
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
      const res = await api.resetPassword(forgotEmail.trim());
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

  if (!isOpen) return null;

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
          {canClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md flex items-center justify-center text-white transition-all active:scale-95 cursor-pointer"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-md">
              <Heart className="w-7 h-7 fill-white text-white" />
            </div>
            <div>
              <div className="text-2xl font-black tracking-tight flex items-center gap-1.5">
                <span>lovvi</span>
                <span className="text-xs px-2 py-0.5 bg-white/25 rounded-full font-semibold">Live Backend</span>
              </div>
              <p className="text-xs text-white/90 font-medium">
                {mode === 'login' && 'Accede con tu cuenta real de Lovvi'}
                {mode === 'register' && 'Crea tu perfil y conecta en tiempo real'}
                {mode === 'forgot' && 'Recupera el acceso a tu cuenta'}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex bg-black/20 p-1 rounded-2xl mt-4 backdrop-blur-md border border-white/20">
            <button
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/80 hover:text-white'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => { setMode('register'); setError(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/80 hover:text-white'
              }`}
            >
              Crear Cuenta
            </button>
          </div>
        </div>

        {/* Backend Connection Status Bar */}
        <div className="bg-slate-50 border-b border-slate-200/80 px-4 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              pingStatus?.testing ? 'bg-amber-400 animate-pulse' :
              pingStatus?.connected ? 'bg-emerald-500 shadow-xs shadow-emerald-300' :
              'bg-rose-500'
            }`} />
            <span className="text-[11px] font-bold text-slate-700 truncate max-w-[200px]" title={backendUrl}>
              {backendUrl.replace(/^https?:\/\//, '')}
            </span>
            {pingStatus?.latency !== undefined && (
              <span className="text-[10px] text-slate-400 font-mono">({pingStatus.latency}ms)</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleTestBackend()}
              disabled={pingStatus?.testing}
              className="p-1 text-slate-500 hover:text-[#00AEF0] hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
              title="Probar conexión"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${pingStatus?.testing ? 'animate-spin text-[#00AEF0]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setShowBackendConfig(!showBackendConfig)}
              className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
            >
              <Settings2 className="w-3 h-3 text-slate-500" />
              <span>Servidor</span>
            </button>
          </div>
        </div>

        {/* Expandable Backend Settings */}
        <AnimatePresence>
          {showBackendConfig && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-slate-900 text-white p-4 text-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-[#00AEF0]" />
                  Configurar Servidor Backend
                </span>
                <button
                  type="button"
                  onClick={() => setShowBackendConfig(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] text-slate-400 block font-medium">URL del Backend API</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={backendUrl}
                    onChange={(e) => setBackendUrlState(e.target.value)}
                    placeholder="http://18.188.208.45:9000"
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#00AEF0] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveBackendUrl(backendUrl)}
                    className="px-3 py-1.5 bg-[#00AEF0] hover:bg-[#0092ca] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Guardar
                  </button>
                </div>
              </div>

              {/* Presets */}
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Servidores Rápidos</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSaveBackendUrl('http://18.188.208.45:9000')}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-[10px] font-mono text-sky-300 transition-colors"
                  >
                    18.188.208.45:9000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveBackendUrl('http://lovvi.garcia.dpdns.org:9000')}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-[10px] font-mono text-sky-300 transition-colors"
                  >
                    lovvi.garcia.dpdns.org
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveBackendUrl('http://localhost:9000')}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-[10px] font-mono text-slate-300 transition-colors"
                  >
                    localhost:9000
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveBackendUrl('')}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-[10px] font-mono text-purple-300 transition-colors"
                  >
                    Proxy /api
                  </button>
                </div>
              </div>

              {/* Direct vs Proxy Mode */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-300">Modo de Conexión</span>
                <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleToggleDirectMode(true)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                      isDirect ? 'bg-[#00AEF0] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Directo (Cliente)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleDirectMode(false)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                      !isDirect ? 'bg-[#00AEF0] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Proxy Local
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal Body */}
        <div className="p-5 max-h-[72vh] overflow-y-auto">
          {/* Alerts */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-2xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <div className="flex-1">
                <span>{error}</span>
                {!pingStatus?.connected && (
                  <button
                    type="button"
                    onClick={() => setShowBackendConfig(true)}
                    className="block text-[11px] font-bold text-[#00AEF0] hover:underline mt-1 cursor-pointer"
                  >
                    ⚙️ Abrir ajustes de conexión al backend
                  </button>
                )}
              </div>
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
                    placeholder="tu.correo@ejemplo.com"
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
                    className="text-[11px] text-[#00AEF0] hover:underline font-semibold cursor-pointer"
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
                className="w-full py-3 bg-gradient-to-r from-[#00AEF0] to-[#FF3B6F] text-white font-bold rounded-2xl shadow-lg shadow-sky-200 hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Entrar a Lovvi'}
              </button>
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
                  <input
                    type="text"
                    required
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="Ciudad"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">País</label>
                  <input
                    type="text"
                    value={regCountry}
                    onChange={(e) => setRegCountry(e.target.value)}
                    placeholder="Cuba"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Bandera Emoji</label>
                  <input
                    type="text"
                    value={regFlagEmoji}
                    onChange={(e) => setRegFlagEmoji(e.target.value)}
                    placeholder="🇨🇺"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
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
                    placeholder="tu.correo@ejemplo.com"
                    className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Contraseña</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-9 pr-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Objetivo de relación</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {RELATIONSHIP_GOALS.map((goal) => (
                    <button
                      type="button"
                      key={goal.label}
                      onClick={() => setRegGoal(goal.label)}
                      className={`p-2 rounded-xl text-xs font-bold border transition-all text-left flex items-center gap-1.5 cursor-pointer ${
                        regGoal === goal.label
                          ? 'bg-[#00AEF0]/10 border-[#00AEF0] text-[#00AEF0]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{goal.icon}</span>
                      <span className="truncate">{goal.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Ocupación</label>
                <input
                  type="text"
                  value={regOccupation}
                  onChange={(e) => setRegOccupation(e.target.value)}
                  placeholder="Ej. Fotógrafa, Ingeniero..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#00AEF0]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Biografía</label>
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
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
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
                  <span className="text-xs font-bold text-sky-900 block">📍 Ubicación GPS</span>
                  <span className="text-[10px] text-sky-700">
                    Lat: {regLat.toFixed(3)}, Lng: {regLng.toFixed(3)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={locating}
                  className="px-3 py-1.5 bg-white text-[#00AEF0] hover:bg-sky-50 text-xs font-bold rounded-xl border border-sky-200 shadow-xs flex items-center gap-1 active:scale-95 cursor-pointer"
                >
                  {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
                  <span>Detectar GPS</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#00AEF0] to-[#FF3B6F] text-white font-bold rounded-2xl shadow-lg shadow-sky-200 hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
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
                className="w-full py-3 bg-gradient-to-r from-[#00AEF0] to-[#FF3B6F] text-white font-bold rounded-2xl shadow-lg shadow-sky-200 hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Enviar enlace de recuperación'}
              </button>

              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full py-2 text-xs text-slate-500 font-semibold hover:text-slate-800 cursor-pointer"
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
