import { useState, useEffect, useContext } from 'react'
import { useLocation, useNavigate, NavLink } from 'react-router-dom'
import { useSync } from '../../context/SyncContext'
import { NAV_LINKS, PAGE_META } from '../../data/appData'
import { AuthContext } from '../../context/AuthContext'

// ── SVG Icon Library ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 18, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    leaf: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>,
    menu: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>,
    search: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
    bell: <svg viewBox="0 0 24 24" style={{ ...s, fill: 'none' }} width={size} height={size}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>,
    chat: <svg viewBox="0 0 24 24" style={{ ...s, fill: 'none' }} width={size} height={size}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
    dotsVertical: <svg viewBox="0 0 24 24" style={{ fill: color }} width={size} height={size}><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></svg>,
    chevronDown: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="6 9 12 15 18 9" /></svg>,
    x: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
    user: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
    settings: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
    logOut: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
    check: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="20 6 9 17 4 12" /></svg>,
    trash: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>,
    shield: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
    helpCircle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  }
  return icons[name] || null
}





// ── Paths that need exact matching (end prop) ─────────────────────────────────
// Add any path here that has child routes which should NOT keep the parent active.
const EXACT_PATHS = new Set(['/bookings'])

// ── Sidebar ────────────────────────────────────────────────────────────────────
function Sidebar({ mobileOpen, onClose }) {
  const { logout, user } = useContext(AuthContext)
  const visibleLinks = NAV_LINKS.filter(link =>
    (!link.roles || link.roles.includes(user?.role)) &&
    (user?.role !== 'Staff' || link.path === '/bookings') &&
    (user?.role !== 'Manager' || ['/bookings', '/staff'].includes(link.path))
  )
  const sections = [...new Set(visibleLinks.map(n => n.section))]

  return (
    <>
      <div className={`sidebar-overlay ${mobileOpen ? 'show' : ''}`} onClick={onClose} />
      <nav className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
  
  <NavLink to="/dashboard" className="sb-logo d-flex align-items-center gap-2 text-decoration-none" onClick={onClose}>
    <img src="/Logo1.png" alt="" style={{ width: 38, height: 38, objectFit: 'contain', flexShrink: 0 }} />
    <div className="sb-logo-name">Utopia<span>Lawn Management</span></div>
  </NavLink>


  <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '8px', minHeight: 0 }}>
    {sections.map(sec => (
      <div key={sec}>
        <div className="sb-section">{sec}</div>
        {visibleLinks.filter(n => n.section === sec).map(link => (
          <NavLink
            key={link.path}
            to={link.path}
            end={EXACT_PATHS.has(link.path)}
            className={({ isActive }) => `sb-link d-flex align-items-center gap-2${isActive ? ' active' : ''}`}
            onClick={onClose}
          >
            <i className={`sb-link-icon bi ${link.icon}`} />
            <span className="flex-grow-1">{link.label}</span>
          </NavLink>
        ))}
      </div>
    ))}
  </div>

  <div className="sb-footer" style={{ flexShrink: 0 }}>
    <button
      onClick={() => { logout() }}
      className="btn w-100 d-flex align-items-center gap-2"
      style={{
        color: 'rgba(255,255,255,0.7)',
        padding: '10px 15px',
        borderRadius: 10,
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        fontSize: 14,
        fontWeight: 600,
        transition: 'all 0.2s'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
        e.currentTarget.style.color = '#fff';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
        e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
      }}
    >
      <Icon name="logOut" size={18} color="rgba(255,255,255,0.7)" />
      <span>Logout</span>
    </button>
  </div>

</nav>
    </>
  )
}

// ── Topbar ────────────────────────────────────────────────────────────────────
function Topbar({ onMenuToggle }) {
  const location = useLocation()
  const { isOnline } = useSync()
  const { user } = useContext(AuthContext)
  const meta = PAGE_META[location.pathname] || { title: '', sub: '' }

  return (
    <header className="topbar d-flex align-items-center gap-2 gap-md-3">
      <button
        className="menu-toggle btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
        onClick={onMenuToggle}
        aria-label="Toggle navigation"
      >
        <Icon name="menu" size={22} color="var(--body-color,#374151)" />
      </button>

      <div className="flex-grow-1 min-w-0 overflow-hidden">
        <div className="tb-title text-truncate">{meta.title}</div>
        <div className="tb-sub text-truncate">{meta.sub}</div>
      </div>

      {/* Static Admin Label & Connection Status */}
      <div className="d-flex align-items-center gap-2" style={{ marginRight: 10 }}>
        {!isOnline && (
          <div style={{
            background: '#fef2f2', border: '1.5px solid #ef4444', color: '#dc2626',
            padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 800,
            display: 'flex', alignItems: 'center', gap: 6, marginRight: 8
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444' }} />
            OFFLINE MODE
          </div>
        )}
        <div
          className="sb-avatar flex-shrink-0"
          style={{ width: 30, height: 30, fontSize: 12, background: 'linear-gradient(135deg,#0d2461,#1a3a7a)', color: '#fff' }}
        >{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</div>
        <span style={{ fontWeight: 700, fontSize: 14, color: '#0d2461' }}>{user?.role || 'User'}</span>
      </div>
    </header>
  )
}

// ── Layout ────────────────────────────────────────────────────────────────────
export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <Topbar onMenuToggle={() => setMobileOpen(v => !v)} />
      <main className="main-content">{children}</main>
    </>
  )
}