import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, ShieldCheck, UserX, CheckCircle, AlertTriangle, RefreshCw, Activity, Users, MessageSquare, Zap, Database } from 'lucide-react';
import { api, AdminStats, AdminReport } from '../../services/api';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [userIdInput, setUserIdInput] = useState('');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsData, reportsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminReports(),
      ]);
      setStats(statsData);
      setReports(reportsData.reports || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAdminData();
    }
  }, [isOpen]);

  const handleVerifyUser = async () => {
    if (!userIdInput.trim()) return;
    try {
      const res = await api.adminVerifyUser(userIdInput.trim());
      setActionFeedback(`✅ Usuario ${userIdInput} verificado exitosamente.`);
      fetchAdminData();
      setTimeout(() => setActionFeedback(null), 3500);
    } catch (err: any) {
      setActionFeedback(`❌ Error: ${err.message}`);
    }
  };

  const handleBanUser = async () => {
    if (!userIdInput.trim()) return;
    try {
      const res = await api.adminBanUser(userIdInput.trim());
      setActionFeedback(`🚫 Usuario ${userIdInput} bloqueado de Discover.`);
      fetchAdminData();
      setTimeout(() => setActionFeedback(null), 3500);
    } catch (err: any) {
      setActionFeedback(`❌ Error: ${err.message}`);
    }
  };

  const handleResolveReport = async (reportId: string, status: 'reviewed' | 'dismissed') => {
    try {
      await api.adminResolveReport(reportId, status);
      setActionFeedback(`Reporte marcado como ${status}`);
      fetchAdminData();
      setTimeout(() => setActionFeedback(null), 3000);
    } catch (err: any) {
      setActionFeedback(`Error al actualizar reporte`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight flex items-center gap-2">
                <span>Panel de Administración</span>
                <span className="text-[10px] bg-purple-900 text-purple-200 px-2 py-0.5 rounded-full uppercase font-black tracking-wider">
                  Admin
                </span>
              </h3>
              <p className="text-xs text-slate-400">Lovvi Dating Backend & Moderación</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAdminData}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              title="Refrescar datos"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Feedback banner */}
          {actionFeedback && (
            <div className="p-3 bg-purple-50 border border-purple-200 text-purple-900 text-xs font-bold rounded-2xl">
              {actionFeedback}
            </div>
          )}

          {/* Backend Status Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" />
              <div>
                <span className="font-bold text-slate-800 block">Backend Server</span>
                <span className="text-[10px] text-slate-500">REMOTE_BACKEND: http://18.188.208.45:9000</span>
              </div>
            </div>
            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 font-bold rounded-full text-[10px]">
              Activo & Conectado
            </span>
          </div>

          {/* Stats Grid */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2.5">
              Métricas en Tiempo Real
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-medium block">Usuarios</span>
                <span className="text-lg font-black text-slate-900">{stats?.users_count ?? '-'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-medium block">Matches</span>
                <span className="text-lg font-black text-rose-500">{stats?.matches_count ?? '-'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-medium block">Mensajes</span>
                <span className="text-lg font-black text-[#00AEF0]">{stats?.messages_count ?? '-'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-medium block">Reportes</span>
                <span className="text-lg font-black text-amber-500">{stats?.reports_count ?? 0}</span>
              </div>
            </div>
          </div>

          {/* User Quick Actions (Verify / Ban) */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800">Acción Rápida de Moderación</h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="ID de usuario (ej: steve_43)"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleVerifyUser}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl active:scale-95 transition-all flex items-center gap-1"
                title="Verificar"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Verificar</span>
              </button>
              <button
                onClick={handleBanUser}
                className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl active:scale-95 transition-all flex items-center gap-1"
                title="Bloquear"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Banear</span>
              </button>
            </div>
          </div>

          {/* Reports Table / List */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
              Reportes de Usuarios ({reports.length})
            </h4>
            {reports.length === 0 ? (
              <div className="p-4 text-center bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-400">
                No hay reportes pendientes de moderación.
              </div>
            ) : (
              <div className="space-y-2">
                {reports.map((r) => (
                  <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block">Usuario reportado: {r.reportedUserId}</span>
                      <span className="text-slate-500">Motivo: {r.reason} • Estado: {r.status}</span>
                    </div>
                    {r.status === 'pending' && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleResolveReport(r.id, 'reviewed')}
                          className="px-2 py-1 bg-emerald-100 text-emerald-700 font-bold rounded-lg text-[10px]"
                        >
                          Resolver
                        </button>
                        <button
                          onClick={() => handleResolveReport(r.id, 'dismissed')}
                          className="px-2 py-1 bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px]"
                        >
                          Descartar
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
