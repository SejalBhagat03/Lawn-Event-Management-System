import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SectionHead, StatusBadge, Modal, ProgressBar } from '../ui'

const BLANK = {
  name: '',
  email: '',
  phone: '',
  address: '',
  balance: '',
  totalamount: 0,
  status: 'active',
  gstNumber: '',
  tags: [],
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 15, color = 'currentColor' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    download:  <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    filter:    <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
    search:    <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    xCircle:   <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
    plus:      <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    trash:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    check:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="20 6 9 17 4 12"/></svg>,
    mail:      <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    mapPin:    <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    phone:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.81 12.81 0 0 0 .63 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.63A2 2 0 0 1 22 16.92z"/></svg>,
    close:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  }
  return <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icons[name] || null}</span>
}

const STATUSES = ['all', 'active', 'inactive']

const STATUS_STYLE = {
  all:      { bg: '#f3f4f6', color: '#374151', activeBg: '#0d2461',  activeColor: '#fff' },
  active:   { bg: '#f3f4f6', color: '#374151', activeBg: '#16a34a',  activeColor: '#fff' },
  inactive: { bg: '#f3f4f6', color: '#374151', activeBg: '#6b7280',  activeColor: '#fff' },
}

// ── Checkbox ──────────────────────────────────────────────────────────────────
const Checkbox = ({ checked, onChange, indeterminate = false }) => {
  const ref = useRef(null)
  useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate }, [indeterminate])
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#0d2461', flexShrink: 0 }}
    />
  )
}

// ─── Responsive detection hook ─────────────────────────────────────────────
function useIsMobile(query = '(max-width: 768px)') {
  const [matches, setMatches] = useState(window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [query])
  return matches
}

