/**
 * useSettings.js
 * Fetches scheduling settings from /api/settings.
 * Returns { settings, loading, error }.
 * Falls back to safe defaults if the API is unreachable, so the UI never crashes.
 */
import { useState, useEffect } from 'react';
import api from '../api/axios';

export const DEFAULT_SETTINGS = {
  workingHours:       { start: '08:00', end: '18:00' },
  bufferTime:         15,
  maxBookingDuration: 8,
  minAdvanceMinutes:  60,
  slotInterval:       60,
  blockedDates:       [],
  blockedDatesISO:    [],
  timezone:           'Asia/Kolkata',
};

/**
 * Generate time slot labels from workingHours + slotInterval.
 * Filters out any slot that is in the past when date === today.
 */
export function generateSlots(settings, forDate = null) {
  const { workingHours, slotInterval = 60 } = settings || DEFAULT_SETTINGS;
  const [startH, startM] = (workingHours?.start || '08:00').split(':').map(Number);
  const [endH,   endM]   = (workingHours?.end   || '18:00').split(':').map(Number);

  const slots  = [];
  let   cursor = startH * 60 + startM;           // minutes from midnight
  const limit  = endH   * 60 + endM;

  const nowMins = (() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  })();
  const isToday = forDate
    ? forDate === new Date().toISOString().slice(0, 10)
    : false;

  while (cursor < limit) {
    const h   = Math.floor(cursor / 60);
    const m   = cursor % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h % 12 === 0 ? 12 : h % 12;
    const label = `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;

    // Skip past times when checking today
    if (!isToday || cursor > nowMins) {
      slots.push(label);
    }
    cursor += slotInterval;
  }
  return slots;
}

let _cached = null;   // module-level singleton so all components share one fetch

export function useSettings() {
  const [settings, setSettings] = useState(_cached || DEFAULT_SETTINGS);
  const [loading,  setLoading]  = useState(!_cached);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    if (_cached) { setSettings(_cached); setLoading(false); return; }

    let cancelled = false;
    api.get('/settings')
      .then(({ data }) => {
        if (cancelled) return;
        _cached = { ...DEFAULT_SETTINGS, ...data };
        setSettings(_cached);
        setLoading(false);
      })
      .catch(err => {
        if (cancelled) return;
        console.warn('[useSettings] API unavailable, using defaults:', err.message);
        setSettings(DEFAULT_SETTINGS);
        setLoading(false);
        setError(err);
      });

    return () => { cancelled = true; };
  }, []);

  /** Call this after a PUT /api/settings to refresh UI without page reload */
  const refreshSettings = () => {
    _cached = null;
    setLoading(true);
    api.get('/settings')
      .then(({ data }) => { _cached = { ...DEFAULT_SETTINGS, ...data }; setSettings(_cached); })
      .catch(() => setSettings(DEFAULT_SETTINGS))
      .finally(() => setLoading(false));
  };

  return { settings, loading, error, refreshSettings };
}
