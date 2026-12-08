import { useState, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SectionHead, StatusBadge, Modal } from '../ui'
import InvoiceTemplate from './InvoiceTemplate'

// ── Helpers ──────────────────────────────────────────────────────────────────
const inr = (v) => '₹' + Number(v || 0).toLocaleString('en-IN')
const parseAmount = (v) => {
  if (typeof v === 'number') return v
  return parseFloat(String(v || '0').replace(/[^0-9.]/g, '')) || 0
}

const BillTypeBadge = ({ type }) => (
  <span style={{
    fontSize: 9, fontWeight: 800, padding: '2px 8px', borderRadius: 4,
    textTransform: 'uppercase', letterSpacing: 0.5,
    background: type === 'pakka' ? '#e0f2fe' : '#f3f4f6',
    color: type === 'pakka' ? '#0369a1' : '#4b5563',
    border: `1px solid ${type === 'pakka' ? '#bae6fd' : '#e5e7eb'}`
  }}>
    {type === 'pakka' ? 'GST Bill (Pakka)' : 'Internal (Kaccha)'}
  </span>
)

const ConfirmDialog = ({ open, message, onConfirm, onCancel }) => {
  if (!open) return null
  return (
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
        <p style={{ fontSize: 15, color: '#1a1a2e', marginBottom: 24, lineHeight: 1.5 }}>{message}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ background: '#dc2626', color: '#fff', border: 'none' }} onClick={onConfirm}>Confirm Delete</button>
        </div>
      </div>
    </div>
  )
}

const Icon = ({ name, size = 15, color = 'currentColor' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    fileText: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    chevronRight: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="9 18 15 12 9 6"/></svg>,
    download: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    printer: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>,
  }
  return <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icons[name] || null}</span>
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

