import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { SectionHead, Modal } from '../ui'
import toast from 'react-hot-toast'
import AvailabilityModal from '../ui/AvailabilityModal'
import { io } from 'socket.io-client'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const EV_COLORS = {
  'ev-green': { bc: '#16a34a', bg: '#f0fdf4' },
  'ev-amber': { bc: '#c9a227', bg: '#fffbe6' },
  'ev-blue':  { bc: '#4338ca', bg: '#eef0ff' },
  'ev-rose':  { bc: '#e11d48', bg: '#fff1f2' },
}

const CAT_OPTIONS = [
  { label: 'Maintenance',     cls: 'ev-green' },
  { label: 'Fertilization',   cls: 'ev-amber' },
  { label: 'Admin',           cls: 'ev-blue'  },
  { label: 'Events / Packages', cls: 'ev-rose' },
]

function getDaysInMonth(year, month) { return new Date(year, month + 1, 0).getDate() }
function getStartDay(year, month)    { return new Date(year, month, 1).getDay() }

// ── useMediaQuery ─────────────────────────────────────────────────────────────
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  )
  useEffect(() => {
    const mql = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [query])
  return matches
}

// ── Hover Tooltip ─────────────────────────────────────────────────────────────
function HoverTooltip({ events, day, visible, position }) {
  if (!visible || !events || events.length === 0) return null
  return (
    <div style={{
      position: 'fixed',
      top: position.y,
      left: position.x,
      zIndex: 9999,
      background: 'var(--card,#fff)',
      border: '1px solid var(--border,#e5e7eb)',
      borderRadius: 10,
      boxShadow: '0 8px 30px rgba(0,0,0,0.13)',
      padding: '10px 13px',
      minWidth: 190,
      maxWidth: 230,
      pointerEvents: 'none',
      animation: 'tooltipFadeIn 0.15s ease',
    }}>
      <div style={{
        fontWeight: 700,
        fontSize: 10,
        color: 'var(--muted,#888)',
        marginBottom: 8,
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
      }}>
        {day} · {events.length} event{events.length !== 1 ? 's' : ''}
      </div>
      {events.map((e, i) => {
        const colors = EV_COLORS[e.c] || { bc: '#999', bg: '#f5f5f5' }
        return (
          <div key={i} style={{
            borderLeft: `3px solid ${colors.bc}`,
            background: colors.bg,
            borderRadius: '0 7px 7px 0',
            padding: '5px 9px',
            marginBottom: i < events.length - 1 ? 5 : 0,
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {e.t}
          </div>
        )
      })}
    </div>
  )
}

// ── Calendar Page ─────────────────────────────────────────────────────────────
export default function Calendar() {
  const navigate = useNavigate()
  const today  = new Date()
  const todayD = today.getDate()
  const todayM = today.getMonth()
  const todayY = today.getFullYear()

  const [viewYear, setViewYear]       = useState(todayY)
  const [viewMonth, setViewMonth]     = useState(todayM)
  const [bookings, setBookings]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [selected, setSelected]       = useState(null)
  const [showAvailModal, setShowAvailModal] = useState(false)
  const [hoveredDay, setHoveredDay]   = useState(null)
  const [tooltipPos, setTooltipPos]   = useState({ x: 0, y: 0 })
  const [customEvents, setCustomEvents] = useState({})
  const tooltipTimer = useRef(null)

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/bookings')
      setBookings(data)
    } catch (error) {
      console.error('Failed to fetch bookings', error)
      toast.error('Failed to fetch bookings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBookings()
    const apiUrl    = import.meta.env.VITE_API_URL || 'http://localhost:8080'
    const socketHost = apiUrl.replace(/\/api$/, '')
    const socket    = io(socketHost)
    socket.on('bookingsUpdated', () => {
      console.log('Real-time update: Refreshing bookings')
      fetchBookings()
    })
    return () => { socket.disconnect() }
  }, [fetchBookings])

  const categoryToCls = useCallback((etype) => {
    const map = {
      'Wedding':     'ev-rose',
      'Birthday':    'ev-amber',
      'Corporate':   'ev-blue',
      'Maintenance': 'ev-green',
      'Anniversary': 'ev-rose',
      'Graduation':  'ev-amber',
      'Reunion':     'ev-blue',
    }
    return map[etype] || 'ev-green'
  }, [])

  const apiEventsByDay = useMemo(() => {
    const events = {}
    bookings.forEach(b => {
      const date = b.start ? new Date(b.start) : (b.date ? new Date(b.date) : null)
      if (!date || isNaN(date.getTime())) return
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
      if (!events[key]) events[key] = []
      events[key].push({ t: `${b.etype}: ${b.client}`, c: categoryToCls(b.etype), crew: b.crew, time: b.time })
    })
    return events
  }, [bookings, categoryToCls])

  const isMobile = useMediaQuery('(max-width: 640px)')
  const isTablet = useMediaQuery('(max-width: 1199px)')

  // ── Build grid ──
  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const startDay    = getStartDay(viewYear, viewMonth)
  const prevDays    = getDaysInMonth(viewYear, viewMonth === 0 ? 11 : viewMonth - 1)
  const cells = []
  for (let i = 0; i < startDay; i++) cells.push({ d: prevDays - startDay + i + 1, other: true })
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === todayD && viewMonth === todayM && viewYear === todayY
    const custEvs = customEvents[`${viewYear}-${viewMonth}-${d}`] || []
    const apiEvs  = apiEventsByDay[`${viewYear}-${viewMonth}-${d}`] || []
    cells.push({ d, today: isToday, evs: [...custEvs, ...apiEvs] })
  }
  const rem = (7 - (startDay + daysInMonth) % 7) % 7
  for (let i = 1; i <= rem; i++) cells.push({ d: i, other: true })

  // ── Month nav ──
  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
    setSelected(null)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
    setSelected(null)
  }

  const totalEvs = cells.filter(c => !c.other).reduce((s, c) => s + (c.evs?.length || 0), 0)

  // ── Sidebar events ──
  const selCell  = selected ? cells.find(c => !c.other && c.d === selected) : null
  const todayKey = `${todayY}-${todayM}-${todayD}`
  const todayEvs = (apiEventsByDay[todayKey] || []).map(e => {
    const col = EV_COLORS[e.c] || { bc: '#999', bg: '#f5f5f5' }
    return { title: e.t, bc: col.bc, bg: col.bg, crew: e.crew || '-', time: e.time || '' }
  })
  const sidebarEvs = selected && selCell?.evs?.length
    ? selCell.evs.map(e => {
        const col = EV_COLORS[e.c] || { bc: '#999', bg: '#f5f5f5' }
        return { title: e.t, bc: col.bc, bg: col.bg, crew: e.crew || '-', time: e.time || '' }
      })
    : (selected ? [] : todayEvs)

  // ── Hover (desktop only) ──
  const handleMouseEnter = (e, cell) => {
    if (isMobile || cell.other || !cell.evs?.length) return
    clearTimeout(tooltipTimer.current)
    const r = e.currentTarget.getBoundingClientRect()
    let x = r.right + 8, y = r.top
    if (x + 240 > window.innerWidth)  x = r.left - 242
    if (y + 180 > window.innerHeight) y = window.innerHeight - 185
    setTooltipPos({ x, y })
    setHoveredDay({ d: cell.d, evs: cell.evs })
  }
  const handleMouseLeave = () => { tooltipTimer.current = setTimeout(() => setHoveredDay(null), 80) }

  const handleCellClick = (cell) => {
    if (cell.other) return
    setSelected(p => p === cell.d ? null : cell.d)
    if (isMobile && cell.d !== selected) {
      setTimeout(() => {
        document.getElementById('cal-sidebar')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 50)
    }
  }

  useEffect(() => () => clearTimeout(tooltipTimer.current), [])

  const defaultDate = selected
    ? `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(selected).padStart(2, '0')}`
    : ''

  return (
    <div className="page-wrap">
      <style>{`
        @keyframes tooltipFadeIn {
          from { opacity: 0; transform: translateY(4px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }

        /* ── Cell base - FIXED height, never grows ── */
        .cal-cell {
          transition: background 0.15s, box-shadow 0.15s, transform 0.13s;
          cursor: pointer;
          position: relative;
          padding: 5px 5px 4px;
          height: 72px;
          overflow: hidden;
        }
        @media (max-width: 768px) { .cal-grid .cal-cell { height: 58px; } }
        @media (max-width: 480px) { .cal-grid .cal-cell { height: 46px; } }

        @media (hover: hover) {
          .cal-cell:not(.other):hover {
            background: var(--hover-bg, #f8f6f0);
            box-shadow: 0 0 0 2px var(--gold, #c9a227);
            transform: scale(1.03);
            z-index: 2;
          }
        }
        .cal-cell.selected {
          background: var(--selected-bg, #f5f0e0) !important;
          box-shadow: 0 0 0 2.5px var(--gold, #c9a227) !important;
        }
        .cal-cell:active:not(.other) { transform: scale(0.97); }

        /* ── Dot strip - always pinned to bottom of cell ── */
        .cal-dot-bar {
          position: absolute;
          bottom: 5px;
          left: 5px;
          right: 5px;
          display: flex;
          align-items: center;
          gap: 3px;
          overflow: hidden;
        }
        .cal-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .cal-dot-more {
          font-size: 9px;
          font-weight: 700;
          color: var(--muted, #888);
          line-height: 1;
          flex-shrink: 0;
        }

        /* ── Sidebar animation ── */
        .sidebar-event-enter { animation: sidebarSlide 0.22s ease; }
        @keyframes sidebarSlide {
          from { opacity: 0; transform: translateX(10px); }
          to   { opacity: 1; transform: translateX(0);    }
        }

        /* ── Availability modal scroll ── */
        .avail-modal-body { max-height: calc(100vh - 160px); overflow-y: auto; padding-right: 2px; }
        .avail-modal-body::-webkit-scrollbar       { width: 5px; }
        .avail-modal-body::-webkit-scrollbar-track { background: #f1ede8; border-radius: 10px; }
        .avail-modal-body::-webkit-scrollbar-thumb { background: #c9b99a; border-radius: 10px; }
      `}</style>

      {/* Tooltip - desktop only */}
      {!isMobile && (
        <HoverTooltip
          events={hoveredDay?.evs}
          day={hoveredDay ? `${MONTH_SHORT[viewMonth]} ${hoveredDay.d}` : ''}
          visible={hoveredDay !== null}
          position={tooltipPos}
        />
      )}

      {/* ── Main layout ── */}
      <div style={{ display: 'grid', gridTemplateColumns: isTablet ? '1fr' : '1fr 280px', gap: 16, alignItems: 'start' }}>

        {/* ── Calendar Grid ── */}
        <div className="card fade-up" style={{ minWidth: 0 }}>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 8 }}>
            <button className="btn-secondary btn-sm" onClick={prevMonth}><i className="bi bi-chevron-left" /></button>
            <div style={{ textAlign: 'center', flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 17 : 22, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isMobile ? `${MONTH_SHORT[viewMonth]} ${viewYear}` : `${MONTH_NAMES[viewMonth]} ${viewYear}`}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{totalEvs} event{totalEvs !== 1 ? 's' : ''} this month</div>
            </div>
            <button className="btn-secondary btn-sm" onClick={nextMonth}><i className="bi bi-chevron-right" /></button>
          </div>

          {/* Day labels */}
          <div className="cal-grid mb-1">
            {(isMobile ? DAYS_SHORT : DAYS).map((d, i) => (
              <div key={i} className="cal-day-label">{d}</div>
            ))}
          </div>

          {/* Cells */}
          <div className="cal-grid">
            {cells.map((c, i) => (
              <div
                key={i}
                className={`cal-cell${c.today ? ' today' : ''}${c.other ? ' other' : ''}${selected === c.d && !c.other ? ' selected' : ''}`}
                onClick={() => handleCellClick(c)}
                onMouseEnter={e => handleMouseEnter(e, c)}
                onMouseLeave={handleMouseLeave}
              >
                {/* Date number */}
                <div className="cal-date">{c.d}</div>

                {/* ── Dot bar: pinned to bottom, never pushes height ── */}
                {!c.other && c.evs?.length > 0 && (
                  <div className="cal-dot-bar">
                    {c.evs.slice(0, 5).map((e, j) => {
                      const col = EV_COLORS[e.c] || { bc: '#999' }
                      return <div key={j} className="cal-dot" style={{ background: col.bc }} />
                    })}
                    {c.evs.length > 5 && (
                      <span className="cal-dot-more">+{c.evs.length - 5}</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Hint */}
          {!isMobile && (
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)', textAlign: 'center' }}>
              <i className="bi bi-info-circle" style={{ marginRight: 4 }} />
              Hover a date to preview · Click to pin in sidebar
            </div>
          )}
          {isMobile && (
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)', textAlign: 'center' }}>
              <i className="bi bi-info-circle" style={{ marginRight: 4 }} />
              Tap a date to see events below
            </div>
          )}
        </div>

        {/* ── Side Panel ── */}
        <div id="cal-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>

          {/* Events panel */}
          <div className="card fade-up-1">
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 15 : 17, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selected ? `${MONTH_SHORT[viewMonth]} ${selected} Events` : `Today - ${MONTH_SHORT[todayM]} ${todayD}`}
              </span>
              {selected && (
                <button
                  onClick={() => setSelected(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 13, padding: '2px 6px', borderRadius: 5, lineHeight: 1, flexShrink: 0 }}
                >
                  <i className="bi bi-x-lg" />
                </button>
              )}
            </div>

            {sidebarEvs.length > 0
              ? sidebarEvs.map((e, i) => (
                <div
                  key={`${selected}-${i}`}
                  className="sidebar-event-enter"
                  style={{ borderLeft: `3px solid ${e.bc}`, background: e.bg, borderRadius: '0 9px 9px 0', padding: '9px 12px', marginBottom: 8, animationDelay: `${i * 0.05}s` }}
                >
                  {e.time && <div style={{ fontSize: 11, fontWeight: 800 }}>{e.time}</div>}
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: e.time ? 2 : 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{e.crew}</div>
                </div>
              ))
              : selected && (
                <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--muted)', fontSize: 13 }}>
                  <i className="bi bi-calendar-x" style={{ fontSize: 20, display: 'block', marginBottom: 6, opacity: 0.4 }} />
                  No events on {MONTH_SHORT[viewMonth]} {selected}
                </div>
              )
            }
          </div>

          {/* Quick actions */}
          <div className="card fade-up-2">
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 15 : 17, marginBottom: 12 }}>Quick Actions</div>
            <div style={{ display: 'grid', gridTemplateColumns: isTablet && !isMobile ? 'repeat(2,1fr)' : '1fr', gap: 8 }}>
              <button className="btn-primary btn-full" onClick={() => navigate('/bookings/new')}>
                <i className="bi bi-journal-check" /> New Booking
              </button>
              <button className="btn-secondary btn-full" onClick={() => setShowAvailModal(true)}>
                <i className="bi bi-clock-history" /> Check Availability
              </button>
            </div>

            <div className="divider my-3" />

            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 14 : 15, marginBottom: 10 }}>This Month</div>
            <div style={{ display: 'grid', gridTemplateColumns: isTablet && !isMobile ? 'repeat(2,1fr)' : '1fr', gap: '6px 16px' }}>
              {[['Total Events', String(totalEvs)], ['Confirmed', '11'], ['Pending', '3'], ['Event Packages', '4']].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{l}</span>
                  <span style={{ fontWeight: 800, fontSize: 14 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Availability Modal ── */}
      <Modal open={showAvailModal} onClose={() => setShowAvailModal(false)} title="Lawn Availability" size="lg">
        <div className="avail-modal-body">
          <AvailabilityModal onClose={() => setShowAvailModal(false)} />
        </div>
      </Modal>
    </div>
  )
}