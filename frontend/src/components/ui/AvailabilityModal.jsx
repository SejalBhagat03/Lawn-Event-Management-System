import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useSettings, generateSlots } from '../../hooks/useSettings';

// ── Shared Config & Helpers ─────────────────────────────────────────────────────────
const WEEK_DAYS  = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const AV_MON     = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SLOT_STYLE  = {
  booked:  { bg: '#ffd6d6', color: '#842029', label: 'Booked' },
  free:    { bg: '#f0fdf4', color: '#15803d', label: 'Free'   },
  partial: { bg: '#fff3cd', color: '#856404', label: 'Partial'}
};

function getMondayOf(date) {
  const d = new Date(date), day = d.getDay();
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  d.setHours(0, 0, 0, 0); 
  return d;
}

function buildWeekHeaders(monday) {
  return WEEK_DAYS.map((label, i) => {
    const d = new Date(monday); 
    d.setDate(d.getDate() + i);
    return { 
      day: label, 
      date: `${AV_MON[d.getMonth()]} ${d.getDate()}`, 
      isToday: d.toDateString() === new Date().toDateString() 
    };
  });
}

// ── Original Restored Availability Modal ──────────────────────────────────────────────────
export default function AvailabilityModal({ onClose }) {
  const navigate = useNavigate();
  const { settings, loading: settingsLoading } = useSettings();

  // Dynamic slots derived from settings (regenerated when settings change)
  const TIME_SLOTS = useMemo(() => generateSlots(settings, null), [settings]);
  // "Quick Check" States
  const [checking, setChecking]     = useState(false);
  const [result, setResult]         = useState(null); 
  const [qDate, setQDate]           = useState('');
  const [qStartTime, setQStartTime] = useState('');
  const [qEndTime, setQEndTime]     = useState('');
  const [isFullDay, setIsFullDay]   = useState(false);

  // Sync time selectors whenever dynamic slots regenerate
  useEffect(() => {
    if (TIME_SLOTS.length > 0) {
      setQStartTime(prev => TIME_SLOTS.includes(prev) ? prev : TIME_SLOTS[0]);
      setQEndTime(prev   => TIME_SLOTS.includes(prev) ? prev : (TIME_SLOTS[2] || TIME_SLOTS[TIME_SLOTS.length - 1]));
    }
  }, [TIME_SLOTS]);
  
  // Weekly Table States
  const [weekOffset, setWeekOffset] = useState(0);
  const [bookings, setBookings]     = useState([]); 

  // Safely fetch real full database bookings
  useEffect(() => {
    const fetchAllBookings = async () => {
      try {
        const { data } = await api.get('/bookings');
        setBookings(data || []);
      } catch (err) {
        console.error("Failed to fetch bookings list:", err);
      }
    };
    fetchAllBookings();
  }, []);

  // Quick Availability Check wired to REAL controller
  const check = async () => { 
    if (checking || !qDate || (!isFullDay && (!qStartTime || !qEndTime))) return;

    setChecking(true); 
    setResult(null); 
    
    try {
      const { data } = await api.get('/bookings/check-availability', {
        params: { 
          date: qDate, 
          startTime: isFullDay ? 'Full Day (24 hrs)' : qStartTime, 
          endTime: isFullDay ? 'Full Day (24 hrs)' : qEndTime 
        }
      });
      setResult({ 
        available: !!data.available, 
        message: data.message, 
        suggestedSlot: data.suggestedSlot 
      });
    } catch (err) {
      console.error(err);
      setResult({ available: false, message: "Error checking availability." }); 
    } finally {
      setChecking(false);
    }
  };

  const handleBookNow = () => {
    if (onClose) onClose();
    navigate('/bookings/new', { 
      state: { 
        date: qDate, 
        startTime: isFullDay ? 'Full Day (24 hrs)' : qStartTime, 
        endTime: isFullDay ? 'Full Day (24 hrs)' : qEndTime 
      } 
    });
  };

  // ── Memoized Calendar Parts ──
  const monday = useMemo(() => {
    const base = getMondayOf(new Date());
    const m = new Date(base);
    m.setDate(m.getDate() + weekOffset * 7);
    return m;
  }, [weekOffset]);

  const wh = useMemo(() => buildWeekHeaders(monday), [monday]);
  
  const rows = useMemo(() => {
    return ['Company Schedule'].map((teamLabel) => {
      const slots = WEEK_DAYS.map((_, di) => {
        const currentD = new Date(monday);
        currentD.setDate(currentD.getDate() + di);
        
        // Match the format inside MongoDB ("Mar 22, 2026")
        const formattedD = `${AV_MON[currentD.getMonth()]} ${currentD.getDate()}, ${currentD.getFullYear()}`;
        
        // Scan internal array exactly matching the day
        if (bookings && bookings.length > 0) {
           const dailyBookings = bookings.filter(b => {
              if (b.status === "cancelled") return false;
              // Prioritize new 'start' Date field
              const bDate = b.start ? new Date(b.start) : (b.date ? new Date(b.date) : null);
              if (!bDate || isNaN(bDate.getTime())) return false;
              
              return bDate.getFullYear() === currentD.getFullYear() && 
                     bDate.getMonth() === currentD.getMonth() && 
                     bDate.getDate() === currentD.getDate();
           });

           if (dailyBookings.length === 0) return 'free';

           const hasFullDay = dailyBookings.some(b => 
             b.time === 'Full Day (24 hrs)' || 
             (b.start && b.end && (new Date(b.end) - new Date(b.start) > 22 * 60 * 60 * 1000))
           );
           
           // If a 24-hour job exists OR we hit our 4-job daily limit
           if (hasFullDay || dailyBookings.length >= 4) return { type: 'booked' }; 
           
           // Calculate Free Ranges (8 AM - 6 PM window)
           const dayStart = new Date(currentD.getFullYear(), currentD.getMonth(), currentD.getDate(), 8, 0);
           const dayEnd   = new Date(currentD.getFullYear(), currentD.getMonth(), currentD.getDate(), 18, 0);
           const sorted = dailyBookings
             .map(b => ({ s: new Date(b.start), e: new Date(b.end) }))
             .sort((a,b) => a.s - b.s);

           let freeWindows = [];
           let lastEnd = dayStart;
           sorted.forEach(b => {
             if (b.s > lastEnd) {
               freeWindows.push(`${lastEnd.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})} - ${b.s.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}`);
             }
             if (b.e > lastEnd) lastEnd = b.e;
           });
           if (lastEnd < dayEnd) {
             freeWindows.push(`${lastEnd.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})} - ${dayEnd.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}`);
           }

           return { type: 'partial', free: freeWindows.join(', ') };
        }
        
        return { type: 'free' }; // default while loading
      });
      return { label: teamLabel, slots };
    });
  }, [weekOffset, bookings, monday]);

  const all   = rows.flatMap(r => r.slots);
  const fc    = all.filter(s => (s.type || s) === 'free').length;
  const bc2   = all.filter(s => (s.type || s) === 'booked').length;
  const up    = Math.round((bc2 / all.length) * 100) || 0;
  
  const stats = rows.map((r, i) => ({ 
      label: r.label, 
      used: r.slots.filter(s => (s.type || s) === 'booked').length, 
      total: 7, 
      color: ['#c9a227', '#16a34a', '#e11d48'][i] 
  }));
  
  const sun   = new Date(monday); sun.setDate(sun.getDate() + 6);
  const wlabel = `${AV_MON[monday.getMonth()]} ${monday.getDate()} - ${AV_MON[sun.getMonth()]} ${sun.getDate()}, ${sun.getFullYear()}`;

  useEffect(() => {
    const id = 'avail-scroll-style';
    if (!document.getElementById(id)) {
      const el = document.createElement('style'); el.id = id;
      el.textContent = `
        .avail-scroll-body{max-height:calc(100vh - 180px);overflow-y:auto;overflow-x:hidden;padding-right:4px;display:flex;flex-direction:column;gap:14px}
        .avail-scroll-body::-webkit-scrollbar{width:6px}
        .avail-scroll-body::-webkit-scrollbar-track{background:#f1ede8;border-radius:10px}
        .avail-scroll-body::-webkit-scrollbar-thumb{background:#c9b99a;border-radius:10px}
        .avail-tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:12px}
        .avail-tbl-wrap::-webkit-scrollbar{height:5px}
        .avail-tbl-wrap::-webkit-scrollbar-track{background:#f1ede8;border-radius:10px}
        .avail-tbl-wrap::-webkit-scrollbar-thumb{background:#c9b99a;border-radius:10px}
        .avail-hdr-inner{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
        .avail-hdr-stats{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
        .avail-qc-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}
        .avail-qc-field{min-width:140px;flex:1 1 0}
        .avail-qc-times{display:flex;gap:8px;flex:1 1 200px;min-width:200px;transition:opacity 0.2s}
        @media(max-width:540px){
          .avail-hdr-stats .avail-stat-pip{display:none}
          .avail-hdr-inner{gap:6px; flex-direction: column; align-items: flex-start; }
          .avail-qc-times { flex-direction: column; min-width: 0; gap: 10px; }
          .avail-qc-field { width: 100%; flex: 1 1 100%; }
          .avail-qc-row button { width: 100%; margin-top: 4px; }
        }
      `;
      document.head.appendChild(el);
    }
  }, []);

  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 640);
  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (settingsLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 180, gap: 10, color: '#8b7d6b' }}>
        <span style={{ fontSize: 20 }}>⏳</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Loading schedule settings…</span>
      </div>
    );
  }

  return (
    <div className="avail-scroll-body">
      {/* Table / List Header */}
      <div style={{ background: '#1a3a7a', borderRadius: 12, padding: '12px 16px', boxShadow: '0 4px 20px rgba(13,36,97,0.12)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="avail-hdr-inner">
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, color: '#fff', fontWeight: 700 }}>Weekly Schedule</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{wlabel}</div>
          </div>
          <div className="avail-hdr-stats">
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => { setWeekOffset(o => o - 1); setResult(null); }} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}><i className="bi bi-chevron-left" /></button>
              <button onClick={() => setWeekOffset(0)} style={{ background: weekOffset === 0 ? 'rgba(201,162,39,0.3)' : 'rgba(255,255,255,0.08)', border: `1px solid ${weekOffset === 0 ? '#c9a227' : 'rgba(255,255,255,0.15)'}`, color: weekOffset === 0 ? '#f0c950' : 'rgba(255,255,255,0.7)', padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Today</button>
              <button onClick={() => { setWeekOffset(o => o + 1); setResult(null); }} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}><i className="bi bi-chevron-right" /></button>
            </div>
            {!isMobileView && [{ v: `${fc}`, l: 'Free', c: '#4ade80', bg: 'rgba(74,222,128,0.12)' }, { v: `${bc2}`, l: 'Booked', c: '#f87171', bg: 'rgba(248,113,113,0.12)' }, { v: `${up}%`, l: 'Used', c: '#c9a227', bg: 'rgba(201,162,39,0.14)' }].map(s => (
              <div key={s.l} className="avail-stat-pip" style={{ background: s.bg, borderRadius: 8, padding: '4px 12px', border: `1px solid ${s.c}30`, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: s.c, lineHeight: 1 }}>{s.v}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)', marginTop: 2, fontWeight: 700, textTransform: 'uppercase' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Schedule Area */}
      {isMobileView ? (
        /* ── MOBILE: Vertical Card List ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {wh.map((h, idx) => {
            const status = rows[0].slots[idx];
            const type = status.type || status;
            const st = SLOT_STYLE[type];
            return (
              <div key={idx} style={{ 
                background: h.isToday ? '#fffdf5' : '#fff', 
                border: `1.5px solid ${h.isToday ? '#c9a22740' : '#e2ddd6'}`,
                borderRadius: 12,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                boxShadow: h.isToday ? '0 4px 12px rgba(201,162,39,0.08)' : '0 2px 6px rgba(0,0,0,0.02)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ textAlign: 'center', minWidth: 40 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: h.isToday ? '#c9a227' : '#8b7d6b', textTransform: 'uppercase' }}>{h.day}</div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: '#0d2461' }}>{h.date.split(' ')[1]}</div>
                  </div>
                  <div style={{ width: 2, height: 24, background: '#e2ddd6' }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1a2e5a' }}>{h.date}</div>
                    {status.free && <div style={{ fontSize: 10, color: '#15803d', fontWeight: 600, marginTop: 2 }}>{status.free}</div>}
                  </div>
                </div>
                <div style={{ 
                  background: st.bg, 
                  color: st.color, 
                  fontSize: 10, 
                  fontWeight: 800, 
                  padding: '4px 12px', 
                  borderRadius: 20, 
                  border: `1px solid ${st.color}30`,
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px'
                }}>
                  {st.label}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── DESKTOP: Traditional Table ── */
        <div className="avail-tbl-wrap" style={{ border: '1px solid #e2ddd6', boxShadow: '0 2px 16px rgba(13,36,97,0.07)', overflowX: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' }}>
            <thead>
              <tr style={{ background: '#0d2461' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'rgba(255,255,255,0.5)', fontSize: 10, letterSpacing: '0.09em', textTransform: 'uppercase', borderRight: '1px solid rgba(255,255,255,0.08)' }}>Schedule</th>
                {wh.map((h, idx) => (
                  <th key={idx} style={{ padding: '12px 4px', textAlign: 'center', borderRight: idx < wh.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none', background: h.isToday ? 'rgba(201,162,39,0.2)' : 'transparent' }}>
                    <div style={{ fontWeight: 800, fontSize: 12, color: h.isToday ? '#f0c950' : '#fff' }}>{h.day}</div>
                    <div style={{ fontWeight: 400, fontSize: 10, color: h.isToday ? 'rgba(240,201,80,0.7)' : 'rgba(255,255,255,0.42)', marginTop: 2 }}>{h.date}</div>
                    {h.isToday && <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#f0c950', margin: '4px auto 0' }} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} style={{ borderBottom: ri < rows.length - 1 ? '1px solid #ede8df' : 'none', background: ri % 2 === 0 ? '#fff' : '#fdfbf8' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: 13, color: '#1a2e5a', borderRight: '1px solid #ede8df', background: ri % 2 === 0 ? '#f9f6f1' : '#f4f0e8', minWidth: '130px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#c9a227', boxShadow: '0 0 0 3px #c9a22722' }} />
                      {row.label}
                    </div>
                  </td>
                  {row.slots.map((s, si) => { 
                    const type = s.type || s;
                    const st = SLOT_STYLE[type]; 
                    return (
                      <td key={si} style={{ padding: '10px 4px', textAlign: 'center', borderRight: si < row.slots.length - 1 ? '1px solid #ede8df' : 'none' }}>
                        <div 
                          title={s.free ? `Available: ${s.free}` : ''}
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: st.bg, color: st.color, fontSize: 11, fontWeight: 700, height: 28, width: '90%', maxWidth: 80, borderRadius: 8, border: `1px solid ${st.color}25`, cursor: s.free ? 'help' : 'default' }}>
                          {st.label}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Legend + Stats bar */}
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', paddingTop: 2 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: '#b0a898', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Legend</span>
          {[{ bg: '#f0fdf4', c: '#15803d', l: 'Free' }, { bg: '#fde8e8', c: '#842029', l: 'Booked' }, { bg: '#fef9e7', c: '#856404', l: 'Partial' }].map(({ bg, c, l }) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 32, height: 18, borderRadius: 5, background: bg, border: `1px solid ${c}22` }} />
              <span style={{ fontSize: 12, color: '#6b6355', fontWeight: 600 }}>{l}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', paddingTop: 2 }}>
          {stats.map(t => (
            <div key={t.label} style={{ minWidth: 68 }}>
              <div style={{ fontSize: 9.5, fontWeight: 700, color: '#a89a7a', marginBottom: 4 }}>{t.label}</div>
              <div style={{ height: 5, borderRadius: 10, background: '#ece8df', overflow: 'hidden', width: 68 }}>
                <div style={{ height: '100%', width: `${(t.used / t.total) * 100}%`, background: t.color, borderRadius: 10 }} />
              </div>
              <div style={{ fontSize: 9, color: t.color, fontWeight: 700, marginTop: 3 }}>{t.used}/{t.total} days booked</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick check form */}
      <div style={{ background: '#f9f6f1', borderRadius: 12, padding: '14px 16px', border: '1px solid #e2ddd6', boxShadow: '0 1px 8px rgba(13,36,97,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 13.5, color: '#0d2461', fontWeight: 700 }}>Quick Availability Check</div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', userSelect: 'none' }}>
            <input 
              type="checkbox" 
              checked={isFullDay} 
              onChange={(e) => setIsFullDay(e.target.checked)}
              style={{ width: 14, height: 14, cursor: 'pointer' }}
            />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#8b7d6b' }}>Full Day Booking</span>
          </label>
        </div>
        <div className="avail-qc-row">
          <div className="avail-qc-field" style={{ flexGrow: 1 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: '#8b7d6b', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>Date</label>
            <input 
              type="date" 
              className="form-input" 
              min={new Date().toISOString().split('T')[0]}
              style={{ fontSize: 12.5, height: 36, width: '100%' }}
              value={qDate}
              onChange={(e) => setQDate(e.target.value)}
            />
          </div>
          <div className="avail-qc-times" style={{ opacity: isFullDay ? 0.4 : 1, pointerEvents: isFullDay ? 'none' : 'auto' }}>
            <div className="avail-qc-field">
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: '#8b7d6b', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>Start Time</label>
              <select 
                className="form-input form-select" 
                style={{ fontSize: 12.5, height: 36, width: '100%' }}
                value={qStartTime}
                onChange={(e) => setQStartTime(e.target.value)}
                disabled={isFullDay}
              >
                {TIME_SLOTS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="avail-qc-field">
              <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: '#8b7d6b', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>End Time</label>
              <select 
                className="form-input form-select" 
                style={{ fontSize: 12.5, height: 36, width: '100%' }}
                value={qEndTime}
                onChange={(e) => setQEndTime(e.target.value)}
                disabled={isFullDay}
              >
                {TIME_SLOTS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <button className="btn-primary" onClick={check} disabled={checking} style={{ height: 36, fontSize: 12.5, whiteSpace: 'nowrap', padding: '0 16px', flexShrink: 0 }}>
            {checking ? <><i className="bi bi-hourglass-split" /> Checking…</> : <><i className="bi bi-search" /> Check</>}
          </button>
        </div>
        {result && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: result.available ? 'linear-gradient(135deg,#f0fdf4,#dcfce7)' : 'linear-gradient(135deg,#fdf2f2,#fecaca)', border: `1px solid ${result.available ? '#86efac' : '#fca5a5'}`, borderRadius: 9, padding: '10px 14px', marginTop: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, color: result.available ? '#15803d' : '#842029', fontSize: 12 }}>
                {result.available ? '✓ Available' : '✕ Not Available'}
              </div>
              <div style={{ fontSize: 11, color: result.available ? '#166534' : '#64151b' }}>
                 {result.available ? <span>We have open windows in this slot.</span> : <span>{result.message || 'We are booked out for this slot.'}</span>}
              </div>
              {result.suggestedSlot && (
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#842029' }}>💡 Suggested:</span>
                  <button 
                    onClick={() => {
                        const d = new Date(result.suggestedSlot);
                        setQStartTime(d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
                        setQEndTime(d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
                        setResult(null);
                    }}
                    style={{ background: '#fff', border: '1px solid #842029', borderRadius: 4, padding: '2px 6px', fontSize: 10, fontWeight: 700, cursor: 'pointer', color: '#842029' }}
                  >
                    Apply {new Date(result.suggestedSlot).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </button>
                </div>
              )}
            </div>
            {result.available && (
               <button onClick={handleBookNow} style={{ background: '#15803d', color: '#fff', border: 'none', borderRadius: 7, padding: '7px 14px', fontWeight: 700, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
                 Book Now →
               </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