function MobileInvoiceCard({ group, onView, onEdit }) {
  const p = group.pakka
  const k = group.kaccha
  const main = p || k
  const base = p ? (p.baseAmount || 0) : (k?.baseAmount || 0)
  const gst  = (p?.gstTotal || 0)
  const discount = p ? (p.discount || 0) : (k?.discount || 0)
  const final = p ? (p.finalAmount || 0) : (k?.finalAmount || 0)

  return (
    <div className="card mb-3" style={{ padding: '16px', borderLeft: '4px solid #0d2461', position: 'relative', overflow: 'hidden' }}>
      {/* Background decoration for group type */}
      <div style={{ position: 'absolute', right: -10, top: -10, opacity: 0.03, transform: 'rotate(-15deg)', pointerEvents: 'none' }}>
        <Icon name="fileText" size={80} />
      </div>

      <div className="d-flex justify-content-between align-items-start mb-3">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, color: '#0d2461', fontSize: 13, letterSpacing: 0.5 }}>{group.referenceGroupId || main.invoiceId}</div>
          <div style={{ fontSize: 16, fontWeight: 900, color: '#1a1a2e', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{group.client}</div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>{group.custPhone || 'No contact info'}</div>
        </div>
        <div className="text-end">
          {StatusBadge(group.status)}
          <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 6, fontWeight: 700 }}>Issued: {group.issued}</div>
        </div>
      </div>
      


      {/* Pricing Breakdown */}
      <div style={{ background: '#f8fafc', borderRadius: 10, padding: '10px 12px', marginBottom: 16, border: '1px solid #edf2f7' }}>
        <div className="d-flex justify-content-between mb-1">
          <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Base Amount</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>{inr(base)}</span>
        </div>
        {gst > 0 && (
          <div className="d-flex justify-content-between mb-1">
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>GST (18%)</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#16a34a' }}>+ {inr(gst)}</span>
          </div>
        )}
        {discount > 0 && (
          <div className="d-flex justify-content-between mb-1">
            <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 600 }}>Discount</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#dc2626' }}>- {inr(discount)}</span>
          </div>
        )}
        <div className="d-flex justify-content-between mt-1 pt-1" style={{ borderTop: '1px dashed #e2e8f0' }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#0d2461' }}>Final Payable</span>
          <span style={{ fontSize: 18, fontWeight: 900, color: '#c9a227' }}>{inr(final)}</span>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        {p && (
          <button className="btn-primary btn-sm flex-grow-1" style={{ fontSize: 11, height: 34 }} onClick={() => onView(p)}>
            View Pakka
          </button>
        )}
        {k && (
          <button className="btn-secondary btn-sm flex-grow-1" style={{ fontSize: 11, height: 34, background: '#f3f4f6', color: '#374151' }} onClick={() => onView(k)}>
            View Kaccha
          </button>
        )}
        {/* <button className="btn-ghost btn-sm" style={{ border: '1px solid #e2e8f0', height: 34, padding: '0 12px' }} onClick={() => onEdit(main)}>
          Edit
        </button> */}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Invoices() {
  const [invoices, setInvoices]       = useState([])
  const [search, setSearch]           = useState('')
  const [filter, setFilter]           = useState('all')
  const [viewInv, setViewInv]         = useState(null)
  const [showSummary, setShowSummary] = useState(false)
  const [editInv, setEditInv]         = useState(null)
  const [searchParams]                = useSearchParams()
  const [confirmModal, setConfirmModal] = useState({ open: false, invoiceToDelete: null })
  const [page, setPage] = useState(1)
  const PER_PAGE = 10;
  const invoiceRef = useRef(null)
  const isMobile = useIsMobile()

  // ── Handle Print & Download ──────────────────────────────────────────────
  const handleAction = async (actionType) => {
    if (!viewInv) return;
    
    const element = invoiceRef.current;
    if (!element) return;
    
    const toastId = toast.loading(actionType === 'download' ? 'Generating PDF...' : 'Preparing Print...');
    
    try {
      // Dynamically load html2pdf if not present
      if (!window.html2pdf) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      
      const opt = {
        margin: 0,
        filename: `Invoice_${viewInv.invoiceId}.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { scale: 3, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      if (actionType === 'download') {
        await window.html2pdf().from(element).set(opt).save();
        toast.success('Downloaded successfully!', { id: toastId });
      } else {
        const pdfBlob = await window.html2pdf().from(element).set(opt).output('bloburl');
        
        let iframe = document.getElementById('print-iframe');
        if (!iframe) {
          iframe = document.createElement('iframe');
          iframe.id = 'print-iframe';
          iframe.style.position = 'fixed';
          iframe.style.width = '0px';
          iframe.style.height = '0px';
          iframe.style.border = 'none';
          document.body.appendChild(iframe);
        }
        
        iframe.src = pdfBlob;
        iframe.onload = () => {
          setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          }, 500);
        };
        toast.success('Print dialog opened!', { id: toastId });
      }
    } catch (err) {
      console.error('PDF error:', err);
      toast.error('Action failed. Please try again.', { id: toastId });
    }
  }
  
  const handleShare = async () => {
    if (!viewInv) return;
    const toastId = toast.loading('Sharing invoices via email...');
    try {
      await api.post(`/invoices/${viewInv._id}/share`);
      toast.success('Kaccha & Pakka bills shared with client!', { id: toastId });
    } catch (err) {
      toast.error('Failed to share invoices. Please check if APPSCRIPT_URL is configured.', { id: toastId });
    }
  }

  useEffect(() => {
    const q = searchParams.get('search')
    if (q) setSearch(q)
  }, [searchParams])

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      const { data } = await api.get('/invoices')
      setInvoices(data)
    } catch { toast.error('Failed to fetch invoices') }
  }
  const filtered = invoices.filter(inv => {
    const s = search.toLowerCase()
    const matchText = (inv.client || '').toLowerCase().includes(s) ||
                      (inv.invoiceId || '').toLowerCase().includes(s) ||
                      (inv.referenceGroupId || '').toLowerCase().includes(s)
    return matchText
  }).filter(inv => filter === 'all' || inv.status === filter)

  const grouped = useMemo(() => {
    const map = new Map()
    filtered.forEach(inv => {
      const key = inv.referenceGroupId || `single-${inv._id}`
      if (!map.has(key)) {
        map.set(key, {
          pakka: null,
          kaccha: null,
          client: inv.client,
          custPhone: inv.custPhone,
          issued: inv.issued,
          referenceGroupId: inv.referenceGroupId,
          status: inv.status,
          totalPaid: inv.totalPaid || 0,
          bookingTotal: inv.bookingTotal || 0,
          _id: key
        })
      }
      const entry = map.get(key)
      if (inv.invoiceType === 'pakka') entry.pakka = inv
      else if (inv.invoiceType === 'kaccha') entry.kaccha = inv
      
      // Update totals if they are present in either invoice
      if (inv.totalPaid !== undefined) entry.totalPaid = Math.max(entry.totalPaid, inv.totalPaid)
      if (inv.bookingTotal !== undefined) entry.bookingTotal = Math.max(entry.bookingTotal, inv.bookingTotal)
    })

    // Compute status for each group
    const groups = Array.from(map.values())
    groups.forEach(g => {
      if (g.bookingTotal > 0) {
        if (g.totalPaid >= g.bookingTotal) g.status = 'paid'
        else if (g.totalPaid > 0) g.status = 'partially_paid'
        else g.status = 'unpaid'
      }
    })

    return groups
  }, [filtered])

  const paginated = useMemo(() => grouped.slice((page - 1) * PER_PAGE, page * PER_PAGE), [grouped, page])
  const totalPages = Math.ceil(grouped.length / PER_PAGE)

  const stats = {
    total:   invoices.filter(i => i.invoiceType === 'pakka').reduce((s, i) => s + (i.finalAmount || parseAmount(i.amount)), 0),
    paid:    invoices.filter(i => i.status === 'paid' && i.invoiceType === 'pakka').reduce((s, i) => s + (i.finalAmount || parseAmount(i.amount)), 0),
    unpaid:  invoices.filter(i => i.status === 'unpaid' && i.invoiceType === 'pakka').reduce((s, i) => s + (i.finalAmount || parseAmount(i.amount)), 0),
    overdue: invoices.filter(i => i.status === 'overdue').length
  }

  const handleMarkPaid = async (inv) => {
    try {
      await api.put(`/invoices/${inv._id}`, { status: 'paid' })
      fetchInvoices()
      setViewInv(null)
      toast.success('Paid!')
    } catch { toast.error('Failed') }
  }

  const handleDelete = (inv) => {
    setConfirmModal({ open: true, invoiceToDelete: inv })
  }

  const confirmDelete = async () => {
    const inv = confirmModal.invoiceToDelete
    setConfirmModal({ open: false, invoiceToDelete: null })
    try {
      await api.delete(`/invoices/${inv._id}`)
      setInvoices(prev => prev.filter(i => i._id !== inv._id))
      setViewInv(null)
      toast.success('Moved to Recycle Bin')
    } catch { toast.error('Failed') }
  }

  return (
    <div className="page-wrap">

      <ConfirmDialog
        open={confirmModal.open}
        message={`Delete invoice ${confirmModal.invoiceToDelete?.invoiceId || ''}? It will be moved to the Recycle Bin.`}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmModal({ open: false, invoiceToDelete: null })}
      />

      <div className="row g-3 mb-4">
        {[
          { label: 'Total Invoiced', value: inr(stats.total),      color: '#c9a227' },
          { label: 'Collected',      value: inr(stats.paid),       color: '#c9a227' },
          { label: 'Outstanding',    value: inr(stats.unpaid),     color: 'var(--amber)' },
          { label: 'Overdue',        value: String(stats.overdue), color: '#dc3545' },
        ].map((s, i) => (
          <div key={i} className="col-12 col-sm-6 col-xl-3">
            <div className="card h-100" style={{ borderLeft: `4px solid ${s.color}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)' }}>{s.label}</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 22 : 26, color: s.color, marginTop: 4 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <SectionHead title="Invoices" subtitle={`${grouped.length} bookings`} />
        <div className="d-flex flex-wrap gap-2 mb-4">
          <input className="form-input flex-grow-1" style={{ maxWidth: isMobile ? '100%' : 240 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search client or ID..." />
          <div className="d-flex gap-1 overflow-auto pb-1" style={{ maxWidth: '100%' }}>
            {['all', 'paid', 'unpaid', 'overdue'].map(s => (
              <button key={s} className={`chip ${filter === s ? 'active' : ''}`} style={{ textTransform: 'capitalize' }} onClick={() => setFilter(s)}>{s}</button>
            ))}
          </div>
        </div>

        {isMobile ? (
          <div className="mobile-list">
            {paginated.map(group => (
              <MobileInvoiceCard key={group._id} group={group} onView={setViewInv} onEdit={setEditInv} />
            ))}
            {paginated.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>No invoices found.</div>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice # & Date</th>
                  <th>Client Details</th>
                  <th>Billing Info</th>
                  <th>Final Amount</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(group => {
                  const p = group.pakka
                  const k = group.kaccha
                  const main = p || k
                  
                  const base = p ? (p.baseAmount || 0) : (k?.baseAmount || 0)
                  const gst  = (p?.gstTotal || 0)
                  const discount = p ? (p.discount || 0) : (k?.discount || 0)
                  const final = p ? (p.finalAmount || 0) : (k?.finalAmount || 0)
                  const rate = p?.gstRate || 18

                  return (
                    <tr key={group._id} style={{ borderLeft: group.referenceGroupId ? '4px solid #0d2461' : 'none' }}>
                      <td style={{ py: '10px' }}>
                        <div className="d-flex align-items-start gap-2">
                          <div>
                            <div style={{ fontWeight: 800, color: '#0d2461', fontSize: 14 }}>{group.referenceGroupId || main.invoiceId}</div>
                            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Icon name="fileText" size={10} color="#94a3b8" />
                              {group.issued}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#1f2937', fontSize: 13 }}>{group.client}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{group.custPhone || '-'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.4 }}>
                          <div>Base: <span style={{ fontWeight: 700 }}>{inr(base)}</span></div>
                          {gst > 0 && <div>GST: <span style={{ fontWeight: 700, color: '#16a34a' }}>+ {inr(gst)}</span></div>}
                          {discount > 0 && <div>Disc: <span style={{ fontWeight: 700, color: '#dc2626' }}>- {inr(discount)}</span></div>}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 900, fontSize: 18, color: '#0d2461' }}>{inr(final)}</div>
                      </td>
                      <td>{StatusBadge(group.status)}</td>
                      <td>
                        <div className="d-flex justify-content-end gap-2">
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {p && (
                              <div className="d-flex gap-1 align-items-center justify-content-end">
                                <span style={{ fontSize: 9, fontWeight: 800, color: '#0369a1', opacity: 0.7 }}>PAKKA:</span>
                                <button className="btn-primary btn-sm" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => setViewInv(p)}>View</button>
                                {/* <button className="btn-ghost btn-sm" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => setEditInv(p)}>Edit</button> */}
                              </div>
                            )}
                            {k && (
                              <div className="d-flex gap-1 align-items-center justify-content-end">
                                <span style={{ fontSize: 9, fontWeight: 800, color: '#4b5563', opacity: 0.7 }}>KACCHA:</span>
                                <button className="btn-secondary btn-sm" style={{ padding: '2px 8px', fontSize: 10, background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db' }} onClick={() => setViewInv(k)}>View</button>
                                {/* <button className="btn-ghost btn-sm" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => setEditInv(k)}>Edit</button> */}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginTop: 20, paddingTop: 16, borderTop: '1px solid #edf2f7',
            flexWrap: 'wrap', gap: 12
          }}>
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>
              Showing {(page - 1) * PER_PAGE + 1} to {Math.min(page * PER_PAGE, grouped.length)} of {grouped.length}
            </span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button 
                className="btn-ghost btn-sm" 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                style={{ padding: '6px 12px', fontSize: 12 }}
              >
                Prev
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className="btn-sm"
                  onClick={() => setPage(p)}
                  style={{
                    background: p === page ? '#0d2461' : 'transparent',
                    color: p === page ? '#fff' : '#64748b',
                    border: '1px solid ' + (p === page ? '#0d2461' : '#e2e8f0'),
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 700
                  }}
                >
                  {p}
                </button>
              ))}

              <button 
                className="btn-ghost btn-sm" 
                disabled={page === totalPages} 
                onClick={() => setPage(p => p + 1)}
                style={{ padding: '6px 12px', fontSize: 12 }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal open={!!viewInv} onClose={() => setViewInv(null)} title="Invoice Preview" size="lg">
        {viewInv && (
          <div className="print-area">
            <div className="row g-4 mb-4 d-print-none">
              <div className="col-12 col-md-6">
                <div className="card h-100" style={{ background: '#f8fafc' }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 16 }}>Status & Actions</div>
                  <div className="d-flex justify-content-between mb-2"><span>Invoice ID</span><strong>{viewInv.invoiceId}</strong></div>
                  <div className="d-flex justify-content-between mb-2"><span>Status</span>{StatusBadge(viewInv.status)}</div>
                  <div className="d-flex gap-2 mt-3 flex-wrap">
                    <button className="btn-primary btn-sm flex-grow-1" onClick={() => handleAction('print')} disabled={viewInv.status === 'na'}>🖨️ Print</button>
                    <button className="btn-primary btn-sm flex-grow-1" onClick={() => handleAction('download')} disabled={viewInv.status === 'na'} style={{ background: '#0d2461', color: '#fff', border: 'none' }}>⬇️ Download</button>
                    <button className="btn-primary btn-sm flex-grow-1" onClick={handleShare} style={{ background: '#16a34a', color: '#fff', border: 'none' }}>📤 Share Bills</button>
                    <button className="btn-secondary btn-sm w-100 mt-1" onClick={() => setShowSummary(true)}>View Master Summary</button>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="card h-100" style={{ border: '1.5px dashed #cbd5e1', background: '#fff' }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>Invoice Context</div>
                  <p style={{ fontSize: 12, color: '#475569', margin: '0 0 16px' }}>This is the <strong>{viewInv.invoiceType === 'pakka' ? 'GST (Pakka)' : 'Non-GST (Kaccha)'}</strong> version of the bill.</p>
                  {viewInv.referenceGroupId && (
                    <div style={{ background: '#f8fafc', borderRadius: 8, padding: 12, border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: '#0d2461', textTransform: 'uppercase', marginBottom: 8 }}>Related Bill</div>
                      {(() => {
                        const related = invoices.find(i => i.referenceGroupId === viewInv.referenceGroupId && i._id !== viewInv._id)
                        return related ? (
                          <button className="btn-ghost w-100 d-flex align-items-center justify-content-between p-2" style={{ background: '#fff' }} onClick={() => setViewInv(related)}>
                            <div className="text-start">
                              <div style={{ fontSize: 11, fontWeight: 800, color: '#0d2461' }}>{related.invoiceId}</div>
                              <div style={{ fontSize: 10, color: '#64748b' }}>{related.invoiceType === 'pakka' ? 'Pakka (GST)' : 'Kaccha Bill'}</div>
                            </div>
                            <Icon name="fileText" size={14} color="#0d2461" />
                          </button>
                        ) : <div style={{ fontSize: 11, color: '#94a3b8', fontStyle: 'italic' }}>No related bill found</div>
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div ref={invoiceRef} style={{ maxWidth: 880, margin: '0 auto', background: '#fff', overflowX: 'auto' }}>
              <InvoiceTemplate invoiceData={viewInv} onPrint={() => window.print()} />
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showSummary} onClose={() => setShowSummary(false)} title="Master Summary" size="md">
        {viewInv && (() => {
          const group = invoices.filter(i => i.referenceGroupId === viewInv.referenceGroupId)
          const pakka = group.find(i => i.invoiceType === 'pakka')
          const kaccha = group.find(i => i.invoiceType === 'kaccha')
          const totalPayable = pakka ? (pakka.finalAmount || 0) : (kaccha?.finalAmount || 0)
          
          return (
            <div className="p-2">
              <div className="mb-4 text-center">
                <div style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>Group Reference</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#0d2461' }}>{viewInv.referenceGroupId}</div>
              </div>
              <div className="card mb-3" style={{ background: '#f8fafc' }}>
                <div className="d-flex justify-content-between mb-2"><span>Pakka Bill (GST)</span><strong>{inr(pakka?.finalAmount || 0)}</strong></div>
                <div className="d-flex justify-content-between mb-3"><span>Kaccha Bill (Internal)</span><strong>{inr(kaccha?.finalAmount || 0)}</strong></div>
                <div className="d-flex justify-content-between pt-3" style={{ borderTop: '2px solid #0d2461' }}>
                  <span style={{ fontWeight: 800, fontSize: 16 }}>Grand Total</span>
                  <span style={{ fontWeight: 900, fontSize: 22, color: '#c9a227' }}>{inr(totalPayable)}</span>
                </div>
              </div>
              <button className="btn-primary w-100 mt-3" onClick={() => setShowSummary(false)}>Close Summary</button>
            </div>
          )
        })()}
      </Modal>

      <Modal open={!!editInv} onClose={() => setEditInv(null)} title={`Edit ${editInv?.invoiceType?.toUpperCase()} Bill`} size="md">
        {editInv && (
          <div className="p-2">
            <div className="mb-4 p-3 rounded" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: 12 }}>Adjustment</div>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">{editInv.invoiceType === 'pakka' ? 'GST Base (Pakka)' : 'Base Amount (Kaccha)'}</label>
                  <div className="position-relative">
                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#64748b' }}>₹</span>
                    <input type="number" className="form-control form-input" style={{ paddingLeft: 26 }} value={editInv.baseAmount || ''} onChange={e => setEditInv({...editInv, baseAmount: e.target.value})} />
                  </div>
                </div>
                {editInv.invoiceType === 'pakka' ? (
                  <div className="col-12">
                    <label className="form-label">GST Rate (%)</label>
                    <input type="number" className="form-control form-input" value={editInv.gstRate || ''} onChange={e => setEditInv({...editInv, gstRate: e.target.value})} />
                  </div>
                ) : (
                  <div className="col-12">
                    <label className="form-label">Discount Applied</label>
                    <div className="position-relative">
                      <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#dc2626' }}>-₹</span>
                      <input type="number" className="form-control form-input" style={{ paddingLeft: 30 }} value={editInv.discount || ''} onChange={e => setEditInv({...editInv, discount: e.target.value})} />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="d-flex justify-content-between align-items-center mb-4 p-3 rounded" style={{ background: '#0d2461', color: '#fff' }}>
              <span style={{ fontWeight: 700 }}>New Total</span>
              <span style={{ fontSize: 24, fontWeight: 900, color: '#c9a227' }}>
                {(() => {
                  const base = parseFloat(editInv.baseAmount || 0)
                  const disc = parseFloat(editInv.discount || 0)
                  const final = editInv.invoiceType === 'pakka' 
                    ? base * (1 + (parseFloat(editInv.gstRate || 18) / 100)) 
                    : Math.max(0, base - disc)
                  return inr(final)
                })()}
              </span>
            </div>
            <div className="d-flex gap-2">
              <button className="btn-primary w-100" onClick={async () => {
                try {
                  await api.put(`/invoices/${editInv._id}`, editInv)
                  toast.success('Updated!')
                  setEditInv(null)
                  fetchInvoices()
                } catch { toast.error('Failed') }
              }}>Save Changes</button>
              <button className="btn-ghost w-100" onClick={() => setEditInv(null)}>Discard</button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  )
}