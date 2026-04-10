import React from 'react';

const CONFIG = {
  pass:    { label: 'PASS',    bg: 'bg-green-500/10',  text: 'text-green-400',  border: 'border-green-500/30', dot: 'bg-green-400' },
  warning: { label: 'WARN',    bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30', dot: 'bg-yellow-400' },
  error:   { label: 'FAIL',    bg: 'bg-red-500/10',    text: 'text-red-400',    border: 'border-red-500/30',   dot: 'bg-red-400' },
};

export default function StatusBadge({ status }) {
  const c = CONFIG[status] || CONFIG.error;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs mono font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
