import { useEffect } from 'react'
// ── SVG Icon Library ──────────────────────────────────────────────────────────
export const Icon = ({ name, size = 16, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    close: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6"  y1="6" x2="18" y2="18"/></svg>,
    arrowUp: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>,
    arrowDown: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>,
    inbox: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>,
    wallet: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z"/></svg>,
    checkCircle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
    alertCircle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
    fileText: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    shieldCheck: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 11 11 13 15 9"/></svg>,
    zap: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  }
  return icons[name] || null
}

// ── BADGE ──────────────────────────────────────────────────────────────────
export function Badge({ variant = 'success', children }) {
  const bsMap = {
    success: 'bg-success',
    warning: 'bg-warning text-dark',
    danger:  'bg-danger',
    info:    'bg-info text-dark',
  }
  return (
    <span className={`badge rounded-pill ${bsMap[variant] || 'bg-secondary'}`}>
      {children}
    </span>
  )
}

export const StatusBadge = (status) => {
  const map = {
    confirmed:        { variant: 'success', label: 'Confirmed'      },
    pending:          { variant: 'warning', label: 'Pending'        },
    cancelled:        { variant: 'danger',  label: 'Cancelled'      },
    completed:        { variant: 'info',    label: 'Completed'      },
    active:           { variant: 'success', label: 'Active'         },
    inactive:         { variant: 'warning', label: 'Inactive'       },
    paid:             { variant: 'success', label: 'Paid'           },
    partially_paid:   { variant: 'warning', label: 'Partial'        },
    unpaid:           { variant: 'warning', label: 'Unpaid'         },
    overdue:          { variant: 'danger',  label: 'Overdue'        },
    operational:      { variant: 'success', label: 'Operational'    },
    'due-service':    { variant: 'warning', label: 'Due Service'    },
    'out-of-service': { variant: 'danger',  label: 'Out of Service' },
    'On Duty':        { variant: 'success', label: 'On Duty'        },
    'Off Duty':       { variant: 'warning', label: 'Off Duty'       },
    'Leave':          { variant: 'info',    label: 'On Leave'       },
    na:               { variant: 'secondary', label: 'Not Applicable' },
  }
  const { variant, label } = map[status] || { variant: 'info', label: status }
  return <Badge variant={variant}>{label}</Badge>
}

// ── SECTION HEADER ─────────────────────────────────────────────────────────
export function SectionHead({ title, subtitle, action }) {
  return (
    <div className="sec-head d-flex align-items-start justify-content-between gap-3 mb-3">
      <div>
        <div className="sec-title">{title}</div>
        {subtitle && <div className="sec-sub">{subtitle}</div>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}

// ── PROGRESS BAR ───────────────────────────────────────────────────────────
export function ProgressBar({ value, height = 7, color }) {
  return (
    <div className="progress" style={{ height }}>
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  )
}

// ── MODAL ──────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = '' }) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        background: 'rgba(0,0,0,0.45)',
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: size === 'lg' ? 720 : size === 'sm' ? 420 : 560,
        background: '#fff',
        borderRadius: 16,
        padding: '24px 20px',
        marginTop: 16,
        marginBottom: 16,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 20,
          paddingBottom: 14,
          borderBottom: '1px solid #e5e7eb',
        }}>
          <div style={{ fontWeight: 800, fontSize: 16, color: '#0d2461' }}>{title}</div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', padding: 4,
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              borderRadius: 6, flexShrink: 0,
            }}
          >
            <Icon name="close" size={18} color="#9ca3af" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── EMPTY STATE ────────────────────────────────────────────────────────────
// `icon` prop now accepts an SVG element (or any ReactNode) instead of an emoji string
export function Empty({ icon, title, subtitle, action }) {
  return (
    <div className="text-center py-5 px-4">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{ width: 72, height: 72, background: 'rgba(13,36,97,0.07)', opacity: .65 }}
      >
        {icon}
      </div>
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 13.5, color: 'var(--muted)', marginBottom: 20 }}>{subtitle}</div>
      {action}
    </div>
  )
}

// ── CHIP TABS ──────────────────────────────────────────────────────────────
export function ChipTabs({ tabs, active, onChange }) {
  return (
    <div className="d-flex gap-2 flex-wrap mb-4">
      {tabs.map(t => (
        <button
          key={t.key}
          className={`chip ${active === t.key ? 'active' : ''}`}
          onClick={() => onChange(t.key)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

// ── STAT CARD ──────────────────────────────────────────────────────────────
// `icon` prop accepts a ReactNode (SVG element) instead of an emoji string
export function StatCard({ icon, value, label, change, dir, colorClass, delay = 0 }) {
  return (
    <div className={`stat-card ${colorClass} fade-up`} style={{ animationDelay: `${delay}s` }}>
      <div
        className="stat-icon d-flex align-items-center justify-content-center"
        style={{ background: 'rgba(0,0,0,.07)' }}
      >
        {icon}
      </div>
      <div className="stat-val">{value}</div>
      <div className="stat-lbl">{label}</div>
      <div className={`stat-chg d-flex align-items-center gap-1 ${dir}`}>
        {dir === 'up'
          ? <Icon name="arrowUp"   size={14} color="currentColor" />
          : <Icon name="arrowDown" size={14} color="currentColor" />
        }
        {change}
      </div>
      {/* Decorative background echo - same icon, large and faint */}
      <div className="stat-bg d-flex align-items-center justify-content-center" aria-hidden="true">
        {icon}
      </div>
    </div>
  )
}

// ── FORM FIELD ──────────────────────────────────────────────────────────────
export function FormField({ label, children, col = 6 }) {
  return (
    <div className={`col-12 col-md-${col}`}>
      <label className="form-label">{label}</label>
      {children}
    </div>
  )
}