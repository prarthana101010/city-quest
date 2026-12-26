import React from 'react';

export default function ProgressBar({ value = 0, max = 100, gradient = 'from-yellow-300 via-amber-400 to-orange-500', height = 'h-3.5', track = 'bg-slate-200/80', striped = true }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div className={`w-full ${height} ${track} rounded-full overflow-hidden p-0.5`}>
      <div
        className={`h-full rounded-full bg-gradient-to-r ${gradient} ${striped ? 'striped-bar' : ''} transition-all duration-500 ease-out`}
        style={{ width: `${Math.max(pct, pct > 0 ? 6 : 0)}%` }}
      />
    </div>
  );
}
