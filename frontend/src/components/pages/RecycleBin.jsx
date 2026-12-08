import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import { SectionHead, Modal } from '../ui'
import api from '../../api/axios'

/* ── Micro UI helpers ────────────────────────────────────────────────────── */
function InfoBlock({ title, icon, children }) {
  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: '14px 14px 10px',
        height: '100%',
      }}
    >
      <div
        style={{
          fontFamily: "'Playfair Display',serif",
          fontSize: 14,
          marginBottom: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 7,
        }}
      >
        <i className={`bi ${icon}`} style={{ color: '#c9a227' }} />
        {title}
      </div>
      {children}
    </div>
  )
}

function InfoRow({ label, value }) {
  if (value === undefined || value === null || value === '') return null
  return (
    <div
      className="d-flex justify-content-between align-items-start"
      style={{ fontSize: 12.5, marginBottom: 5, gap: 8 }}
    >
      <span style={{ color: 'var(--muted)', flexShrink: 0 }}>{label}</span>
      <span style={{ fontWeight: 600, textAlign: 'right', wordBreak: 'break-word' }}>
        {value}
      </span>
    </div>
  )
}

function StatusBadge({ s }) {
  const map = {
    confirmed: { bg: '#d1fae5', color: '#065f46' },
    pending: { bg: '#fef9c3', color: '#78350f' },
    completed: { bg: '#dbeafe', color: '#1e40af' },
    cancelled: { bg: '#fee2e2', color: '#991b1b' },
    paid: { bg: '#d1fae5', color: '#065f46' },
    unpaid: { bg: '#fee2e2', color: '#991b1b' },
    overdue: { bg: '#ffedd5', color: '#9a3412' },
    active: { bg: '#d1fae5', color: '#065f46' },
    inactive: { bg: '#f3f4f6', color: '#374151' },
  }
  const style = map[s] || { bg: '#f3f4f6', color: '#374151' }
  return (
    <span style={{
      background: style.bg, color: style.color,
      borderRadius: 20, padding: '2px 9px', fontSize: 11, fontWeight: 700,
    }}>
      {s}
    </span>
  )
}

