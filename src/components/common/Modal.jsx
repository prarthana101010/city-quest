import React from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children, headerGradient = 'from-blue-500 via-purple-500 to-teal-400' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-slide-up">
      <div className={`w-full ${maxWidth} bg-white rounded-t-[2rem] sm:rounded-[2rem] overflow-hidden shadow-2xl border-2 border-white max-h-[92vh] flex flex-col`}>
        {title && (
          <div className={`bg-gradient-to-r ${headerGradient} px-5 py-4 text-white flex items-center justify-between gap-3 flex-shrink-0`}>
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold truncate">{title}</h3>
              {subtitle && <p className="text-xs font-bold text-white/90 truncate">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
