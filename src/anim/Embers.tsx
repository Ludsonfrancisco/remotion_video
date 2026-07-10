import React from 'react';

/* Brasas procedurais determinísticas (senos de frame + seed por índice). */
export const Embers: React.FC<{ frame: number; intensity: number; count?: number }> = ({ frame, intensity, count = 10 }) => {
  const embers = Array.from({ length: count }, (_, i) => {
    const seed = i * 37.7;
    const x = (Math.sin(seed) * 0.5 + 0.5);
    const speed = 0.6 + (i % 4) * 0.25;
    const cycle = ((frame * speed + seed) % 90) / 90;
    const top = 100 - cycle * 110;
    const drift = Math.sin(frame * 0.05 + seed) * 12;
    const op = (1 - cycle) * intensity * (0.5 + 0.5 * Math.sin(frame * 0.2 + seed));
    const size = 2 + (i % 3);
    const hue = i % 2 === 0 ? '#fb923c' : '#f97316';
    return { left: x * 100, top, drift, op, size, hue, i };
  });
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {embers.map(e => (
        <div key={e.i} style={{ position: 'absolute', left: `${e.left}%`, top: `${e.top}%`, width: e.size, height: e.size, borderRadius: '50%', background: e.hue, transform: `translateX(${e.drift}px)`, opacity: Math.max(0, e.op), boxShadow: `0 0 8px ${e.hue}`, filter: 'blur(0.3px)' }} />
      ))}
    </div>
  );
};
