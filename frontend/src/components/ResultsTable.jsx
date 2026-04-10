import React, { useState } from 'react';
import StatusBadge from './StatusBadge';

const CATEGORIES = ['all', 'performance', 'seo', 'tracking', 'forms', 'assets', 'legal', 'mobile'];
const CAT_LABELS = {
  all: 'All Tests', performance: 'Performance', seo: 'SEO', tracking: 'Tracking',
  forms: 'Forms & UX', assets: 'Assets', legal: 'Legal', mobile: 'Mobile',
};

export default function ResultsTable({ tests }) {
  const [activeTab, setActiveTab] = useState('all');
  const [expandedRow, setExpandedRow] = useState(null);

  const filtered = activeTab === 'all' ? tests : tests.filter(t => t.category === activeTab);

  const countFor = (cat) => {
    const subset = cat === 'all' ? tests : tests.filter(t => t.category === cat);
    const errors = subset.filter(t => t.status === 'error').length;
    const warnings = subset.filter(t => t.status === 'warning').length;
    return { errors, warnings };
  };

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)' }}>
      {/* Tab bar */}
      <div className="px-4 pt-4 flex gap-1 overflow-x-auto" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        {CATEGORIES.map(cat => {
          const { errors, warnings } = countFor(cat);
          const hasIssues = errors > 0 || warnings > 0;
          const isActive = activeTab === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className="px-3 py-2 text-xs rounded-t font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border-b-2"
              style={{
                color: isActive ? 'var(--text-primary)' : 'var(--text-faint)',
                borderBottomColor: isActive ? '#186d83' : 'transparent',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'var(--text-faint)'; }}>
              {CAT_LABELS[cat]}
              {hasIssues && cat !== 'all' && (
                <span className={`w-1.5 h-1.5 rounded-full ${errors > 0 ? 'bg-red-400' : 'bg-yellow-400'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider w-8" style={{ color: 'var(--text-faint)' }}>#</th>
              <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>Test Name</th>
              <th className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>Category</th>
              <th className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>Status</th>
              <th className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-faint)' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((test, i) => (
              <tr
                key={i}
                onClick={() => setExpandedRow(expandedRow === i ? null : i)}
                className="cursor-pointer transition-colors duration-150 row-enter"
                style={{
                  animationDelay: `${i * 30}ms`,
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  background: expandedRow === i ? 'rgba(24,109,131,0.1)' : i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                }}
                onMouseEnter={e => { if (expandedRow !== i) e.currentTarget.style.background = 'rgba(24,109,131,0.07)'; }}
                onMouseLeave={e => { if (expandedRow !== i) e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)'; }}>
                <td className="px-5 py-3.5 mono text-xs" style={{ color: 'var(--text-faint)' }}>{i + 1}</td>
                <td className="px-5 py-3.5">
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{test.name}</span>
                </td>
                <td className="px-3 py-3.5">
                  <span className="text-xs px-2 py-1 rounded mono font-medium"
                    style={{ background: 'rgba(24,109,131,0.15)', color: '#8dd5bc' }}>
                    {test.category}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  <StatusBadge status={test.status} />
                </td>
                <td className="px-3 py-3.5">
                  <span className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>{test.details}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--text-faint)' }}>No tests in this category</div>
        )}
      </div>

      <div className="px-5 py-3 flex justify-between items-center" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{filtered.length} test{filtered.length !== 1 ? 's' : ''} shown</span>
        <span className="text-xs mono" style={{ color: 'var(--text-muted)' }}>
          <span style={{ color: '#4ade80' }}>{filtered.filter(t => t.status === 'pass').length} passed</span>
          {' · '}
          <span style={{ color: '#facc15' }}>{filtered.filter(t => t.status === 'warning').length} warnings</span>
          {' · '}
          <span style={{ color: '#f87171' }}>{filtered.filter(t => t.status === 'error').length} errors</span>
        </span>
      </div>
    </div>
  );
}
