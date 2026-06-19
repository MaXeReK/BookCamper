import { useState, useEffect, useCallback } from 'react';

export function calcDays(start, end) {
  if (!start || !end) return 0;
  const ms = new Date(end) - new Date(start);
  return ms > 0 ? Math.ceil(ms / 86400000) : 0;
}

export function calcTotal(ppd, mult, days) {
  const p = parseFloat(ppd);
  const m = parseFloat(mult);
  if (isNaN(p) || isNaN(m) || days <= 0) return '';
  return +(p * m * days).toFixed(2);
}

/**
 * Zarządza stanem pól "ustalona cena" w modalach rezerwacji.
 *
 * Tryb auto:   total = ppd × mult × days  (przeliczane na bieżąco)
 * Tryb ręczny: total wpisany z ręki → mult reset do 1, ppd = total / days
 *              Zmiana ppd lub mult zawsze wraca do trybu auto.
 */
export function usePriceSnapshot(startDate, endDate) {
  const [state, setState] = useState({ ppd: '', mult: '', total: '', manual: false });
  const { ppd, mult, total, manual } = state;
  const days = calcDays(startDate, endDate);

  // Auto-przelicz total gdy ppd / mult / days się zmienią (poza trybem ręcznym)
  useEffect(() => {
    if (manual) return;
    setState(s => {
      const computed = calcTotal(s.ppd, s.mult, days);
      if (computed === '' || String(computed) === s.total) return s;
      return { ...s, total: String(computed) };
    });
  }, [ppd, mult, days, manual]);

  // Zmiana ppd lub mult zawsze wychodzi z trybu ręcznego
  const handlePpdChange = useCallback(
    val => setState(s => ({ ...s, ppd: val, manual: false })), []);

  const handleMultChange = useCallback(
    val => setState(s => ({ ...s, mult: val, manual: false })), []);

  // Ręczne wpisanie sumy: reset mult do 1, przelicz ppd = total / days
  const handleTotalChange = (val) => {
    const computedPpd =
      days > 0 && val !== '' ? String(+(Number(val) / days).toFixed(2)) : '';
    setState(s => ({
      ...s,
      total: val,
      mult: '1',
      ppd: computedPpd || s.ppd,
      manual: true,
    }));
  };

  const restoreAuto = useCallback(
    () => setState(s => ({ ...s, manual: false })), []);

  // Synchronizacja z podglądem API - no-op gdy tryb ręczny aktywny
  const syncFromPreview = useCallback((preview) => {
    if (!preview) return;
    setState(s => {
      if (s.manual) return s;
      return {
        ppd: String(preview.pricePerDay),
        mult: String(preview.multiplier),
        total: String(preview.total),
        manual: false,
      };
    });
  }, []);

  // Reset do podanych wartości (np. przy ładowaniu innej rezerwacji)
  // Jeśli manual=true - auto-przelicz nie nadpisze zapisanego total
  const reset = useCallback((vals = {}) => {
    setState({
      ppd: vals.ppd != null ? String(vals.ppd) : '',
      mult: vals.mult != null ? String(vals.mult) : '',
      total: vals.total != null ? String(vals.total) : '',
      manual: vals.manual ?? false,
    });
  }, []);

  return {
    ppd, mult, total, manual, days,
    handlePpdChange, handleMultChange, handleTotalChange, restoreAuto, syncFromPreview, reset,
    values: {
      appliedPricePerDay: Number(ppd) || 0,
      appliedMultiplier: Number(mult) || 0,
      totalPrice: Number(total) || 0,
    },
  };
}
