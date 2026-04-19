import React, { useState, useEffect } from 'react';
import { Bell, Info, AlertTriangle, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export type NotificationType = 'info' | 'warning' | 'alert' | 'success';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  timestamp: string;
  read: boolean;
}

interface NotificationSystemProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationSystem({ notifications, onMarkAsRead, onClearAll }: NotificationSystemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'alert': return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      default: return <Info className="w-4 h-4 text-brand-sky" />;
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-400 hover:text-brand-sidebar hover:bg-slate-100 rounded-xl transition-all"
        id="notification-bell"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={cn(
                "absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-sm:fixed max-sm:top-16 max-sm:left-4 max-sm:right-4 max-sm:m-0 max-sm:w-auto",
                "max-h-[80vh] sm:max-h-[480px] bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden flex flex-col"
              )}
              id="notification-dropdown"
            >
              <div className="p-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-xs font-black text-brand-sidebar uppercase tracking-widest flex items-center gap-2">
                  Notificações
                  {unreadCount > 0 && <span className="text-[10px] bg-brand-sky/20 text-brand-sky px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
                </h3>
                <button 
                  onClick={onClearAll}
                  className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors uppercase tracking-widest"
                >
                  Limpar Tudo
                </button>
              </div>

              <div className="overflow-y-auto flex-1 divide-y divide-slate-50">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      onClick={() => onMarkAsRead(notif.id)}
                      className={cn(
                        "p-4 cursor-pointer transition-all hover:bg-slate-50 relative group",
                        !notif.read && "bg-brand-sky/5"
                      )}
                    >
                      <div className="flex gap-3">
                        <div className="mt-0.5 shrink-0">{getIcon(notif.type)}</div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-xs font-bold text-brand-sidebar leading-tight mb-0.5", !notif.read && "pr-4 uppercase tracking-tight")}>
                            {notif.title}
                          </p>
                          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                            {notif.message}
                          </p>
                          <p className="text-[9px] text-slate-400 font-bold mt-1.5 uppercase tracking-widest">
                            {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      {!notif.read && (
                        <div className="absolute top-4 right-4 w-1.5 h-1.5 bg-brand-sky rounded-full shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Bell className="w-6 h-6 text-slate-200" />
                    </div>
                    <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Sem novas notificações</p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