export default function RecycleBin() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)   // track in-flight request
  const [expandedId, setExpandedId] = useState(null)   // expanded card
  const [confirmId, setConfirmId] = useState(null)   // permanent delete confirm
  const [emptying, setEmptying]     = useState(false) // track empty bin action
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false)

  const fetchTrash = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.get('/trash')
      setItems(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load recycle bin')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTrash() }, [fetchTrash])

  const handleRestore = async (id) => {
    setActionId(id)
    try {
      await api.post(`/trash/restore/${id}`)
      toast.success('Record restored successfully!')
      setItems(p => p.filter(i => i._id !== id))
      setExpandedId(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Restore failed')
    } finally {
      setActionId(null)
    }
  }

  const handlePermDelete = async (id) => {
    setActionId(id)
    setConfirmId(null)
    try {
      await api.delete(`/trash/delete/${id}`)
      toast.success('Permanently deleted.')
      setItems(p => p.filter(i => i._id !== id))
      setExpandedId(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    } finally {
      setActionId(null)
    }
  }

  const handleEmptyTrash = async () => {
    if (!items.length) return
    setShowEmptyConfirm(true)
  }

  const confirmEmptyTrash = async () => {
    setShowEmptyConfirm(false)
    setEmptying(true)
    try {
      await api.delete('/trash/empty')
      toast.success('Recycle Bin emptied successfully!')
      setItems([])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to empty bin')
    } finally {
      setEmptying(false)
    }
  }

  const fmtDate = iso => {
    if (!iso) return '-'
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="page-wrap scroll-fade">
      <SectionHead
        title="Recycle Bin"
        subtitle="View, restore, or permanently delete soft-deleted records"
      />

      <div className="card fade-in">
        {loading ? (
          <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 200 }}>
            <span className="spinner-border" style={{ color: '#c9a227' }} role="status" />
          </div>
        ) : !items.length ? (
          <div
            className="d-flex flex-column align-items-center justify-content-center"
            style={{ minHeight: 220, color: 'var(--muted)', gap: 12 }}
          >
            <i className="bi bi-trash3" style={{ fontSize: 48, opacity: .35 }} />
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 17 }}>Recycle Bin is empty</div>
            <div style={{ fontSize: 13, textAlign: 'center' }}>
              Deleted records will appear here and can be restored if needed.
            </div>
            <button 
              className="btn-secondary mt-2" 
              style={{ fontSize: 13 }}
              onClick={fetchTrash}
            >
              <i className="bi bi-arrow-clockwise me-1"/> Check Again
            </button>
          </div>
        ) : (
          <div>
            {/* ── Header row ── */}
            <div
              className="d-flex align-items-center justify-content-between mb-4"
              style={{ flexWrap: 'wrap', gap: 8, borderBottom: '1px solid var(--border-lt)', pb: 12 }}
            >
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                <i className="bi bi-info-circle me-1" />
                {items.length} deleted {items.length === 1 ? 'record' : 'records'} available for management
              </div>
              <div className="d-flex gap-2">
                <button
                  className="btn-secondary"
                  style={{ fontSize: 12, padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={fetchTrash}
                >
                  <i className="bi bi-arrow-clockwise" /> Refresh
                </button>
                <button
                  className="btn-danger"
                  style={{ fontSize: 12, padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: 6, opacity: emptying ? 0.7 : 1 }}
                  onClick={handleEmptyTrash}
                  disabled={emptying || !items.length}
                >
                  <i className="bi bi-trash-fill" /> {emptying ? 'Emptying...' : 'Empty Bin'}
                </button>
              </div>
            </div>

            {/* ── Cards ── */}
            <div className="d-flex flex-column gap-3">
              {items.map(item => {
                const bk = item.data || {}
                const rel = item.relationships || {}
                const client = rel.client
                const invoices = rel.invoices || []
                const bookings = rel.bookings || []
                const isOpen = expandedId === item._id
                const busy = actionId === item._id

                return (
                  <div
                    key={item._id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 14,
                      overflow: 'hidden',
                      background: '#fff',
                      boxShadow: isOpen ? '0 4px 18px rgba(0,0,0,.08)' : 'none',
                      transition: 'box-shadow .2s',
                    }}
                  >
                    {/* ── Collapsed header ── */}
                    <div
                      className="d-flex align-items-center justify-content-between p-3"
                      style={{
                        background: isOpen ? '#f5f0e0' : '#faf7ee',
                        cursor: 'pointer', gap: 12, flexWrap: 'wrap',
                        borderBottom: isOpen ? '1px solid var(--border)' : 'none',
                        transition: 'background .15s',
                      }}
                      onClick={() => setExpandedId(isOpen ? null : item._id)}
                    >
                      {/* Left: icon + name + id */}
                      <div className="d-flex align-items-center gap-3" style={{ flex: '1 1 200px' }}>
                        <div
                          style={{
                            width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                            background: 'linear-gradient(135deg,#c9a227,#f0c950)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          <i className="bi bi-calendar-x" style={{ color: '#fff', fontSize: 17 }} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>
                            {item.type === 'booking' ? (bk.client || 'Booking') : 
                             item.type === 'client' ? (bk.name || 'Client') :
                             item.type === 'invoice' ? (bk.invoiceId || 'Invoice') : 
                             (bk.client || 'Legacy Record')}
                            &nbsp;
                            <span style={{ fontWeight: 400, color: 'var(--muted)', fontSize: 12 }}>
                              {item.type === 'booking' ? (bk.bookingId || '') :
                               item.type === 'invoice' ? (bk.amount || '') : ''}
                            </span>
                            {/* NEW: Badge for group counts */}
                            {(rel.counts?.bookings > 1 || rel.counts?.invoices > 1 || (item.type === 'client' && (rel.counts?.bookings > 0 || rel.counts?.invoices > 0))) && (
                              <span style={{ 
                                marginLeft: 8, fontSize: 10, background: '#eee', 
                                padding: '2px 6px', borderRadius: 4, color: '#666',
                                verticalAlign: 'middle'
                              }}>
                                Group: {rel.counts?.bookings} B &middot; {rel.counts?.invoices} I
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 1 }}>
                            {item.type.toUpperCase()} &nbsp;·&nbsp; Deleted {fmtDate(item.deletedAt)}
                          </div>
                        </div>
                      </div>

                      {/* Right: action hint + chevron */}
                      <div className="d-flex align-items-center gap-3" style={{ flexShrink: 0 }}>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)', textAlign: 'right' }} className="d-none d-sm-block">
                          Click to view details
                        </div>
                        <i
                          className={`bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'}`}
                          style={{ color: 'var(--muted)', fontSize: 13 }}
                        />
                      </div>
                    </div>

                    {/* ── Expanded body ── */}
                    {isOpen && (
                      <div style={{ padding: '20px 20px 16px' }}>
                        <div className="row g-3 mb-3">

                          {/* Record details */}
                          <div className="col-12 col-md-4">
                            <InfoBlock title="Main Info" icon="bi-info-square">
                              <InfoRow label="Type" value={item.type.toUpperCase()} />
                              {item.type === 'booking' && (
                                <>
                                  <InfoRow label="Status" value={<StatusBadge s={bk.status} />} />
                                  <InfoRow label="Package" value={bk.pkg} />
                                  <InfoRow label="Date" value={bk.date} />
                                  <InfoRow label="Amount" value={bk.amount} />
                                </>
                              )}
                              {item.type === 'client' && (
                                <>
                                  <InfoRow label="Email" value={bk.email} />
                                  <InfoRow label="Phone" value={bk.phone} />
                                  <InfoRow label="Jobs" value={bk.jobs} />
                                  <InfoRow label="Total" value={bk.totalamount} />
                                </>
                              )}
                              {item.type === 'invoice' && (
                                <>
                                  <InfoRow label="ID" value={bk.invoiceId} />
                                  <InfoRow label="Client" value={bk.client} />
                                  <InfoRow label="Amount" value={bk.amount} />
                                  <InfoRow label="Status" value={<StatusBadge s={bk.status} />} />
                                </>
                              )}
                            </InfoBlock>
                          </div>

                          {/* Secondary info / Linked items */}
                          <div className="col-12 col-md-8">
                            <div className="row g-3">
                              {/* Bookings List (if client primary OR multiple bookings) */}
                              {(item.type === 'client' || bookings.length > 0) && (
                                <div className="col-12 col-md-6">
                                  <InfoBlock title={`Deleted Bookings (${bookings.length})`} icon="bi-calendar-event">
                                    {bookings.length > 0 ? (
                                      <div className="d-flex flex-column gap-2" style={{ maxHeight: 150, overflowY: 'auto' }}>
                                        {bookings.map((b, i) => (
                                          <div key={i} style={{ 
                                            fontSize: 11.5, background: '#fcfaf2', borderRadius: 8, 
                                            padding: '8px 10px', border: '1px solid #f0e6c0'
                                          }}>
                                            <div className="d-flex justify-content-between fontWeight-600">
                                              <span>{b.bookingId}</span>
                                              <span>{b.amount}</span>
                                            </div>
                                            <div style={{ color: 'var(--muted)', fontSize: 10 }}>{b.pkg} &middot; {b.date}</div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <div style={{ fontSize: 13, color: 'var(--muted)', fontStyle: 'italic', padding: '10px 0' }}>
                                        No linked bookings deleted.
                                      </div>
                                    )}
                                  </InfoBlock>
                                </div>
                              )}

                              {/* Invoices List */}
                              <div className="col-12 col-md-6">
                                <InfoBlock title={`Deleted Invoices (${invoices.length})`} icon="bi-receipt">
                                  {invoices.length > 0 ? (
                                    <div className="d-flex flex-column gap-2" style={{ maxHeight: 150, overflowY: 'auto' }}>
                                      {invoices.map((inv, idx) => (
                                        <div key={idx} style={{ 
                                          fontSize: 11.5, background: '#f8f9fa', borderRadius: 8, 
                                          padding: '8px 10px', border: '1px solid var(--border-lt)'
                                        }}>
                                          <div className="d-flex justify-content-between fontWeight-600">
                                            <span>{inv.invoiceId || 'INV-XXX'}</span>
                                            <span>{inv.amount}</span>
                                          </div>
                                          <div style={{ color: 'var(--muted)', fontSize: 10 }}>{inv.status} &middot; {inv.issued}</div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div style={{ fontSize: 13, color: 'var(--muted)', fontStyle: 'italic', padding: '10px 0' }}>
                                      No linked invoices deleted.
                                    </div>
                                  )}
                                </InfoBlock>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ── Action buttons ── */}
                        <div
                          className="d-flex align-items-center gap-2 pt-2"
                          style={{ borderTop: '1px solid var(--border-lt)', flexWrap: 'wrap' }}
                        >
                          <button
                            className="btn-primary"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 130 }}
                            onClick={() => handleRestore(item._id)}
                            disabled={busy}
                          >
                            {busy && actionId === item._id
                              ? <><span className="spinner-border spinner-border-sm" />&nbsp;Restoring…</>
                              : <><i className="bi bi-arrow-counterclockwise" /> Restore Record</>
                            }
                          </button>

                          {confirmId === item._id ? (
                            <>
                              <button
                                className="btn-danger"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 130 }}
                                onClick={() => handlePermDelete(item._id)}
                                disabled={busy}
                              >
                                {busy
                                  ? <><span className="spinner-border spinner-border-sm" />&nbsp;Deleting…</>
                                  : <><i className="bi bi-exclamation-triangle" /> Confirm Permanent Delete</>
                                }
                              </button>
                              <button
                                className="btn-secondary"
                                style={{ fontSize: 12.5 }}
                                onClick={() => setConfirmId(null)}
                                disabled={busy}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn-secondary"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#dc3545' }}
                              onClick={() => setConfirmId(item._id)}
                              disabled={busy}
                            >
                              <i className="bi bi-trash3" /> Delete Permanently
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Confirm Empty Trash Modal ── */}
      <Modal 
        open={showEmptyConfirm} 
        onClose={() => setShowEmptyConfirm(false)} 
        title="Empty Recycle Bin" 
        size="md"
      >
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: '#0d2461', marginBottom: 12 }}>
            Are you absolutely sure?
          </div>
          <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, marginBottom: 24 }}>
            This will <b>PERMANENTLY</b> delete all {items.length} items in the Recycle Bin. 
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => setShowEmptyConfirm(false)}
              style={{
                padding: '10px 24px', borderRadius: 10, border: '1px solid #d1d5db',
                background: '#fff', color: '#374151', fontSize: 14, cursor: 'pointer', fontWeight: 700
              }}
            >
              Cancel
            </button>
            <button
              onClick={confirmEmptyTrash}
              style={{
                padding: '10px 24px', borderRadius: 10, border: 'none',
                background: '#c0392b', color: '#fff', fontSize: 14, cursor: 'pointer', fontWeight: 700,
                boxShadow: '0 4px 12px rgba(192,57,43,0.2)'
              }}
            >
              Empty Bin Now
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
