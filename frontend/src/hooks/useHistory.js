import { useState, useEffect } from 'react';

const STORAGE_KEY = 'sw_funnel_scan_history';

export function useHistory() {
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch { return []; }
  });

  const addScan = (result) => {
    setHistory(prev => {
      const updated = [result, ...prev].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const deleteScan = (idOrIndex) => {
    setHistory(prev => {
      let updated;
      if (idOrIndex === '__all__') {
        updated = [];
      } else if (typeof idOrIndex === 'number') {
        updated = prev.filter((_, i) => i !== idOrIndex);
      } else {
        updated = prev.filter(item => item.id !== idOrIndex);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => deleteScan('__all__');

  return { history, addScan, deleteScan, clearHistory };
}
