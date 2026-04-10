import React from 'react';

const GRADE_COLORS = { A: '#22c55e', B: '#4ade80', C: '#eab308', D: '#f97316', F: '#ef4444' };

export default function HistoryDrawer({ open, onClose, history, onLoad, onDelete }) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className="fixed top-0 right-0 h-full w-80 z-50 flex flex-col transition-transform duration-300"
        style={{
          background: 'var(--bg-drawer)',
          borderLeft: '1px solid var(--border-subtle)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
        }}>

        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between flex-shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="#8dd5bc" strokeWidth="1.3"/>
              <path d="M7 4v3.5l2.5 1.5" stroke="#8dd5bc" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Scan History</h2>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <span className="mono text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(24,109,131,0.2)', color: '#8dd5bc' }}>
                {history.length}
              </span>
            )}
            <button onClick={onClose}
              className="w-7 h-7 rounded flex items-center justify-center transition-colors"
              style={{ color: 'var(--text-faint)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-faint)'}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="14" stroke="#2d4a5e" strokeWidth="1.5"/>
                <path d="M16 10v7M16 20v2" stroke="#2d4a5e" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              <p className="text-sm" style={{ color: 'var(--text-faint)' }}>No scans yet</p>
              <p className="text-xs text-center px-4" style={{ color: 'var(--text-faint)', opacity: 0.7 }}>Run your first scan to see results here</p>
            </div>
          ) : (
            history.map((item, i) => {
              const domain = item.url.replace(/https?:\/\//, '').split('/')[0];
              const grade = item.scoring?.grade || '?';
              const score = item.scoring?.score ?? 0;
              const gradeColor = GRADE_COLORS[grade] || '#64748b';
              return (
                <div
                  key={item.id || i}
                  className="group rounded-xl border overflow-hidden transition-all duration-150"
                  style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'var(--border-subtle)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(24,109,131,0.08)'; e.currentTarget.style.borderColor = 'rgba(24,109,131,0.3)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}>

                  {/* Main click area */}
                  <button
                    className="w-full text-left p-3"
                    onClick={() => onLoad(item)}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="mono text-xs truncate max-w-[160px]" style={{ color: 'var(--text-secondary)' }}>{domain}</span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="mono text-sm font-bold" style={{ color: gradeColor }}>{score}</span>
                        <span className="mono text-xs px-1.5 py-0.5 rounded font-semibold"
                          style={{ color: gradeColor, background: `${gradeColor}20` }}>
                          {grade}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--text-faint)' }}>
                        {new Date(item.scannedAt).toLocaleDateString()} · {new Date(item.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <div className="flex gap-2 text-xs">
                        <span style={{ color: '#4ade80' }}>{item.summary?.passed}✓</span>
                        <span style={{ color: '#facc15' }}>{item.summary?.warnings}⚠</span>
                        <span style={{ color: '#f87171' }}>{item.summary?.errors}✗</span>
                      </div>
                    </div>
                  </button>

                  {/* Delete button — shown on hover */}
                  <div className="px-3 pb-2.5 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-150 -mt-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(item.id || i); }}
                      className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md transition-all duration-150"
                      style={{ color: '#f87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.18)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}>
                      <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                        <path d="M1.5 3h8M4.5 3V2a.5.5 0 01.5-.5h1a.5.5 0 01.5.5v1M2.5 3l.5 6a.5.5 0 00.5.5h4a.5.5 0 00.5-.5l.5-6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 flex items-center justify-between flex-shrink-0"
          style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <span className="text-xs" style={{ color: 'var(--text-faint)' }}>
            {history.length} scan{history.length !== 1 ? 's' : ''} · stored locally
          </span>
          {history.length > 0 && (
            <button
              onClick={() => { if (confirm('Clear all scan history?')) onDelete('__all__'); }}
              className="text-xs transition-colors"
              style={{ color: 'var(--text-faint)' }}
              onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-faint)'}>
              Clear all
            </button>
          )}
        </div>
      </div>
    </>
  );
}