// ── Document Viewer Overlay ────────────────────────────────────────────────────
// Images render directly. PDFs use Google Docs Viewer (embedded=true) which
// completely bypasses any Content-Disposition: attachment header from the server.
const DocViewer = ({ url, fileName, onClose }) => {
  const isImg = /\.(jpg|jpeg|png|webp|gif)$/i.test(url) ||
                (fileName && /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName))

  const viewerSrc = isImg
    ? url
    : `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`

  // Lock background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(13,36,97,0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 18, overflow: 'hidden',
          maxWidth: 480, width: '100%',
          boxShadow: '0 32px 80px rgba(0,0,0,0.3)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #f3f4f6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#0d2461" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="8" cy="12" r="2" /><path d="M13 11h5M13 15h3" />
            </svg>
            <span style={{ fontWeight: 800, fontSize: 14, color: '#0d2461' }}>Aadhaar Document</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <a href={url} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 800, color: '#0d2461', background: '#f0f4ff', border: '1.5px solid #0d246130', borderRadius: 8, padding: '5px 10px', textDecoration: 'none' }}>
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              Download
            </a>
            <button onClick={onClose}
              style={{ width: 30, height: 30, borderRadius: '50%', border: '1.5px solid #e5e7eb', background: '#f9fafb', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#6b7280' }}>
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: 16, background: '#f9fafb', minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {isImg ? (
            <img src={viewerSrc} alt={fileName || 'Aadhaar'} style={{ maxWidth: '100%', maxHeight: 380, borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }} />
          ) : (
            <iframe src={viewerSrc} title={fileName || 'Aadhaar PDF'} style={{ width: '100%', height: 360, border: 'none', borderRadius: 10 }} />
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 18px', borderTop: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><polyline points="9 15 11 17 15 13" />
          </svg>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName || 'Aadhaar Card'}</span>
          <span style={{ fontSize: 10, fontWeight: 800, color: '#16a34a', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: '2px 8px', marginLeft: 'auto', flexShrink: 0 }}>Verified ✓</span>
        </div>
      </div>
    </div>
  )
}

function MobileClientCard({ client, onSelect }) {
  return (
    <div className="card mb-3" style={{ padding: '16px', borderLeft: `4px solid ${client.status === 'active' ? '#16a34a' : '#6b7280'}`, position: 'relative' }}>
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 900, color: '#0d2461', fontSize: 17, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{client.name}</div>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>Since {client.since || 'unknown'}</div>
        </div>
        {StatusBadge(client.status)}
      </div>
      
      <div className="d-flex flex-column gap-2 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>
          <Icon name="phone" size={13} color="#c9a227" /> {client.phone || 'No phone'}
        </div>
        {client.email && (
          <div className="d-flex align-items-center gap-3" style={{ fontSize: 13, fontWeight: 500, color: '#4b5563' }}>
            <Icon name="mail" size={13} color="#c9a227" /> {client.email}
          </div>
        )}
        {client.address && (
          <div className="d-flex align-items-start gap-3" style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.4 }}>
            <div style={{ marginTop: 2 }}><Icon name="mapPin" size={13} color="#c9a227" /></div>
            <span>{client.address}</span>
          </div>
        )}
      </div>

      {(client.tags || []).length > 0 && (
        <div className="d-flex flex-wrap gap-1 mb-3">
          {client.tags.map(t => (
            <span key={t} className="badge badge-gold" style={{ fontSize: 10, padding: '3px 8px' }}>{t}</span>
          ))}
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center pt-3" style={{ borderTop: '1px solid #f1f5f9' }}>
        <div className="d-flex gap-4">
          <div>
            <div style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: 0.5 }}>Total Billing</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#1e293b', marginTop: 1 }}>₹{client.totalamount ?? 0}</div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: 0.5 }}>Balance</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#c9a227', marginTop: 1 }}>{client.balance || '₹0'}</div>
          </div>
        </div>
        <button className="btn-primary btn-sm" style={{ padding: '8px 12px', borderRadius: 8, fontSize: 12 }} onClick={() => onSelect(client)}>
          View Details
        </button>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Clients() {
  const [clients, setClients]           = useState([])
  const [loading, setLoading]           = useState(true)
  const [search, setSearch]             = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [addModal, setAddModal]         = useState(false)
  const [selected, setSelected]         = useState(null)
  const [form, setForm]                 = useState(BLANK)
  const [saving, setSaving]             = useState(false)
  const [checkedIds, setCheckedIds]     = useState(new Set())
  const [deleting, setDeleting]         = useState(false)
  const [confirmModal, setConfirmModal] = useState({ open: false, message: '', onConfirm: null })
  const isMobile = useIsMobile()

  // -- Bookings state --
  const [clientBookings, setClientBookings] = useState([])
  const [loadingBookings, setLoadingBookings] = useState(false)

  // -- Doc viewer state --
  const [docViewer, setDocViewer] = useState(null) // { url, fileName } | null

  // Load from cache on mount
  useEffect(() => {
    const cached = localStorage.getItem('zootopia_clients_cache')
    if (cached) {
      try {
        setClients(JSON.parse(cached))
        setLoading(false)
      } catch (e) { /* ignore */ }
    }
  }, [])

  // Save to cache whenever clients change
  useEffect(() => {
    if (clients.length > 0) {
      localStorage.setItem('zootopia_clients_cache', JSON.stringify(clients))
    }
  }, [clients])

  const fetchClients = useCallback(async () => {
    // Only show loading spinner if we don't have cached data
    const hasCache = clients.length > 0
    if (!hasCache) setLoading(true)
    
    try {
      const { data } = await api.get('/clients')
      setClients(data)
    } catch (err) {
      console.error('Fetch clients error:', err)
      // Only toast if we have nothing to show
      if (!hasCache) {
        toast.error('Could not load clients from server')
      }
    } finally {
      setLoading(false)
    }
  }, [clients.length])

  useEffect(() => { fetchClients() }, [fetchClients])

  // Listen for background sync success to refresh the client list
  useEffect(() => {
    const handleSyncSuccess = () => {
      console.log('Clients: Sync success detected, refreshing list...');
      fetchClients();
    };
    window.addEventListener('sync-success', handleSyncSuccess);
    return () => window.removeEventListener('sync-success', handleSyncSuccess);
  }, [fetchClients])

  // -- Fetch bookings when selected client changes --
  useEffect(() => {
    if (selected?._id) {
      const fetchBookings = async () => {
        setLoadingBookings(true)
        try {
          const { data } = await api.get(`/clients/${selected._id}/bookings`)
          setClientBookings(data || [])
        } catch {
          setClientBookings([])
        } finally {
          setLoadingBookings(false)
        }
      }
      fetchBookings()
    } else {
      setClientBookings([])
    }
  }, [selected])

  // ── Checkbox helpers ────────────────────────────────────────────────────────
  const toggleOne = (id) => {
    setCheckedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setCheckedIds(prev =>
      prev.size === filtered.length
        ? new Set()
        : new Set(filtered.map(c => c._id))
    )
  }

  const clearSelection = () => setCheckedIds(new Set())

  // ── Bulk delete ─────────────────────────────────────────────────────────────
  const askConfirm = (message, onConfirm) => setConfirmModal({ open: true, message, onConfirm })
  const closeConfirm = () => setConfirmModal({ open: false, message: '', onConfirm: null })

  const handleBulkDelete = () => {
    if (!checkedIds.size) return
    askConfirm(
      `Remove ${checkedIds.size} client${checkedIds.size !== 1 ? 's' : ''}? This cannot be undone.`,
      async () => {
        closeConfirm()
        setDeleting(true)
        try {
          await Promise.all([...checkedIds].map(id => api.delete(`/clients/${id}`)))
          setClients(prev => prev.filter(c => !checkedIds.has(c._id)))
          toast.success(`Deleted ${checkedIds.size} client${checkedIds.size !== 1 ? 's' : ''}`)
          setCheckedIds(new Set())
        } catch {
          toast.error('Some deletions failed - please retry')
        } finally {
          setDeleting(false)
        }
      }
    )
  }

  const handleAdd = async () => {
    if (!form.name.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      const clientId = `C${String(clients.length + 1).padStart(3, '0')}`
      const since    = new Date().toLocaleString('default', { month: 'short', year: 'numeric' })
      const { data: newClient } = await api.post('/clients', { ...form, clientId, since })
      setClients(prev => [newClient, ...prev])
      setAddModal(false)
      setForm(BLANK)
      toast.success('Client added!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add client')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (client) => {
    askConfirm(`Move ${client.name} to Recycle Bin?`, async () => {
      closeConfirm()
      try {
        await api.delete(`/clients/${client._id}`)
        setClients(prev => prev.filter(c => c._id !== client._id))
        setCheckedIds(prev => { const n = new Set(prev); n.delete(client._id); return n })
        setSelected(null)
        toast.success('Client removed!')
      } catch {
        toast.error('Failed to delete client')
      }
    })
  }

  // ── Export CSV ──────────────────────────────────────────────────────────────
  const exportCSV = () => {
    const headers = ['Client ID', 'Name', 'Email', 'Phone', 'Address', 'GST Number', 'Balance', 'Total Amount', 'Status', 'Tags', 'Since']
    const rows = filtered.map(c => [
      c.clientId    || '',
      c.name        || '',
      c.email       || '',
      c.phone       || '',
      c.address     || '',
      c.gstNumber   || '',
      c.balance     || '',
      c.totalamount ?? 0,
      c.status      || '',
      (c.tags || []).join('; '),
      c.since       || '',
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const a   = Object.assign(document.createElement('a'), {
      href:     URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'clients.csv',
    })
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success(`Exported ${filtered.length} client${filtered.length !== 1 ? 's' : ''}`)
  }

  // ── Filtered list ───────────────────────────────────────────────────────────
  const filtered = clients.filter(c => {
    const matchSearch = (c.name  || '').toLowerCase().includes(search.toLowerCase()) ||
                        (c.email || '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || c.status === filterStatus
    return matchSearch && matchStatus
  })

  const active    = clients.filter(c => c.status === 'active').length
  const inactive  = clients.filter(c => c.status === 'inactive').length
  const thisMonth = clients.filter(c => {
    const now = new Date()
    return c.since === now.toLocaleString('default', { month: 'short', year: 'numeric' })
  }).length

  const allChecked  = filtered.length > 0 && checkedIds.size === filtered.length
  const someChecked = checkedIds.size > 0 && checkedIds.size < filtered.length

  return (
    <div className="page-wrap">

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Clients',  value: loading ? '…' : clients.length, color: '#c9a227' },
          { label: 'Active',         value: loading ? '…' : active,          color: '#16a34a' },
          { label: 'Inactive',       value: loading ? '…' : inactive,        color: '#6b7280' },
          { label: 'New This Month', value: loading ? '…' : thisMonth,       color: '#1565c0' },
        ].map((s, i) => (
          <div key={i} className="col-12 col-sm-6 col-xl-3">
            <div className="card fade-up h-100" style={{ borderLeft: `4px solid ${s.color}`, animationDelay: `${i * 0.05}s` }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--muted)' }}>
                {s.label}
              </div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 24 : 30, color: s.color, marginTop: 4 }}>
                {s.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card fade-up-1">
        <SectionHead
          title="Client Directory"
          subtitle={loading ? 'Loading…' : `${filtered.length} client${filtered.length !== 1 ? 's' : ''}`}
          action={
            <div className="d-flex gap-2 align-items-center flex-wrap">

              {/* ── Bulk delete bar ── */}
              {checkedIds.size > 0 && !isMobile && (
                <div className="d-flex align-items-center gap-2" style={{
                  background: '#fff3f3', border: '1px solid #f5c6c2',
                  borderRadius: 8, padding: '5px 12px',
                }}>
                  <span style={{ fontWeight: 700, color: '#c0392b', fontSize: 13, whiteSpace: 'nowrap' }}>
                    {checkedIds.size} selected
                  </span>
                  <button
                    onClick={handleBulkDelete}
                    disabled={deleting}
                    style={{
                      background: '#c0392b', color: '#fff', border: 'none',
                      borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
                      fontWeight: 700, fontSize: 12,
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      opacity: deleting ? 0.7 : 1,
                    }}
                  >
                    <Icon name="trash" size={12} color="#fff" />
                    {deleting ? 'Deleting…' : 'Delete'}
                  </button>
                  <button
                    onClick={clearSelection}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
                    title="Clear selection"
                  >
                    <Icon name="xCircle" size={15} color="#6b7280" />
                  </button>
                </div>
              )}

              {/* Export CSV */}
              <button className="btn-ghost btn-sm d-inline-flex align-items-center gap-1" onClick={exportCSV}>
                <Icon name="download" size={14} /> {isMobile ? '' : 'Export CSV'}
              </button>

              {/* Add Client */}
              <button className="btn-primary btn-sm d-inline-flex align-items-center gap-1" onClick={() => setAddModal(true)}>
                <Icon name="plus" size={14} color="#0a1628" /> Add Client
              </button>
            </div>
          }
        />

        {/* Search + Status Filter */}
        <div className="d-flex gap-2 mb-3 flex-wrap align-items-center">
          <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: isMobile ? '100%' : 320 }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
              <Icon name="search" size={13} color="var(--muted)" />
            </span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search clients…"
              className="form-input"
              style={{ paddingLeft: 34, height: 38 }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                <Icon name="xCircle" size={14} color="var(--muted)" />
              </button>
            )}
          </div>

          <div className="d-flex align-items-center gap-1 overflow-auto pb-1" style={{ flexShrink: 0, maxWidth: '100%' }}>
            {STATUSES.map(s => {
              const isActive = filterStatus === s
              const st       = STATUS_STYLE[s]
              return (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  style={{
                    padding: '5px 13px', borderRadius: 20, border: 'none',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    background: isActive ? st.activeBg : st.bg,
                    color:      isActive ? st.activeColor : st.color,
                    transition: 'all .15s', whiteSpace: 'nowrap',
                  }}
                >
                  {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              )
            })}
          </div>
        </div>

        {isMobile ? (
          <div className="mobile-list">
            {filtered.map(c => (
              <MobileClientCard key={c._id} client={c} onSelect={setSelected} />
            ))}
            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>No clients found.</div>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 40, paddingRight: 0 }}>
                    <Checkbox checked={allChecked} indeterminate={someChecked} onChange={toggleAll} />
                  </th>
                  <th>Name</th><th>Contact</th><th>Address</th>
                  <th>Total Amount</th><th>Balance</th><th>Status</th><th>Tags</th><th></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--muted)' }}>Loading clients…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--muted)' }}>No clients found</td></tr>
                ) : filtered.map(c => {
                  const isChecked = checkedIds.has(c._id)
                  return (
                    <tr key={c._id} style={{ background: isChecked ? '#f0f4ff' : undefined, transition: 'background .1s' }}>
                      <td style={{ width: 40, paddingRight: 0 }}>
                        <Checkbox checked={isChecked} onChange={() => toggleOne(c._id)} />
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>Since {c.since || '-'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 13 }}>{c.email || '-'}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.phone || '-'}</div>
                      </td>
                      <td style={{ fontSize: 13 }}>{c.address || '-'}</td>
                      <td style={{ fontWeight: 700, textAlign: 'center' }}>{c.totalamount ?? 0}</td>
                      <td style={{ fontWeight: 800, color: '#c9a227' }}>{c.balance || '-'}</td>
                      <td>{StatusBadge(c.status)}</td>
                      <td>
                        {(c.tags || []).map(t => (
                          <span key={t} className="badge badge-gold" style={{ marginRight: 3, fontSize: 10 }}>{t}</span>
                        ))}
                      </td>
                        <td>
                          <button className="btn-ghost btn-sm" onClick={() => setSelected(c)}>View Details</button>
                        </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>


      {/* ── Add Client Modal ── */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add New Client" size="lg">
        <div className="row g-3">
          {[
            ['Full Name',    'name',        'text',   'e.g. Jane Smith', 6],
            ['Email',        'email',       'email',  'jane@email.com',  6],
            ['Phone',        'phone',       'text',   '(555) 000-0000',  6],
            ['Address',      'address',     'text',   'Full address',    6],
            ['GST Number',    'gstNumber',   'text',   '27AAAAA0000A1Z5', 6],
            ['Balance',      'balance',     'text',   'e.g. ₹4,820',    6],
            ['Total Amount', 'totalamount', 'number', '0',               6],
          ].map(([label, field, type, placeholder, col]) => (
            <div key={field} className={`col-12 col-md-${col}`}>
              <label className="form-label">{label}</label>
              <input
                type={type}
                className="form-input"
                placeholder={placeholder}
                value={form[field] ?? ''}
                onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
              />
            </div>
          ))}

          <div className="col-12 col-md-6">
            <label className="form-label">Tags (comma separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Wedding, Regular"
              value={(form.tags || []).join(', ')}
              onChange={e => setForm(prev => ({
                ...prev,
                tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean),
              }))}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label">Status</label>
            <select
              className="form-input form-select"
              value={form.status}
              onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="col-12 d-flex gap-2 mt-1">
            <button className="btn-primary d-inline-flex align-items-center gap-1" onClick={handleAdd} disabled={saving}>
              <Icon name="check" size={14} color="#0a1628" /> {saving ? 'Saving…' : 'Save Client'}
            </button>
            <button className="btn-secondary" onClick={() => setAddModal(false)} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>

      {/* ── View Client Modal (Redesigned) ── */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Client Details" size="lg">
        {selected && (
          <div style={{ maxHeight: '80vh', overflowY: 'auto', overflowX: 'hidden', paddingRight: 8 }}>
            
            {/* 1. Header Card */}
            <div className={`d-flex align-items-center gap-4 mb-4 ${isMobile ? 'p-3 flex-column text-center' : 'p-4'}`} style={{ 
              background: 'linear-gradient(135deg, #fdfbf7 0%, #f5f0e0 100%)', 
              borderRadius: 20,
              border: '1.5px solid #e2d8b8',
              textAlign: isMobile ? 'center' : 'left'
            }}>
              <div style={{
                width: 72, height: 72, borderRadius: 20,
                background: selected.membership?.color || 'linear-gradient(135deg,#c9a227,#f0c950)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28, color: '#fff', fontWeight: 800,
                boxShadow: '0 8px 16px rgba(201,162,39,0.22)',
                flexShrink: 0, border: '3px solid #fff'
              }}>
                {(selected.name || '?').split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-start', gap: 10, marginBottom: 4 }}>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: '#0d2461' }}>{selected.name}</div>
                  {StatusBadge(selected.status)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-start', gap: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, background: '#fff', padding: '2px 10px', borderRadius: 20, border: '1px solid #e2e8f0', color: '#64748b' }}>
                    ID: {selected.clientId || 'N/A'}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#c9a227', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {selected.membership?.tier || 'Silver'} Member
                  </span>
                </div>
              </div>
            </div>

            <div className="row g-4 mb-4">
              {/* 2. Contact Details */}
              <div className="col-12 col-md-7">
                <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #f1f5f9', padding: 20, height: '100%' }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Icon name="search" size={12} color="#c9a227" /> Contact Information
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748b" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 2 }}>Phone Number</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{selected.phone || '-'}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748b" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 2 }}>Email Address</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{selected.email || '-'}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748b" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 2 }}>Physical Address</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', lineHeight: 1.5 }}>{selected.address || 'No address provided'}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748b" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 2 }}>GST Number</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0d2461' }}>{selected.gstNumber || 'Not provided'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Financial Summary */}
              <div className="col-12 col-md-5">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
                  <div style={{ background: 'linear-gradient(135deg, #0d2461, #1a3a7a)', borderRadius: 16, padding: 20, color: '#fff' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Total Revenue</div>
                    <div style={{ fontSize: 24, fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>{selected.revenue || '₹0'}</div>
                    <div style={{ fontSize: 11, marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                      <span>Lifetime Projects</span>
                      <span style={{ fontWeight: 800 }}>{selected.jobs || 0} Jobs</span>
                    </div>
                  </div>
                  <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #f1f5f9', padding: 20 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#dc2626', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Pending Balance</div>
                    <div style={{ fontSize: 24, fontFamily: "'Playfair Display', serif", fontWeight: 700, color: '#334155' }}>{selected.balance || '₹0'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>Client Since:</span>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#1e293b' }}>{selected.since || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Tags Section */}
            {(selected.tags || []).length > 0 && (
              <div className="mb-4">
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 }}>Client Categories</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selected.tags.map(t => (
                    <span key={t} style={{ 
                      padding: '5px 14px', borderRadius: 20, background: '#f5f0e0', color: '#c9a227', 
                      fontSize: 12, fontWeight: 800, border: '1px solid #e2d8b8' 
                    }}>#{t}</span>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Aadhaar / Identity Document Section */}
            {selected.aadhaarUrl && (() => {
              const isImg = /\.(jpg|jpeg|png|webp|gif)$/i.test(selected.aadhaarUrl)
              const isPdf = /\.pdf$/i.test(selected.aadhaarUrl) ||
                            (selected.aadhaarFileName && selected.aadhaarFileName.toLowerCase().endsWith('.pdf'))

              return (
                <div className="mb-4">
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 }}>
                    Identity Documentation
                  </div>
                  <div style={{
                    padding: '16px',
                    background: 'rgb(226,216,184)',          /* ← exact colour requested */
                    borderRadius: 16,
                    border: '1.5px solid rgb(226,216,184)',
                    display: 'flex', alignItems: 'center', gap: 16,
                  }}>
                    {/* Thumbnail / icon */}
                    <div style={{
                      width: 48, height: 48, borderRadius: 10,
                      background: '#fff',
                      border: '1.5px solid rgba(0,0,0,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, overflow: 'hidden',
                    }}>
                      {isImg
                        ? <img src={selected.aadhaarUrl} crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Aadhaar" />
                        : (
                          /* PDF icon */
                          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0d2461" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <line x1="9" y1="13" x2="15" y2="13"/>
                            <line x1="9" y1="17" x2="15" y2="17"/>
                            <line x1="9" y1="9" x2="11" y2="9"/>
                          </svg>
                        )
                      }
                    </div>

                    {/* Label */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>Aadhaar Card</div>
                      <div style={{ fontSize: 11, color: '#5a4f3a' }}>{selected.aadhaarFileName || (isPdf ? 'PDF Document' : 'Uploaded Image')}</div>
                    </div>

                    {/* View Full button — uses onClick + DocViewer, never <a download> */}
                    <button
                      onClick={() => setDocViewer({ url: selected.aadhaarUrl, fileName: selected.aadhaarFileName || 'Aadhaar Card' })}
                      style={{
                        border: '1.5px solid rgba(0,0,0,0.15)',
                        background: '#fff',
                        borderRadius: 8,
                        padding: '6px 14px',
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#0d2461',
                        cursor: 'pointer',
                        flexShrink: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(226,216,184,0.4)'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#0d2461" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                      View Full
                    </button>
                  </div>
                </div>
              )
            })()}

            {/* 6. Recent Bookings Section */}
            <div className="mb-4">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>Recent Activity</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#c9a227' }}>Total: {clientBookings.length} Bookings</div>
              </div>

              {loadingBookings ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--muted)', fontSize: 13 }}>Loading activity…</div>
              ) : clientBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', background: '#f9fafb', borderRadius: 16, border: '1px dashed #e2e8f0', color: 'var(--muted)', fontSize: 13 }}>
                  No previous bookings found for this client.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {clientBookings.slice(0, 5).map(b => (
                    <div key={b._id} style={{ 
                      padding: '12px 16px', background: '#fff', borderRadius: 12, border: '1px solid #f1f5f9',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'transform 0.2s',
                      cursor: 'default'
                    }} onMouseEnter={e => e.currentTarget.style.transform = 'translateX(5px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ 
                          width: 10, height: 10, borderRadius: '50%', 
                          background: b.status === 'completed' || b.status === 'done' ? '#16a34a' : b.status === 'cancelled' ? '#dc2626' : '#c9a227' 
                        }} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 800, color: '#1e293b' }}>{b.pkg}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{b.date || b.eventDateFrom} · {b.venue || 'No Venue'}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#0d2461' }}>{b.amount || '-'}</div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>{b.status}</div>
                      </div>
                    </div>
                  ))}
                  {clientBookings.length > 5 && (
                    <div style={{ textAlign: 'center', fontSize: 11, fontWeight: 800, color: '#64748b', marginTop: 4 }}>
                      + {clientBookings.length - 5} more bookings
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #f1f5f9', display: 'flex', gap: 10 }}>
              <button
                className="btn-secondary d-inline-flex align-items-center gap-1"
                onClick={() => handleDelete(selected)}
                style={{ color: '#c0392b', borderColor: '#f5c6c2', background: '#fff5f5' }}
              >
                <Icon name="trash" size={14} color="#c0392b" /> Delete Permanent Record
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Confirm Dialog ───────────────────────────────────────────────── */}
      {confirmModal.open && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: '#fff', borderRadius: 12, padding: '28px 32px',
            minWidth: 320, maxWidth: 420, boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🗑️</div>
            <p style={{ fontSize: 15, color: '#1a1a2e', marginBottom: 24, lineHeight: 1.5 }}>
              {confirmModal.message}
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button
                onClick={closeConfirm}
                style={{
                  padding: '9px 24px', borderRadius: 8, border: '1px solid #d1d5db',
                  background: '#fff', color: '#374151', fontSize: 14, cursor: 'pointer', fontWeight: 500
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                style={{
                  padding: '9px 24px', borderRadius: 8, border: 'none',
                  background: '#c0392b', color: '#fff', fontSize: 14, cursor: 'pointer', fontWeight: 500
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Document Viewer Overlay ─────────────────────────────────────── */}
      {docViewer && (
        <DocViewer
          url={docViewer.url}
          fileName={docViewer.fileName}
          onClose={() => setDocViewer(null)}
        />
      )}

    </div>
  )
}