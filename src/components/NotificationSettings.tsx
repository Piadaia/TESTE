import React from 'react';
import { Settings, Bell, Target, Calendar, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export interface NotificationPrefs {
  fixedExpensesEnabled: boolean;
  budgetAlertsEnabled: boolean;
  dailySummaryEnabled: boolean;
  alertThreshold: number; // Percentage like 80 for 80%
}

interface NotificationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  prefs: NotificationPrefs;
  onUpdatePrefs: (prefs: NotificationPrefs) => void;
}

export default function NotificationSettings({ isOpen, onClose, prefs, onUpdatePrefs }: NotificationSettingsProps) {
  const toggle = (key: keyof NotificationPrefs) => {
    onUpdatePrefs({ ...prefs, [key]: !prefs[key] });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-sidebar/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200"
            id="notification-settings-modal"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-brand-sky/10 rounded-2xl flex items-center justify-center">
                  <Bell className="w-6 h-6 text-brand-sky" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-brand-sidebar uppercase tracking-tight">Preferências</h2>
                  <p className="text-xs text-brand-muted font-bold uppercase tracking-widest">Controle suas notificações</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-100"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-8">
              {/* Fixed Expenses Toggle */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white hover:border-brand-sky/30 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                    <Calendar className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-brand-sidebar uppercase tracking-tight">Gastos Fixos</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Avisar 3 dias antes do vencimento</p>
                  </div>
                </div>
                <button
                  onClick={() => toggle('fixedExpensesEnabled')}
                  className={cn(
                    "w-12 h-6 rounded-full relative transition-all duration-300",
                    prefs.fixedExpensesEnabled ? "bg-brand-sky shadow-inner" : "bg-slate-200"
                  )}
                >
                  <motion.div
                    animate={{ x: prefs.fixedExpensesEnabled ? 26 : 2 }}
                    className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md"
                  />
                </button>
              </div>

              {/* Budget Alerts Toggle */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white hover:border-brand-sky/30 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                      <Target className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-brand-sidebar uppercase tracking-tight">Metas de Orçamento</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Alertar sobre consumo do limite</p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggle('budgetAlertsEnabled')}
                    className={cn(
                      "w-12 h-6 rounded-full relative transition-all duration-300",
                      prefs.budgetAlertsEnabled ? "bg-brand-sky shadow-inner" : "bg-slate-200"
                    )}
                  >
                    <motion.div
                      animate={{ x: prefs.budgetAlertsEnabled ? 26 : 2 }}
                      className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md"
                    />
                  </button>
                </div>

                {prefs.budgetAlertsEnabled && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="px-6 space-y-3"
                  >
                    <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      <span>Limite de Alerta</span>
                      <span className="text-brand-sky bg-brand-sky/10 px-2 py-0.5 rounded-full">{prefs.alertThreshold}%</span>
                    </div>
                    <input 
                      type="range"
                      min="50"
                      max="100"
                      step="5"
                      value={prefs.alertThreshold}
                      onChange={(e) => onUpdatePrefs({ ...prefs, alertThreshold: parseInt(e.target.value) })}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand-sky"
                    />
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter leading-relaxed">
                      Você será notificado quando gastos em uma categoria atingirem {prefs.alertThreshold}% do orçamento planejado.
                    </p>
                  </motion.div>
                )}
              </div>

              {/* System Info */}
              <div className="p-4 bg-brand-sidebar rounded-2xl text-white relative overflow-hidden">
                <div className="relative z-10 flex gap-4">
                  <Info className="w-5 h-5 text-brand-sky shrink-0" />
                  <div>
                    <h5 className="text-[11px] font-black uppercase tracking-widest text-brand-sky mb-1">Privacidade Local</h5>
                    <p className="text-[10px] text-slate-400 font-bold leading-relaxed uppercase tracking-tight">
                      Suas preferências são salvas localmente e não saem do seu dispositivo. As notificações são processadas em tempo real pelo navegador.
                    </p>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-brand-sky/5 rounded-full blur-xl" />
              </div>
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-brand-sidebar text-brand-sky rounded-xl font-black text-[11px] uppercase tracking-widest hover:shadow-lg transition-all active:scale-[0.98]"
              >
                Salvar Configurações
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
