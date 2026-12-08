import { useNavigate } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import { SectionHead, StatusBadge, Modal } from '../ui'
import toast from 'react-hot-toast'
import AvailabilityModal from '../ui/AvailabilityModal'

// ── Date Parser: handles "Jan 15, 2025", "Jan 15, 2025 – Jan 17, 2025", "2025-01-15" ──
const parseBookingDate = (dateStr) => {
  if (!dateStr) return null
  // Already ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr
  // Range like "Jan 15, 2025 – Jan 17, 2025" — take start date
  const first = dateStr.split(' – ')[0].trim()
  const parsed = new Date(first)
  if (isNaN(parsed.getTime())) return null
  const y = parsed.getFullYear()
  const m = String(parsed.getMonth() + 1).padStart(2, '0')
  const d = String(parsed.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// ── SVG Icon Library ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 18, color = '#374151', className = '' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    alertTriangle: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    creditCard: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
    clock: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    plus: (
      <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 2.5 }} width={size} height={size}>
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
    calendarCheck: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <polyline points="9 16 11 18 15 14" />
      </svg>
    ),
    target: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    ),
    trending: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
    chevronRight: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <polyline points="9 18 15 12 9 6" />
      </svg>
    ),
  }
  return (
    <span className={`d-inline-flex align-items-center justify-content-center flex-shrink-0 ${className}`}>
      {icons[name] || null}
    </span>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
const STAT_THEME = {
  'sc-blue': { grad: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)', iconColor: '#0369a1', valueColor: '#0c4a6e', labelColor: '#0369a1', changeColor: '#0284c7' },
  'sc-rose': { grad: 'linear-gradient(135deg, #fff1f2 0%, #fecdd3 100%)', iconColor: '#be123c', valueColor: '#881337', labelColor: '#be123c', changeColor: '#e11d48' },
  'sc-amber': { grad: 'linear-gradient(135deg, #fffbeb 0%, #fde68a 100%)', iconColor: '#b45309', valueColor: '#78350f', labelColor: '#b45309', changeColor: '#d97706' },
}

function StatCard({ iconName, value, label, change, colorClass, delay = 0, subLabel }) {
  const theme = STAT_THEME[colorClass] || STAT_THEME['sc-blue']
  const [isSmall, setIsSmall] = useState(window.innerWidth < 420)

  useEffect(() => {
    const handleResize = () => setIsSmall(window.innerWidth < 420)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div
      className="fade-up"
      style={{
        animationDelay: `${delay}s`,
        background: theme.grad,
        borderRadius: 22,
        padding: isSmall ? '14px' : '18px 20px',
        display: 'flex',
        flexDirection: isSmall ? 'column' : 'row',
        alignItems: isSmall ? 'flex-start' : 'center',
        gap: isSmall ? 8 : 16,
        height: '100%',
        boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
        border: '1px solid rgba(255,255,255,0.45)',
        position: 'relative',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'default',
        overflow: 'hidden',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 36px rgba(0,0,0,0.08)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.04)' }}
    >
      <div style={{ position: 'absolute', right: -15, top: -15, width: 90, height: 90, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', filter: 'blur(25px)', pointerEvents: 'none' }} />
      <div style={{ width: isSmall ? 40 : 48, height: isSmall ? 40 : 48, borderRadius: 15, background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(0,0,0,0.05)' }}>
        <Icon name={iconName} size={isSmall ? 20 : 24} color={theme.iconColor} />
      </div>
      <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 2 }}>
        <div style={{ fontSize: isSmall ? 9.5 : 11, fontWeight: 800, color: theme.labelColor, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2, opacity: 0.85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
        <div style={{ fontSize: isSmall ? 20 : 26, fontWeight: 950, color: theme.valueColor, letterSpacing: -0.5, lineHeight: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</div>
        {subLabel && (
          <div style={{ fontSize: isSmall ? 10 : 11, fontWeight: 700, color: theme.valueColor, opacity: 0.7, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {subLabel}
          </div>
        )}
        <div style={{ fontSize: isSmall ? 10 : 11.5, fontWeight: 700, color: theme.changeColor, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: theme.changeColor, opacity: 0.6, flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{change}</span>
        </div>
      </div>
    </div>
  )
}

// ── Greeting SVG Icons ────────────────────────────────────────────────────────
function MorningIcon() {
  return (
    <svg viewBox="0 0 48 48" width={28} height={28} fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 0 8px rgba(255,200,0,0.55))', flexShrink: 0 }}>
      <circle cx="20" cy="20" r="8" fill="#f0c950" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180
        const x1 = 20 + 11 * Math.cos(rad), y1 = 20 + 11 * Math.sin(rad)
        const x2 = 20 + 15 * Math.cos(rad), y2 = 20 + 15 * Math.sin(rad)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f0c950" strokeWidth="2" strokeLinecap="round" />
      })}
      <path d="M28 34c0-3.314 2.686-6 6-6 .35 0 .693.03 1.027.088C34.252 25.148 31.342 23 28 23c-.463 0-.916.05-1.352.143A6.5 6.5 0 0 0 14 26.5C14 30.09 16.91 33 20.5 33H28z" fill="#c9d8f0" />
      <path d="M44 40c0-2.21-1.79-4-4-4-.233 0-.462.02-.685.059C38.835 33.432 36.622 32 34 32c-.309 0-.611.034-.903.096A4.333 4.333 0 0 0 24 34.333C24 36.906 26.094 39 28.667 39H44z" fill="#dce8f7" />
    </svg>
  )
}

function AfternoonIcon() {
  return (
    <svg viewBox="0 0 40 40" width={28} height={28} fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 0 10px rgba(255,200,0,0.65))', flexShrink: 0 }}>
      <defs>
        <radialGradient id="sunGradAfternoon" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#fff7a0" />
          <stop offset="100%" stopColor="#f0a800" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="9" fill="url(#sunGradAfternoon)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180
        const x1 = 20 + 12 * Math.cos(rad), y1 = 20 + 12 * Math.sin(rad)
        const x2 = 20 + 16.5 * Math.cos(rad), y2 = 20 + 16.5 * Math.sin(rad)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f0c950" strokeWidth="2.2" strokeLinecap="round" />
      })}
    </svg>
  )
}

function EveningIcon() {
  return (
    <svg viewBox="0 0 40 40" width={28} height={28} fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 0 8px rgba(201,162,39,0.55))', flexShrink: 0 }}>
      <path d="M26 20a10 10 0 1 1-10-10 8 8 0 0 0 10 10z" fill="#c9a227" />
      <circle cx="32" cy="10" r="1.3" fill="#fff" opacity="0.9" />
      <circle cx="28" cy="6" r="0.9" fill="#fff" opacity="0.7" />
      <circle cx="35" cy="17" r="1" fill="#fff" opacity="0.75" />
      <circle cx="10" cy="8" r="1" fill="#fff" opacity="0.5" />
      <circle cx="36" cy="28" r="0.8" fill="#fff" opacity="0.45" />
      <line x1="31" y1="7" x2="31" y2="5" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
      <line x1="30" y1="6" x2="32" y2="6" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

// ── Welcome Bar (no weather pill) ─────────────────────────────────────────────
function WelcomeBar() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(tick)
  }, [])

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const dayName = dayNames[now.getDay()]
  const date = now.getDate()
  const month = monthNames[now.getMonth()]
  const year = now.getFullYear()
  const hours = now.getHours()
  const mins = String(now.getMinutes()).padStart(2, '0')
  const secs = String(now.getSeconds()).padStart(2, '0')
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const h12 = hours % 12 || 12
  const greeting = hours < 12 ? 'Good Morning' : hours < 17 ? 'Good Afternoon' : 'Good Evening'

  const GreetIcon = () => {
    if (hours < 12) return <MorningIcon />
    if (hours < 17) return <AfternoonIcon />
    return <EveningIcon />
  }

  return (
    <div style={{ background: 'var(--bg, #f1f5fb)', padding: '10px 16px 0' }}>
      <style>{`
        .wb-root {
          position: relative; overflow: hidden;
          background: linear-gradient(105deg, #071540 0%, #0d2461 50%, #0a1c55 100%);
          border: 1.5px solid rgba(201,162,39,0.35); border-radius: 14px;
          padding: 12px 20px; display: flex; align-items: center;
          justify-content: space-between; gap: 12px; min-height: 64px;
          box-shadow: 0 4px 24px rgba(13,36,97,0.18), 0 1px 0 rgba(201,162,39,0.12);
          flex-wrap: wrap;
        }
        .wb-left  { position: relative; display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
        .wb-right { position: relative; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .wb-clock {
          display: flex; align-items: center; gap: 6px;
          background: rgba(201,162,39,0.12); border: 1px solid rgba(201,162,39,0.3);
          border-radius: 8px; padding: 5px 12px; white-space: nowrap;
        }
        .wb-greeting { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #c9a227; letter-spacing: 0.4px; line-height: 1.2; }
        .wb-date     { font-family: 'Nunito', sans-serif; font-size: 12.5px; font-weight: 600; color: rgba(255,255,255,0.42); margin-top: 2px; letter-spacing: 0.2px; }
        .wb-time     { font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 800; color: rgba(255,255,255,0.85); font-variant-numeric: tabular-nums; letter-spacing: 0.6px; }
        .wb-secs     { color: rgba(255,255,255,0.3); }
        .wb-ampm     { font-size: 10px; color: #c9a227; font-weight: 800; letter-spacing: 0.8px; }
        @media (max-width: 767px) {
          .wb-root     { padding: 10px 14px; gap: 8px; }
          .wb-greeting { font-size: 16px !important; }
          .wb-date     { font-size: 11px !important; }
          .wb-secs     { display: none; }
          .wb-clock    { padding: 4px 10px; }
        }
        @media (max-width: 539px) {
          .wb-root  { flex-direction: column; align-items: flex-start; min-height: unset; padding: 12px 14px; }
          .wb-right { width: 100%; }
          .wb-date  { display: none; }
        }
        @media (max-width: 359px) {
          .wb-clock    { display: none; }
          .wb-greeting { font-size: 15px !important; }
        }
      `}</style>
      <div className="wb-root">
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.2, backgroundImage: 'radial-gradient(rgba(201,162,39,0.4) 1px,transparent 1px)', backgroundSize: '22px 22px' }} />
        <div style={{ position: 'absolute', left: -60, top: '50%', transform: 'translateY(-50%)', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,162,39,0.16) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: -40, top: '50%', transform: 'translateY(-50%)', width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle,rgba(201,162,39,0.1) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div className="wb-left">
          <GreetIcon />
          <div>
            <div className="wb-greeting">{greeting}, Admin!</div>
            <div className="wb-date">{dayName}, {date} {month} {year}</div>
          </div>
        </div>
        <div className="wb-right">
          <div className="wb-clock">
            <Icon name="clock" size={13} color="rgba(201,162,39,0.65)" />
            <span className="wb-time">
              {h12}:{mins}<span className="wb-secs">:{secs}</span>{' '}
              <span className="wb-ampm">{ampm}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Quick Actions ─────────────────────────────────────────────────────────────
function QuickActions({ onNewBooking, onCheckAvailability }) {
  return (
    <div style={{ background: 'var(--bg, #f1f5fb)', padding: '10px 16px 0' }}>
      <style>{`
        .qa-wrap { display: flex; gap: 12px; flex-wrap: wrap; }
        .qa-btn  {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 13px 20px; border-radius: 12px; border: none; cursor: pointer;
          font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 800;
          letter-spacing: 0.2px; transition: transform 0.15s, filter 0.15s, box-shadow 0.15s;
          flex: 1; min-width: 180px; justify-content: center;
        }
        .qa-btn:hover { transform: translateY(-2px); }
        .qa-btn-primary   { background: linear-gradient(135deg,#c9a227 0%,#f0c950 100%); color: #0a1628; box-shadow: 0 4px 18px rgba(201,162,39,0.38); }
        .qa-btn-primary:hover  { filter: brightness(1.08); box-shadow: 0 6px 24px rgba(201,162,39,0.52); }
        .qa-btn-secondary { background: #fff; color: #0d2461; border: 2px solid #0d246128; box-shadow: 0 2px 10px rgba(13,36,97,0.08); }
        .qa-btn-secondary:hover { background: #f5f0e0; border-color: #c9a22760; box-shadow: 0 4px 16px rgba(13,36,97,0.12); }
        .qa-btn-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .qa-btn-primary  .qa-btn-icon { background: rgba(10,22,40,0.15); }
        .qa-btn-secondary .qa-btn-icon { background: #0d24610f; }
        .qa-btn-label    { display: flex; flex-direction: column; align-items: flex-start; text-align: left; }
        .qa-btn-title    { font-size: 15px; font-weight: 800; line-height: 1.2; }
        .qa-btn-subtitle { font-size: 11px; font-weight: 600; opacity: 0.65; margin-top: 1px; }
        @media (max-width: 479px) {
          .qa-btn { font-size: 13px; padding: 11px 14px; min-width: 0; width: 100%; flex: 1 1 100%; }
          .qa-btn-title    { font-size: 13px; }
          .qa-btn-subtitle { font-size: 10.5px; }
        }
      `}</style>
      <div className="qa-wrap">
        <button className="qa-btn qa-btn-primary" onClick={onNewBooking}>
          <div className="qa-btn-icon"><Icon name="plus" size={18} color="#0a1628" /></div>
          <div className="qa-btn-label">
            <span className="qa-btn-title">New Booking</span>
            <span className="qa-btn-subtitle">Create a new event booking</span>
          </div>
        </button>
        <button className="qa-btn qa-btn-secondary" onClick={onCheckAvailability}>
          <div className="qa-btn-icon"><Icon name="calendarCheck" size={18} color="#0d2461" /></div>
          <div className="qa-btn-label">
            <span className="qa-btn-title">Check Availability</span>
            <span className="qa-btn-subtitle">View lawn schedule &amp; slots</span>
          </div>
        </button>
      </div>
    </div>
  )
}

// ── Activity Timeline Item ────────────────────────────────────────────────────
function TimelineItem({ b, onClick, delay, isToday }) {
  return (
    <div className="fade-up" style={{ animationDelay: `${delay}s`, position: 'relative', paddingLeft: 24, marginBottom: 20 }}>
      <div style={{ position: 'absolute', left: 4, top: 22, bottom: -20, width: 2, background: '#e2e8f0', zIndex: 1 }} />
      <div style={{
        position: 'absolute', left: 0, top: 6, width: 10, height: 10, borderRadius: '50%',
        background: isToday ? '#22c55e' : '#c9a227',
        border: '2px solid #fff', zIndex: 2,
        boxShadow: isToday ? '0 0 0 3px rgba(34,197,94,0.2)' : '0 0 0 2px #f1f5fb'
      }} />
      <div
        onClick={onClick}
        style={{
          background: '#fff', borderRadius: 12, padding: '14px 16px',
          border: isToday ? '1px solid rgba(34,197,94,0.25)' : '1px solid #eef2f8',
          cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.02)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: isToday ? '#15803d' : '#c9a227', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {b.date} · {b.time}
              </div>
              {isToday && (
                <span style={{ fontSize: 9, fontWeight: 800, background: '#dcfce7', color: '#15803d', padding: '1px 6px', borderRadius: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                  TODAY
                </span>
              )}
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0d2461', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.client}</div>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.etype} · {b.pkg}</div>
          </div>
          <Icon name="chevronRight" size={16} color="#cbd5e1" />
        </div>
      </div>
    </div>
  )
}

// ── Trending Mix (fully dynamic) ──────────────────────────────────────────────
function TrendingMix({ bookings }) {
  const etypeCounts = bookings.reduce((acc, b) => {
    if (b.etype) acc[b.etype] = (acc[b.etype] || 0) + 1
    return acc
  }, {})

  const pkgCounts = bookings.reduce((acc, b) => {
    if (b.pkg) acc[b.pkg] = (acc[b.pkg] || 0) + 1
    return acc
  }, {})

  const topEtypes = Object.entries(etypeCounts).sort((a, b) => b[1] - a[1]).slice(0, 4)
  const topPkgs = Object.entries(pkgCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)
  const total = bookings.length

  return (
    <div className="card" style={{ padding: 24, borderRadius: 16, border: '1px solid #eef2f8', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <Icon name="trending" size={15} color="#c9a227" />
        <div style={{ fontSize: 14, fontWeight: 800, color: '#0d2461' }}>Trending Mix</div>
        <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: '#94a3b8' }}>{total} total</span>
      </div>

      {bookings.length === 0 ? (
        <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', padding: '16px 0' }}>No event data available</div>
      ) : (
        <>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>By Event Type</div>
            {topEtypes.map(([type, count], i) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0
              const barColors = ['#c9a227', '#0369a1', '#15803d', '#be123c']
              return (
                <div key={type} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '65%' }}>{type}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: barColors[i % barColors.length] }}>
                      {count} <span style={{ color: '#94a3b8', fontWeight: 600 }}>({pct}%)</span>
                    </span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5fb', borderRadius: 10, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: barColors[i % barColors.length], borderRadius: 10, transition: 'width 1s ease-out' }} />
                  </div>
                </div>
              )
            })}
          </div>

          {topPkgs.length > 0 && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Top Packages</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {topPkgs.map(([pkg, count]) => (
                  <div key={pkg} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', background: '#fff', border: '1px solid #eef2f8', borderRadius: 20, fontSize: 11, fontWeight: 700, color: '#475569' }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 100 }}>{pkg}</span>
                    <span style={{ padding: '1px 5px', background: '#f1f5fb', borderRadius: 6, fontSize: 10, color: '#c9a227', flexShrink: 0 }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState(null)
  const [showAvailModal, setShowAvailModal] = useState(false)
  const [bookings, setBookings] = useState([])
  const [bookingLoading, setBookingLoading] = useState(true)
  const [search, setSearch] = useState('')

  // today as YYYY-MM-DD for reliable comparison
  const today = new Date().toISOString().split('T')[0]

  const fetchDashboardData = useCallback(async () => {
    try {
      const { data: statsData } = await api.get('/dashboard/stats')
      setStats([
        {
          iconName: 'target',
          value: '0',
          label: "Today's Mission",
          change: 'Active slots today',
          colorClass: 'sc-blue',
          _isTodayMission: true,
        },
        {
          iconName: 'creditCard',
          value: `₹${(statsData.unpaidRevenue ?? 0).toLocaleString()}`,
          label: 'Dues to Collect',
          change: 'Action required',
          colorClass: 'sc-rose',
        },
        {
          iconName: 'alertTriangle',
          value: (statsData.pendingBookings ?? 0).toString(),
          label: 'Pending Approvals',
          change: 'Requires review',
          colorClass: 'sc-amber',
        },
      ])
    } catch (error) {
      console.error(error)
    }
  }, [])

  const fetchBookings = useCallback(async () => {
    setBookingLoading(true)
    try {
      const { data } = await api.get('/bookings')
      if (Array.isArray(data)) setBookings(data)
    } catch {
      toast.error('Could not load bookings')
    } finally {
      setBookingLoading(false)
    }
  }, [])

  useEffect(() => { fetchDashboardData() }, [fetchDashboardData])
  useEffect(() => { fetchBookings() }, [fetchBookings])

  // ── Today's events: parse "Jan 15, 2025" → "2025-01-15" before comparing ──
  const todayEvents = bookings.filter(b =>
    parseBookingDate(b.date) === today && b.status !== 'cancelled'
  )

  const todaySubLabel = todayEvents.length > 0
    ? todayEvents
      .map(b => b.etype || b.client)
      .filter(Boolean)
      .slice(0, 2)
      .join(', ') + (todayEvents.length > 2 ? ` +${todayEvents.length - 2} more` : '')
    : null

  // Inject subLabel into Today's Mission stat after bookings load
  const enrichedStats = stats
  ? stats.map(s =>
      s._isTodayMission
        ? { ...s, value: todayEvents.length.toString(), subLabel: todaySubLabel }
        : s
    )
  : null

  // ── Upcoming: parse date, compare to today, sort ascending ───────────────
  const upcomingFiltered = bookings
    .filter(b => {
      const matchSearch =
        (b.client || '').toLowerCase().includes(search.toLowerCase()) ||
        (b.etype || '').toLowerCase().includes(search.toLowerCase()) ||
        (b.pkg || '').toLowerCase().includes(search.toLowerCase())
      const isoDate = parseBookingDate(b.date)
      // isoDate >= today means today AND future; exclude cancelled
      const isUpcoming = isoDate !== null && isoDate >= today && b.status !== 'cancelled'
      return matchSearch && isUpcoming
    })
    .sort((a, b) => {
      const dateA = parseBookingDate(a.date) || ''
      const dateB = parseBookingDate(b.date) || ''
      if (dateA !== dateB) return dateA.localeCompare(dateB)
      // secondary sort by time
      return (a.time || '').localeCompare(b.time || '')
    })

  return (
    <>
      <WelcomeBar />

      <QuickActions
        onNewBooking={() => navigate('/bookings/new')}
        onCheckAvailability={() => setShowAvailModal(true)}
      />

      <div className="page-wrap">
        <style>{`
          @media (max-width: 575px) {
            .page-wrap { padding-left: 12px !important; padding-right: 12px !important; }
          }
          .dash-stat-col { transition: all 0.3s; }
        `}</style>

        {/* ── Stats Row ── */}
        <div className="row g-3 mb-4">
          {enrichedStats && !bookingLoading
            ? enrichedStats.map((s, i) => (
              <div key={i} className="col-12 col-sm-6 col-lg-4 dash-stat-col">
                <StatCard {...s} delay={i * 0.06} />
              </div>
            ))
            : <div style={{ fontWeight: 'bold', margin: '20px 0', paddingLeft: 15 }}>Loading statistics…</div>
          }
        </div>

        {/* ── Dashboard Content ── */}
        <div className="row g-4">

          {/* Left: Activity Timeline */}
          <div className="col-12 col-lg-8">
            <div className="card h-100" style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}>
              <SectionHead
                title="Activity Timeline"
                subtitle={
                  bookingLoading
                    ? 'Loading next shifts…'
                    : upcomingFiltered.length > 0
                      ? `${upcomingFiltered.length} upcoming event${upcomingFiltered.length !== 1 ? 's' : ''}`
                      : 'Your next major assignments'
                }
                action={
                  <button className="btn-ghost btn-sm" onClick={() => navigate('/bookings')}>
                    View All <Icon name="chevronRight" size={12} color="#c9a227" />
                  </button>
                }
              />
              <div style={{ marginTop: 20 }}>
                {bookingLoading ? (
                  <div style={{ padding: 20, color: '#94a3b8', fontSize: 13, fontWeight: 600 }}>Syncing timeline…</div>
                ) : upcomingFiltered.length === 0 ? (
                  <div style={{ padding: 40, textAlign: 'center', background: '#fff', borderRadius: 16, border: '1.5px dashed #e2e8f0' }}>
                    <Icon name="calendarCheck" size={32} color="#e2e8f0" />
                    <div style={{ marginTop: 12, color: '#94a3b8', fontSize: 14, fontWeight: 700 }}>No upcoming events scheduled</div>
                  </div>
                ) : (
                  upcomingFiltered.slice(0, 5).map((b, i) => (
                    <TimelineItem
                      key={b._id}
                      b={b}
                      onClick={() => navigate('/bookings')}
                      delay={i * 0.08}
                      isToday={parseBookingDate(b.date) === today}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Dynamic Trending Mix */}
          <div className="col-12 col-lg-4">
            <TrendingMix bookings={bookings} />
          </div>

        </div>
      </div>

      {/* ── Availability Modal ── */}
      <Modal open={showAvailModal} onClose={() => setShowAvailModal(false)} title="Lawn Availability" size="lg">
        <AvailabilityModal onClose={() => setShowAvailModal(false)} />
      </Modal>
    </>
  )
}