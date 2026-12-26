import React from 'react';

const COLORS = ['#FACC15', '#FF6B6B', '#2DD4BF', '#3B82F6', '#A855F7', '#F97316'];

export default function ConfettiBurst({ active = true, count = 24 }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const left = `${(i * 4.3 + (i % 3) * 7) % 100}%`;
        const delay = `${(i % 8) * 0.08}s`;
        const duration = `${1.4 + (i % 4) * 0.25}s`;
        const color = COLORS[i % COLORS.length];
        const size = i % 2 === 0 ? 11 : 8;
        return (
          <span
            key={i}
            className="absolute -top-4 rounded-sm animate-confetti"
            style={{
              left,
              width: `${size}px`,
              height: `${size * (i % 3 === 0 ? 1.5 : 1)}px`,
              backgroundColor: color,
              animationDelay: delay,
              animationDuration: duration,
              borderRadius: i % 3 === 0 ? '999px' : '3px',
            }}
          />
        );
      })}
    </div>
  );
}
