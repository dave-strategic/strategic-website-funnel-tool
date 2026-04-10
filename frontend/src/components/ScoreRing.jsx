import React from 'react';

const GRADE_COLORS = {
  A: '#22c55e', B: '#16a34a', C: '#eab308', D: '#f97316', F: '#ef4444',
};

export default function ScoreRing({ score, grade, size = 140 }) {
  const r = 60;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const color = GRADE_COLORS[grade] || '#ef4444';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 140 140" className="absolute">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#1e2d3d" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 70 70)"
          style={{
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)',
            filter: `drop-shadow(0 0 8px ${color}66)`,
          }}
        />
      </svg>
      <div className="relative text-center z-10">
        <div className="mono font-bold leading-none" style={{ fontSize: 36, color }}>{score}</div>
        <div className="mono text-sm font-semibold mt-1" style={{ color }}>Grade {grade}</div>
      </div>
    </div>
  );
}
