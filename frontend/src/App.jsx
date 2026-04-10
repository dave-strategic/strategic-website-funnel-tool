import React, { useState } from 'react';
import { useHistory } from './hooks/useHistory';
import URLInput from './components/URLInput';
import ScanProgress from './components/ScanProgress';
import SummaryHeader from './components/SummaryHeader';
import ResultsTable from './components/ResultsTable';
import SuggestionsPanel from './components/SuggestionsPanel';
import HistoryDrawer from './components/HistoryDrawer';

export default function App() {
  const [view, setView] = useState('scan'); // 'scan' | 'results'
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { history, addScan, deleteScan } = useHistory();

  const SCAN_STEPS = [
    'Connecting to page…',
    'Checking HTTP & SSL…',
    'Auditing SEO metadata…',
    'Detecting pixels & tracking…',
    'Analyzing forms & UX…',
    'Checking assets & legal…',
    'Testing mobile viewport…',
    'Calculating score…',
  ];

  async function handleScan(url) {
    setError(null);
    setResult(null);
    setScanning(true);
    setView('scan');
    setScanStep(0);

    // Animate steps while waiting
    const interval = setInterval(() => {
      setScanStep(s => (s < SCAN_STEPS.length - 1 ? s + 1 : s));
    }, 1800);

    try {
      const res = await fetch('http://localhost:3001/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed');
      clearInterval(interval);
      setScanStep(SCAN_STEPS.length - 1);
      await new Promise(r => setTimeout(r, 400));
      addScan(data);
      setResult(data);
      setView('results');
    } catch (e) {
      clearInterval(interval);
      setError(e.message);
    } finally {
      setScanning(false);
    }
  }

  function loadFromHistory(item) {
    setResult(item);
    setView('results');
    setHistoryOpen(false);
  }

  return (
    <div className="min-h-screen noise-bg" style={{ background: 'var(--bg-page)' }}>
      {/* ── Top Nav ── */}
      <nav className="border-b px-6 py-4 flex items-center justify-between sticky top-0 z-40"
        style={{ background: 'var(--bg-nav)', backdropFilter: 'blur(12px)', borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: '#186d83' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7h10M7 2v10M2 4l2 2-2 2M12 4l-2 2 2 2" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Strategic <span style={{ color: '#8dd5bc' }}>Funnel Test</span></span>
        </div>
        <div className="flex items-center gap-3">
          {result && (
            <button onClick={() => { setView('scan'); setResult(null); }}
              className="text-xs px-3 py-1.5 rounded border transition-all"
              style={{ borderColor: 'var(--border-medium)', color: 'var(--text-muted)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
              ← New Scan
            </button>
          )}
          <button onClick={() => setHistoryOpen(true)}
            className="text-xs px-3 py-1.5 rounded border transition-all flex items-center gap-2"
            style={{ borderColor: 'var(--border-medium)', color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2"/><path d="M6 3v3l2 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
            History {history.length > 0 && <span className="rounded px-1.5 py-0.5 text-xs mono" style={{ background: 'rgba(24,109,131,0.25)', color: '#8dd5bc' }}>{history.length}</span>}
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* ── URL Input (always shown on scan view) ── */}
        {view === 'scan' && !scanning && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Funnel QA <span style={{ color: '#8dd5bc' }}>Scanner</span></h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Full performance, SEO, tracking & UX audit for your funnel pages</p>
            </div>
            <URLInput onScan={handleScan} />
            {error && (
              <div className="w-full max-w-xl p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm mono">
                ❌ {error}
              </div>
            )}
            {history.length > 0 && (
              <p className="text-xs" style={{ color: 'var(--text-faint)' }}>{history.length} previous scan{history.length !== 1 ? 's' : ''} in history</p>
            )}
          </div>
        )}

        {/* ── Scanning Progress ── */}
        {scanning && <ScanProgress steps={SCAN_STEPS} currentStep={scanStep} />}

        {/* ── Results ── */}
        {view === 'results' && result && (
          <div className="space-y-6">
            <URLInput onScan={handleScan} defaultUrl={result.url} compact />
            {error && (
              <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm mono">❌ {error}</div>
            )}
            <SummaryHeader result={result} />
            <ResultsTable tests={result.tests} />
            {result.suggestions?.length > 0 && <SuggestionsPanel suggestions={result.suggestions} />}
          </div>
        )}
      </main>

      <HistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} history={history} onLoad={loadFromHistory} onDelete={deleteScan} />
    </div>
  );
}
