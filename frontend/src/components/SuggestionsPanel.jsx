import React, { useState } from 'react';

const STATUS_CONFIG = {
  error:   { color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)', label: 'ERROR' },
  warning: { color: '#facc15', bg: 'rgba(250,204,21,0.08)',  border: 'rgba(250,204,21,0.25)',  label: 'WARN'  },
};

export default function SuggestionsPanel({ suggestions }) {
  const [open, setOpen] = useState(null);

  const errors = suggestions.filter(s => s.status === 'error');
  const warnings = suggestions.filter(s => s.status === 'warning');
  const ordered = [...errors, ...warnings];

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)' }}>
      <div className="px-6 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="w-6 h-6 rounded flex items-center justify-center" style={{ background: 'rgba(250,204,21,0.15)' }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1L1 10h10L6 1zm0 3v3M6 8.5v.5" stroke="#facc15" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        </div>
        <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Fixes & Recommendations</h3>
        <span className="ml-auto text-xs mono px-2 py-0.5 rounded" style={{ color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)' }}>
          {ordered.length} issue{ordered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="p-4 space-y-2.5">
        {ordered.map((s, i) => {
          const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.warning;
          const isOpen = open === i;
          return (
            <div
              key={i}
              className="rounded-xl overflow-hidden transition-all duration-200"
              style={{
                border: `1px solid ${isOpen ? cfg.border : 'var(--border-subtle)'}`,
                background: isOpen ? cfg.bg : 'rgba(255,255,255,0.025)',
              }}>
              <button
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
                onClick={() => setOpen(isOpen ? null : i)}>
                <span className="mono text-xs font-bold px-2 py-0.5 rounded"
                  style={{ color: cfg.color, background: `${cfg.color}18`, border: `1px solid ${cfg.color}30` }}>
                  {cfg.label}
                </span>
                <span className="text-sm font-semibold flex-1" style={{ color: 'var(--text-primary)' }}>{s.test}</span>
                <span className="text-xs mono px-2 py-0.5 rounded hidden sm:inline"
                  style={{ color: '#8dd5bc', background: 'rgba(141,213,188,0.1)' }}>{s.category}</span>
                <svg
                  width="14" height="14" viewBox="0 0 14 14" fill="none"
                  className="flex-shrink-0 transition-transform duration-200"
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', color: 'var(--text-faint)' }}>
                  <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 space-y-3 pt-1" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div className="flex gap-3 mt-3">
                    <div className="w-4 h-4 flex-shrink-0 mt-0.5">
                      <svg viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="7" stroke="#94a3b8" strokeWidth="1.2"/>
                        <path d="M8 5v4M8 11v.5" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>Why it matters</p>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.why}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-4 h-4 flex-shrink-0 mt-0.5">
                      <svg viewBox="0 0 16 16" fill="none">
                        <path d="M3 8l3 3 7-7" stroke="#8dd5bc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: '#8dd5bc' }}>How to fix it</p>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.fix}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
