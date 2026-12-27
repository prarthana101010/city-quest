import React from 'react';
import { Sparkles, Trophy, AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function ToastStack({ toasts = [], onDismiss }) {
  if (!toasts.length) return null;
  const styles = {
    success: 'from-emerald-400 to-teal-500 text-white',
    reward: 'from-amber-300 via-yellow-400 to-orange-400 text-slate-900',
    achievement: 'from-violet-500 to-fuchsia-500 text-white',
    error: 'from-rose-400 to-red-500 text-white',
    info: 'from-sky-400 to-blue-500 text-white',
  };
  const icons = {
    success: CheckCircle2,
    reward: Sparkles,
    achievement: Trophy,
    error: AlertCircle,
    info: Sparkles,
  };

  return (
    <div className="fixed top-4 right-4 left-4 sm:left-auto z-[1200] flex flex-col gap-2.5 sm:w-80 pointer-events-none">
      {toasts.map((t) => {
        const Icon = icons[t.type] || Sparkles;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto animate-bounce-pop rounded-2xl bg-gradient-to-r ${styles[t.type] || styles.info} px-4 py-3 shadow-xl border-2 border-white/60 flex items-center gap-3`}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              {t.title && <div className="font-display font-bold text-sm leading-tight">{t.title}</div>}
              {t.message && <div className="text-xs font-bold opacity-95 truncate">{t.message}</div>}
            </div>
            <button onClick={() => onDismiss(t.id)} className="opacity-75 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
