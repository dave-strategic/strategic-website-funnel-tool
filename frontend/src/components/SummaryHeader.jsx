import React from 'react';
import ScoreRing from './ScoreRing';
import { exportToPDF } from '../utils/pdfExport';

const CATEGORY_LABELS = {
  performance: 'Performance', seo: 'SEO', tracking: 'Tracking',
  forms: 'Forms', assets: 'Assets', legal: 'Legal', mobile: 'Mobile',
};

export default function SummaryHeader({ result }) {
  const { scoring, summary, url, scannedAt, loadTimeMs } = result;
  const domain = url.replace(/https?:\/\//, '').split('/')[0];

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)' }}>
      {/* Top bar */}
      <div className="px-6 py-4 flex items-center justify-between flex-wrap gap-3"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <span className="mono text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{domain}</span>
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Scanned {new Date(scannedAt).toLocaleString()} · {(loadTimeMs / 1000).toFixed(2)}s load time
          </span>
        </div>
        <button
          onClick={() => exportToPDF(result)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all"
          style={{ background: '#186d83' }}
          onMouseEnter={e => e.currentTarget.style.background = '#1e8ca5'}
          onMouseLeave={e => e.currentTarget.style.background = '#186d83'}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M4 6l3 3 3-3M2 10v2a1 1 0 001 1h8a1 1 0 001-1v-2" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Download PDF
        </button>
      </div>

      {/* Score + stats */}
      <div className="p-6 flex flex-wrap gap-8 items-center">
        <ScoreRing score={scoring.score} grade={scoring.grade} size={140} />

        <div className="flex gap-4 flex-wrap">
          {[
            { label: 'Passed',   value: summary.passed,   color: '#4ade80', bg: 'rgba(74,222,128,0.1)',  border: 'rgba(74,222,128,0.2)' },
            { label: 'Warnings', value: summary.warnings, color: '#facc15', bg: 'rgba(250,204,21,0.1)',  border: 'rgba(250,204,21,0.2)' },
            { label: 'Errors',   value: summary.errors,   color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)' },
            { label: 'Total',    value: summary.total,    color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.15)' },
          ].map(s => (
            <div key={s.label} className="rounded-xl px-5 py-4 min-w-[90px] text-center"
              style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <div className="mono font-bold text-3xl leading-none" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs mt-1.5 font-medium" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Category breakdown */}
        <div className="flex-1 min-w-[220px]">
          <div className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>By Category</div>
          <div className="space-y-2.5">
            {Object.entries(scoring.byCategory).map(([cat, data]) => {
              const pct = Math.round(((data.pass + data.warning * 0.5) / data.total) * 100);
              const barColor = pct >= 80 ? '#4ade80' : pct >= 50 ? '#facc15' : '#f87171';
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs w-20 flex-shrink-0 font-medium" style={{ color: 'var(--text-secondary)' }}>{CATEGORY_LABELS[cat] || cat}</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: barColor }} />
                  </div>
                  <span className="mono text-xs w-8 text-right font-semibold" style={{ color: barColor }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
