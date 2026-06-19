import { useState, useEffect, useMemo, useCallback } from 'react';

function toYMD(date) {
  if (typeof date === 'string') return date.substring(0, 10);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function isDayBooked(ymd, bookedRanges) {
  for (const r of bookedRanges) {
    const start = toYMD(r.startDate);
    const endExcl = new Date(r.endDate);
    const endIncl = toYMD(
      new Date(endExcl.getFullYear(), endExcl.getMonth(), endExcl.getDate() - 1)
    );
    if (ymd >= start && ymd <= endIncl) return true;
  }
  return false;
}

function rangeHasBookedDay(startYMD, endYMD, bookedRanges) {
  const d = new Date(startYMD + 'T12:00:00');
  const limit = new Date(endYMD + 'T12:00:00');
  d.setDate(d.getDate() + 1);
  while (d < limit) {
    if (isDayBooked(toYMD(d), bookedRanges)) return true;
    d.setDate(d.getDate() + 1);
  }
  return false;
}

export function useBookingDates(vehicleId, bookedRanges = []) {
  const key = `bc_booking_${vehicleId}`;

  const [startDate, setStartDate] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (!saved?.startDate) return '';
      return saved.startDate >= toYMD(new Date()) ? saved.startDate : '';
    } catch { return ''; }
  });

  const [endDate, setEndDate] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (!saved?.startDate || !saved?.endDate) return '';
      if (saved.startDate < toYMD(new Date())) return '';
      return saved.endDate > saved.startDate ? saved.endDate : '';
    } catch { return ''; }
  });

  useEffect(() => {
    try {
      if (startDate) {
        localStorage.setItem(key, JSON.stringify({ startDate, endDate }));
      } else {
        localStorage.removeItem(key);
      }
    } catch {}
  }, [startDate, endDate, key]);

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const diff = new Date(endDate + 'T12:00:00') - new Date(startDate + 'T12:00:00');
    return diff > 0 ? Math.round(diff / 86400000) : 0;
  }, [startDate, endDate]);

  const handleDaySelect = useCallback((ymd) => {
    const today = toYMD(new Date());
    if (ymd < today || isDayBooked(ymd, bookedRanges)) return;

    if (!startDate || endDate) {
      setStartDate(ymd);
      setEndDate('');
    } else if (ymd <= startDate) {
      setStartDate(ymd);
      setEndDate('');
    } else if (rangeHasBookedDay(startDate, ymd, bookedRanges)) {
      // Zakres przecina zarezerwowany dzień - zacznij nowy wybór
      setStartDate(ymd);
      setEndDate('');
    } else {
      setEndDate(ymd);
    }
  }, [startDate, endDate, bookedRanges]);

  const setDates = useCallback((newStart, newEnd) => {
    const s = newStart || '';
    const e = s && newEnd && newEnd > s ? newEnd : '';
    setStartDate(s);
    setEndDate(e);
  }, []);

  const clear = useCallback(() => {
    setStartDate('');
    setEndDate('');
  }, []);

  return { startDate, endDate, days, handleDaySelect, setDates, clear };
}
