import React, { useState } from 'react';

export default function URLInput({ onScan, defaultUrl = '', compact = false }) {
  const [url, setUrl] = useState(defaultUrl);
  const [focused, setFocused] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;
    const full = trimmed.startsWith('http') ? trimmed : 'https://' + trimmed;
    onScan(full);
  }

  return (
    <form onSubmit={handleSubmit} className={`w-full ${compact ? '' : 'max-w-xl'}`}>
      <div
        className="flex items-center rounded-xl border transition-all duration-200 overflow-hidden"
        style={{
          background: 'var(--bg-input)',
          borderColor: focused ? '#186d83' : 'var(--border-medium)',
          boxShadow: focused ? '0 0 0 3px rgba(24,109,131,0.2)' : 'none',
        }}>
        <div className="pl-4 text-slate-500 flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1.5A6.5 6.5 0 1 0 8 14.5 6.5 6.5 0 0 0 8 1.5zm0 0V8m0 0 3-3M8 8H2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        </div>
        <input
          type="text"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="https://your-funnel.com"
          className="flex-1 bg-transparent px-3 py-3.5 text-sm text-white placeholder-slate-600 outline-none mono"
        />
        <button
          type="submit"
          disabled={!url.trim()}
          className="m-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          style={{ background: '#186d83' }}
          onMouseEnter={e => e.currentTarget.style.background = '#1a7d96'}
          onMouseLeave={e => e.currentTarget.style.background = '#186d83'}>
          Scan
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 7h8M8 4l3 3-3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      {!compact && (
        <p className="text-center text-xs text-slate-600 mt-3">
          Supports GoHighLevel, WordPress, Webflow, ClickFunnels & more
        </p>
      )}
    </form>
  );
}
