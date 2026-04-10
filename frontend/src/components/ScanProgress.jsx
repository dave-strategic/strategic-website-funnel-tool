import React from 'react';

export default function ScanProgress({ steps, currentStep }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
      {/* Animated scanner graphic */}
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full" style={{ border: '2px solid rgba(24,109,131,0.25)' }} />
        <div className="absolute inset-2 rounded-full" style={{ border: '2px solid rgba(24,109,131,0.15)' }} />
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: '2px solid transparent',
            borderTopColor: '#186d83',
            borderRightColor: '#8dd5bc',
            animation: 'spin 1s linear infinite',
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M4 14h20M14 4v20M6 8l4 4-4 4M22 8l-4 4 4 4" stroke="#8dd5bc" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>

      <div className="text-center">
        <h2 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Scanning Funnel Page</h2>
        <p className="text-sm scan-pulse mono" style={{ color: '#8dd5bc' }}>{steps[currentStep]}</p>
      </div>

      {/* Steps list */}
      <div className="w-full max-w-sm space-y-1.5">
        {steps.map((step, i) => {
          const done = i < currentStep;
          const active = i === currentStep;
          return (
            <div key={i}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300"
              style={{
                background: active ? 'rgba(24,109,131,0.15)' : done ? 'rgba(74,222,128,0.05)' : 'transparent',
                opacity: i > currentStep ? 0.35 : 1,
                border: active ? '1px solid rgba(24,109,131,0.3)' : '1px solid transparent',
              }}>
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300"
                style={{
                  background: done ? 'rgba(74,222,128,0.2)' : active ? 'rgba(24,109,131,0.3)' : 'rgba(255,255,255,0.06)',
                }}>
                {done ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2 2 4-4" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : active ? (
                  <div className="w-2 h-2 rounded-full scan-pulse" style={{ background: '#8dd5bc' }} />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }} />
                )}
              </div>
              <span className="text-xs mono"
                style={{
                  color: done ? '#4ade80' : active ? '#e2e8f0' : 'var(--text-faint)',
                  fontWeight: active ? 600 : 400,
                }}>
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
