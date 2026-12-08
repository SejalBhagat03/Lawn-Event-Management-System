import { useState, useMemo, useEffect, useCallback, useContext } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SectionHead, StatusBadge, Modal } from '../ui'

// ── SVG Icon Library ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    pencil: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>,
    // printer:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>,
    trash: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
    download: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    search: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
    xCircle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>,
    check: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
    alertCircle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
    wallet: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
    plus: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    chevronLeft: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="15 18 9 12 15 6" /></svg>,
    chevronRight: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="9 18 15 12 9 6" /></svg>,
    lock: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
    unlock: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></svg>,
    clock: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
  }
  return icons[name] || null
}

// ── Constants ─────────────────────────────────────────────────────────────────
const EVENT_TYPES = ['Wedding', 'Birthday', 'Corporate', 'Anniversary', 'Graduation', 'Reunion', 'Custom']
const TIER_COLOR_MAP = { silver: '#6b7280', gold: '#c9a227', platinum: '#0d2461' }
const TIER_ICON_MAP = { silver: 'silver', gold: 'gold', platinum: 'platinum' }
const GUEST_RANGES = ['Under 50', '50-100', '100-200', '200-500', '500-1000', '1000+']
const TIME_SLOTS = ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '4:00 PM']
const STATUSES = ['upcoming', 'ongoing', 'done']
const LAWNS = ['Lawn 1', 'Lawn 2']

// ── Export Loader ─────────────────────────────────────────────────────────────
async function loadXLSX() {
  if (window.XLSX) return window.XLSX
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
    s.onload = () => resolve(window.XLSX)
    s.onerror = reject
    document.head.appendChild(s)
  })
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ── XLSX Column Width Presets ─────────────────────────────────────────────────
const FULL_REPORT_COLS = [
  { wch: 14 }, { wch: 24 }, { wch: 28 }, { wch: 22 }, { wch: 16 },
  { wch: 14 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 18 },
  { wch: 20 }, { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 12 },
  { wch: 12 }, { wch: 12 },
]

const PAKKA_COLS = [
  { wch: 14 }, { wch: 24 }, { wch: 14 }, { wch: 22 },
  { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 18 },
]

const KACCHA_COLS = [
  { wch: 14 }, { wch: 24 }, { wch: 14 },
  { wch: 16 }, { wch: 12 }, { wch: 16 },
]

// ── Write styled XLSX (header row highlighted) ────────────────────────────────
function writeStyledXLSX(headers, rows, colWidths, sheetName, filename) {
  const XLSX = window.XLSX
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows])
  ws['!cols'] = colWidths

  // Style header row
  const range = XLSX.utils.decode_range(ws['!ref'])
  for (let C = range.s.c; C <= range.e.c; C++) {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: C })
    if (!ws[cellRef]) continue
    ws[cellRef].s = {
      font: { bold: true, color: { rgb: '0D2461' } },
      fill: { patternType: 'solid', fgColor: { rgb: 'F5F0E0' } },
      alignment: { horizontal: 'center', wrapText: false },
      border: {
        bottom: { style: 'medium', color: { rgb: 'C9A227' } },
      },
    }
  }

  // Style total row (last row) if present
  const lastRow = rows.length
  if (rows.length > 0 && String(rows[rows.length - 1][0]).toUpperCase() === 'TOTAL') {
    for (let C = range.s.c; C <= range.e.c; C++) {
      const cellRef = XLSX.utils.encode_cell({ r: lastRow, c: C })
      if (!ws[cellRef]) continue
      ws[cellRef].s = {
        font: { bold: true, color: { rgb: '0D2461' } },
        fill: { patternType: 'solid', fgColor: { rgb: 'FFF7ED' } },
        border: {
          top: { style: 'medium', color: { rgb: 'C9A227' } },
        },
      }
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, filename)
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const computeStatus = (dateStr) => {
  if (!dateStr || dateStr === 'TBD') return 'upcoming'
  const eventDate = new Date(dateStr)
  eventDate.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (eventDate > today) return 'upcoming'
  if (eventDate < today) return 'done'
  return 'ongoing'
}

const parsePrice = (priceStr) => {
  if (!priceStr) return 0
  const num = parseInt(String(priceStr).replace(/[^0-9]/g, ''), 10)
  return isNaN(num) ? 0 : num
}

const calcCustomTotal = (services = []) =>
  services.reduce((sum, s) => sum + parsePrice(s.price), 0)

const fmtCustomTotal = (services = []) => {
  const total = calcCustomTotal(services)
  return total > 0 ? `₹${total.toLocaleString('en-IN')}` : 'Custom Quote'
}

const fmtINR = (val) => {
  const n = parseFloat(val || 0)
  return isNaN(n) ? '₹0' : `₹${n.toLocaleString('en-IN')}`
}

const formatInput = (val) => {
  if (val === undefined || val === null || val === '') return ''
  const num = val.toString().replace(/[^0-9.]/g, '')
  if (!num) return ''
  return Number(num).toLocaleString('en-IN')
}

const parseInput = (val) => {
  return String(val).replace(/,/g, '')
}

const calcBalance = (total, paid) => {
  const t = parseFloat(total || 0)
  const p = parseFloat(paid || 0)
  return Math.max(0, t - p)
}

const calculateBilling = (packageAmount, gstBaseAmount = null, manualGstRate = null, discount = 0, totalPaid = 0) => {
  const total = parseFloat(packageAmount) || 0;
  const disc = parseFloat(discount) || 0;
  const gstRate = (parseFloat(manualGstRate) || 18) / 100;
  const paid = parseFloat(totalPaid) || 0;
  const G = (gstBaseAmount !== null && gstBaseAmount !== undefined && gstBaseAmount !== "") 
    ? (parseFloat(gstBaseAmount) || 0) 
    : total;

  const gstAmt = G * gstRate;
  const pakkaTotal = Math.round(G + gstAmt);
  const kacchaTotal = Math.round(Math.max(0, (total - G) - disc));
  const grandTotal = pakkaTotal + kacchaTotal;
  const balance = Math.round(Math.max(0, grandTotal - paid));

  return {
    gstAmt,
    pakkaTotal,
    kacchaTotal,
    grandTotal,
    balance
  };
};

const paymentStatus = (total, paid) => {
  const t = parseFloat(total || 0)
  const p = parseFloat(paid || 0)
  if (t === 0) return null
  if (p >= t) return { label: 'Fully Paid', color: '#16a34a', bg: '#f0fdf4' }
  if (p === 0) return { label: 'Unpaid', color: '#dc2626', bg: '#fef2f2' }
  return { label: 'Partially Paid', color: '#b45309', bg: '#fff7ed' }
}

// ── Responsive hook ───────────────────────────────────────────────────────────
const useIsMobile = (breakpoint = 640) => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
  )
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [breakpoint])
  return isMobile
}

// ── Micro Components ──────────────────────────────────────────────────────────
const FieldError = ({ msg }) => msg
  ? <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, color: '#dc2626', fontSize: 11.5 }}>
    <Icon name="alertCircle" size={12} color="#dc2626" /> {msg}
  </div>
  : null

// ── Aadhaar Icon SVG ──────────────────────────────────────────────────────────
const AadhaarIcon = ({ color = '#1d4ed8', size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
    stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <circle cx="8" cy="12" r="2" />
    <path d="M13 9h5M13 12h5M13 15h3" />
  </svg>
)

// ── Aadhaar Info Tab Helper ───────────────────────────────────────────────────
const openAadhaarTab = (bookingId = '', clientName = '') => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Aadhaar Card \u2013 ${clientName}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: #f1f5f9;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      background: #fff;
      border-radius: 18px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.10);
      padding: 40px 36px;
      width: 100%;
      max-width: 460px;
      text-align: center;
    }
    .icon-wrap {
      width: 72px; height: 72px;
      background: #fef2f2;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 20px;
      border: 2px solid #fecaca;
    }
    h1 { font-size: 20px; font-weight: 800; color: #0d2461; margin-bottom: 8px; }
    .desc { font-size: 14px; color: #6b7280; line-height: 1.6; margin-bottom: 24px; }
    .info-row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-bottom: 28px; }
    .badge { background: #f8fafc; border: 1px solid #e2e8f0; color: #374151; font-size: 12px; font-weight: 700; padding: 6px 14px; border-radius: 20px; }
    .notice { background: #fefce8; border: 1px solid #fde68a; border-radius: 12px; padding: 14px 16px; font-size: 12px; color: #92400e; line-height: 1.7; text-align: left; }
    .notice strong { color: #78350f; }
    .divider { border: none; border-top: 1.5px solid #f1f5f9; margin: 24px 0; }
    .contact-hint { font-size: 12.5px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon-wrap">
      <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2"/>
        <circle cx="8" cy="12" r="2"/>
        <path d="M13 9h5M13 12h5M13 15h3"/>
        <line x1="2" y1="2" x2="22" y2="22" stroke="#dc2626" stroke-width="2"/>
      </svg>
    </div>
    <h1>No Aadhaar Card on File</h1>
    <p class="desc">Aadhaar card has not been submitted for this booking. Please collect and attach it to complete the client's KYC.</p>
    <div class="info-row">
      <span class="badge">&#128203; ${bookingId}</span>
      <span class="badge">&#128100; ${clientName}</span>
    </div>
    <div class="notice">
      <strong>&#128274; Privacy Notice:</strong> Aadhaar details are sensitive personal information protected under applicable data protection laws. Ensure this document is accessed only by authorised personnel and stored securely.
    </div>
    <hr class="divider" />
    <p class="contact-hint">To attach an Aadhaar card, edit this booking and upload the document via the admin panel.</p>
  </div>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

// ── Payment Panel ─────────────────────────────────────────────────────────────
function PaymentPanel({ form, setForm, setErrors, errors, readOnly = false }) {
  const { gstAmt, baseAfterDiscount, grandTotal, balance } = calculateBilling(
    form.totalAmount,
    form.gstBaseAmount,
    form.manualGstRate,
    form.discountApplied,
    form.paidAmount
  )

  const paid = parseFloat(form.paidAmount || 0)
  const total = grandTotal
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0
  const pStat = paymentStatus(total, paid)

  const updateField = (key, val) => {
    setForm(f => {
      // 1. Create the next state object
      const next = { ...f, [key]: val };

      // 2. Run the full billing calculation with the NEW values
      const res = calculateBilling(
        next.totalAmount,
        next.gstBaseAmount,
        next.manualGstRate || '18',
        next.discountApplied,
        next.paidAmount
      );

      // 3. Return the fully synchronized object
      return { 
        ...next, 
        balanceAmount: res.balance.toString(), 
        finalPayableAmount: res.grandTotal,
        gstTotal: res.gstAmt // Ensure GST total is also tracked if needed
      };
    });
    
    if (setErrors) setErrors(er => ({ ...er, [key]: undefined }));
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #f5f0e0 0%, #fffbf0 100%)',
      border: '1.5px solid #c9a22740',
      borderRadius: 14, padding: '20px',
    }}>
      <div style={{
        fontWeight: 800, fontSize: 13, color: '#0d2461', marginBottom: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon name="wallet" size={14} color="#c9a227" /> Financial Breakdown
        </div>
        {pStat && (
          <span style={{
            fontSize: 11, fontWeight: 700, color: pStat.color,
            background: pStat.bg, padding: '3px 10px', borderRadius: 20,
            border: `1px solid ${pStat.color}30`,
          }}>
            {pStat.label}
          </span>
        )}
      </div>

      {!readOnly && (
        <div className="row g-3 mb-4">
          <div className="col-sm-6">
            <label className="form-label">Payment Method</label>
            <select className="form-select form-input" disabled={readOnly}
              value={form.paymentMethod || 'Cash'}
              onChange={e => updateField('paymentMethod', e.target.value)}>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="UPI">UPI</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
          {form.paymentMethod === 'Cheque' ? (
            <div className="col-sm-6">
              <label className="form-label">Cheque Number</label>
              <input type="text" className="form-control form-input"
                readOnly={readOnly} placeholder="Enter cheque number"
                value={form.chequeNumber || ''}
                onChange={e => updateField('chequeNumber', e.target.value)} />
            </div>
          ) : (form.paymentMethod === 'UPI' || form.paymentMethod === 'Card') ? (
            <div className="col-sm-6">
              <label className="form-label">Transaction ID</label>
              <input type="text" className="form-control form-input"
                readOnly={readOnly} placeholder="Enter transaction ID"
                value={form.transactionId || ''}
                onChange={e => updateField('transactionId', e.target.value)} />
            </div>
          ) : null}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 20 }}>
        <div>
          <label className="form-label" style={{ fontSize: 10.5 }}>BASE TOTAL <span style={{ color: '#dc2626' }}>*</span></label>
          <div className="position-relative">
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#6b7280', fontSize: 12 }}>₹</span>
            <input type="text" className="form-control form-input" style={{ paddingLeft: 22, fontWeight: 700 }}
              value={formatInput(form.totalAmount)} readOnly={readOnly} inputMode="decimal"
              onChange={e => {
                const v = parseInput(e.target.value);
                if (!isNaN(v) || v === '') updateField('totalAmount', v)
              }} />
          </div>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: 10.5 }}>GST BASE</label>
          <div className="position-relative">
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#0d2461', fontSize: 12 }}>₹</span>
            <input type="text" className="form-control form-input" style={{ paddingLeft: 22, fontWeight: 700 }}
              value={formatInput(form.gstBaseAmount)} readOnly={readOnly} inputMode="decimal"
              onChange={e => {
                const v = parseInput(e.target.value);
                if (!isNaN(v) || v === '') updateField('gstBaseAmount', v)
              }} />
          </div>
        </div>
        <div>
          <label className="form-label" style={{ fontSize: 10.5 }}>GST RATE (%)</label>
          <input type="number" className="form-control form-input" style={{ fontWeight: 700 }}
            value={form.manualGstRate || '18'} readOnly={readOnly} onChange={e => updateField('manualGstRate', e.target.value)} />
        </div>
        <div>
          <label className="form-label" style={{ fontSize: 10.5 }}>DISCOUNT</label>
          <div className="position-relative">
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#dc2626', fontSize: 12 }}>-₹</span>
            <input type="text" className="form-control form-input" style={{ paddingLeft: 28, fontWeight: 700 }}
              value={formatInput(form.discountApplied)} readOnly={readOnly} 
              onChange={e => {
                const v = parseInput(e.target.value);
                if (!isNaN(v) || v === '') updateField('discountApplied', v)
              }} />
          </div>
        </div>
      </div>

      <div style={{
        background: '#fff', border: '1px solid #c9a22730', borderRadius: 12, padding: '12px 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20
      }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .4 }}>Final Payable (Incl. GST)</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#0d2461' }}>{fmtINR(total)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .4 }}>GST Included</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#16a34a' }}>+ {fmtINR(gstAmt)}</div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-sm-6">
          <label className="form-label">PAID AMOUNT</label>
          <div className="position-relative">
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#16a34a', fontSize: 13 }}>₹</span>
            <input type="text" className={`form-control form-input ${errors?.paidAmount ? 'is-invalid' : ''}`}
              style={{ paddingLeft: 26, background: '#f0fdf4', border: '1px solid #86efac', fontWeight: 700 }}
              value={formatInput(form.paidAmount)} readOnly={readOnly} 
              onChange={e => {
                const v = parseInput(e.target.value);
                if (!isNaN(v) || v === '') updateField('paidAmount', v)
              }} />
          </div>
          <FieldError msg={errors?.paidAmount} />
        </div>
        <div className="col-sm-6">
          <label className="form-label">BALANCE DUE</label>
          <div className="position-relative">
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: balance > 0 ? '#dc2626' : '#16a34a' }}>₹</span>
            <input type="text" className="form-control form-input" readOnly
              style={{
                paddingLeft: 26, fontWeight: 900,
                background: balance > 0 ? '#fff1f2' : '#f0fdf4',
                color: balance > 0 ? '#dc2626' : '#16a34a',
                border: `1.5px solid ${balance > 0 ? '#fca5a5' : '#86efac'}`
              }}
              value={balance > 0 ? balance.toLocaleString('en-IN') : '0 ✓'} />
          </div>
        </div>
      </div>

      {total > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>
            <span>Payment Progress</span>
            <span>{pct}% paid · {fmtINR(paid)} of {fmtINR(total)}</span>
          </div>
          <div style={{ height: 7, background: '#e5e7eb', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${pct}%`, background: pct === 100 ? '#16a34a' : '#c9a227',
              transition: 'width .4s ease'
            }} />
          </div>
        </div>
      )}
    </div>
  )
}

// ── Edit Modal Form ───────────────────────────────────────────────────────────
function EditBookingModal({ booking, onSave, onClose, packagesList }) {
  const [f, setF] = useState({ ...booking })
  const [errors, setErrors] = useState({})
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))

  return (
    <div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 12,
        marginBottom: 16,
      }}>
        <div>
          <label className="form-label">Client Name</label>
          <input className="form-control form-input" value={f.client || ''} onChange={e => set('client', e.target.value)} />
        </div>
        <div>
          <label className="form-label">Email</label>
          <input className="form-control form-input" type="email" placeholder="client@email.com" value={f.email || ''} onChange={e => set('email', e.target.value)} />
        </div>
        <div>
          <label className="form-label">Phone</label>
          <input className="form-control form-input" type="tel" placeholder="+91 00000 00000" value={f.phone || ''} onChange={e => set('phone', e.target.value)} />
        </div>
        <div>
          <label className="form-label">Package</label>
          <select className="form-select form-input" value={f.pkg || ''} onChange={e => {
            const pkg = (packagesList || []).find(p => p.name === e.target.value)
            setF(p => ({
              ...p,
              pkg: e.target.value,
              amount: pkg?.name === 'Custom Package' ? p.amount : (pkg?.price || p.amount),
            }))
          }}>
            {(packagesList || []).map(p => <option key={p.name}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Event Type</label>
          <select className="form-select form-input" value={f.etype || ''} onChange={e => set('etype', e.target.value)}>
            {EVENT_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Date</label>
          <input className="form-control form-input" value={f.date || ''} onChange={e => set('date', e.target.value)} />
        </div>
        <div>
          <label className="form-label">Time</label>
          <select className="form-select form-input" value={f.time || ''} onChange={e => set('time', e.target.value)}>
            {TIME_SLOTS.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Amount</label>
          <input className="form-control form-input" value={f.amount || ''} onChange={e => set('amount', e.target.value)} />
        </div>
        <div>
          <label className="form-label">Guests</label>
          <select className="form-select form-input" value={f.guests || GUEST_RANGES[0]} onChange={e => set('guests', e.target.value)}>
            {GUEST_RANGES.map(g => <option key={g}>{g}</option>)}
          </select>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Lawn Selection <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 500 }}>(Select one or both)</span></label>
          <div className="nb-chip-wrap" style={{ marginTop: 4 }}>
            {LAWNS.map(lawn => {
              const active = f.lawns?.includes(lawn)
              return (
                <button key={lawn} type="button" className={`nb-chip ${active ? 'active' : ''}`}
                  onClick={() => {
                    const next = active
                      ? (f.lawns || []).filter(l => l !== lawn)
                      : [...(f.lawns || []), lawn]
                    set('lawns', next)
                  }}
                >
                  {active && <Icon name="check" size={12} color="#fff" />}
                  {lawn}
                </button>
              )
            })}
          </div>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Notes</label>
          <textarea className="form-control form-input form-textarea" value={f.notes || ''} onChange={e => set('notes', e.target.value)} />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <PaymentPanel
            form={{
              totalAmount: f.totalAmount,
              paidAmount: f.paidAmount,
              balanceAmount: f.balanceAmount,
              paymentMethod: f.paymentMethod,
              transactionId: f.transactionId,
              chequeNumber: f.chequeNumber,
              finalPayableAmount: f.finalPayableAmount
            }}
            setForm={(updater) => {
              setF(prev => {
                const patch = typeof updater === 'function'
                  ? updater({
                    totalAmount: prev.totalAmount,
                    paidAmount: prev.paidAmount,
                    balanceAmount: prev.balanceAmount,
                    paymentMethod: prev.paymentMethod,
                    transactionId: prev.transactionId,
                    chequeNumber: prev.chequeNumber,
                    finalPayableAmount: prev.finalPayableAmount
                  })
                  : updater
                return { ...prev, ...patch }
              })
            }}
            errors={errors}
            setErrors={setErrors}
          />
        </div>

        {f.customServices?.length > 0 && (
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Custom Services</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {f.customServices.map((s, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  flexWrap: 'wrap', gap: 8,
                  background: '#f5f0e0', border: '1px solid #c9a22730',
                  borderRadius: 8, padding: '7px 12px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a227', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#0d2461' }}>{s.name}</span>
                    {s.category && (
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#6b7280', background: '#e5e7eb', borderRadius: 5, padding: '2px 6px' }}>
                        {s.category}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#c9a227' }}>{s.price || '-'}</span>
                </div>
              ))}
              {calcCustomTotal(f.customServices) > 0 && (
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  paddingTop: 8, borderTop: '1.5px dashed #c9a22750',
                  fontSize: 13, fontWeight: 800,
                }}>
                  <span style={{ color: '#374151' }}>Total</span>
                  <span style={{ color: '#c9a227' }}>{fmtCustomTotal(f.customServices)}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn-primary d-inline-flex align-items-center gap-1" onClick={() => {
          const { grandTotal, kacchaTotal } = calculateBilling(f.totalAmount, f.gstBaseAmount, f.manualGstRate, f.discountApplied, f.paidAmount)
          const paid = parseFloat(f.paidAmount || 0)
          const disc = parseFloat(f.discountApplied || 0)
          const totalAmount = parseFloat(f.totalAmount || 0)
          const gstBase = parseFloat(f.gstBaseAmount || f.totalAmount || 0)
          const offTheBooks = totalAmount - gstBase

          if (disc > offTheBooks + 0.1) {
            toast.error(`Discount (₹${disc}) cannot exceed the Non-GST portion (₹${offTheBooks})`)
            return
          }
          if (paid > grandTotal + 0.5 && grandTotal > 0) {
            toast.error(`Paid amount cannot exceed ${fmtINR(grandTotal)}`)
            return
          }

          onSave(f)
        }}>
          <Icon name="check" size={14} color="#fff" /> Save Changes
        </button>
        <button className="btn-ghost d-inline-flex align-items-center gap-1" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}

// ── Table Sort Header ─────────────────────────────────────────────────────────
function SortTh({ field, children, sort, setSort }) {
  const active = sort.field === field
  return (
    <th onClick={() => setSort({ field, dir: active && sort.dir === 'asc' ? 'desc' : 'asc' })}
      style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}>
      <div className="d-flex align-items-center gap-1">
        {children}
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: .6, opacity: active ? 1 : .3 }}>
          <span style={{ fontSize: 8, color: active && sort.dir === 'asc' ? '#c9a227' : 'inherit' }}>▲</span>
          <span style={{ fontSize: 8, color: active && sort.dir === 'desc' ? '#c9a227' : 'inherit' }}>▼</span>
        </div>
      </div>
    </th>
  )
}

// ── Event Cell with Read More ─────────────────────────────────────────────────
function EventCell({ pkg, etype }) {
  const [open, setOpen] = useState(false)
  const text = pkg || ''
  const limit = 25
  const hasMore = text.length > limit
  const short = text.substring(0, limit)

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>
        {open || !hasMore ? text : short + '…'}
        {hasMore && (
          <button
            onClick={(e) => { e.stopPropagation(); setOpen(v => !v) }}
            style={{
              marginLeft: 5, background: 'none', border: 'none', padding: 0,
              fontSize: 10, fontWeight: 700, color: '#c9a227', cursor: 'pointer',
              textDecoration: 'underline', whiteSpace: 'nowrap',
            }}
          >
            {open ? 'less' : 'read more'}
          </button>
        )}
      </div>
      <span className="badge bg-info text-dark" style={{ fontSize: 10, marginTop: 4 }}>{etype}</span>
    </div>
  )
}

function StatusPill({ status }) {
  const colors = {
    upcoming: { bg: '#e0f2fe', text: '#0369a1', dot: '#0ea5e9' },
    ongoing: { bg: '#fff7ed', text: '#c2410c', dot: '#f97316' },
    done: { bg: '#f0fdf4', text: '#15803d', dot: '#22c55e' },
  }
  const c = colors[status] || { bg: '#f3f4f6', text: '#374151', dot: '#9ca3af' }
  const label = status === 'done' ? 'Event Done' : status === 'ongoing' ? 'Ongoing' : 'Upcoming'
  return (
    <div className="d-inline-flex align-items-center gap-2"
      style={{
        background: c.bg, color: c.text, padding: '4px 10px', borderRadius: 20,
        fontSize: 11, fontWeight: 700, textTransform: 'capitalize',
        cursor: 'default', border: `1px solid ${c.text}20`, whiteSpace: 'nowrap',
      }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      {label}
    </div>
  )
}

// ── Payment Badge ─────────────────────────────────────────────────────────────
function PaymentBadge({ totalAmount, paidAmount, balanceAmount, finalPayableAmount }) {
  const total = parseFloat(finalPayableAmount || totalAmount || 0)
  const balance = parseFloat(balanceAmount !== undefined ? balanceAmount : calcBalance(total, paidAmount))
  if (!total) return (
    <span style={{ fontSize: 10, fontWeight: 700, color: '#6b7280', background: '#f3f4f6', padding: '3px 8px', borderRadius: 6, border: '1px solid #e5e7eb' }}>
      No Bill
    </span>
  )
  const color = balance <= 0 ? '#16a34a' : balance < total ? '#b45309' : '#dc2626'
  const bg = balance <= 0 ? '#f0fdf4' : balance < total ? '#fff7ed' : '#fef2f2'
  const label = balance <= 0 ? '✓ Paid' : balance < total ? 'Partial' : 'Unpaid'
  return (
    <span style={{
      fontSize: 11, fontWeight: 800, color, background: bg,
      padding: '3px 8px', borderRadius: 6,
      border: `1px solid ${color}30`, display: 'inline-block', whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}

// ── Mobile Booking Card ───────────────────────────────────────────────────────
function MobileBookingCard({ b, onView }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
      padding: '14px 16px', marginBottom: 10,
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#0d2461', textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
            {b.isInvoiceLocked && <Icon name="lock" size={12} color="#c9a227" />}
            {b.client}
          </div>
          <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 1 }}>{b.bookingId}</div>
        </div>
        <StatusPill status={b.status} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px', marginBottom: 12 }}>
        <div style={{ gridColumn: 'span 2' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: .4, marginBottom: 2 }}>Package & Event</div>
          <EventCell pkg={b.pkg} etype={b.etype} />
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: .4, marginBottom: 2 }}>Date</div>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>{b.date || 'TBD'}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: .4, marginBottom: 2 }}>Time</div>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>{b.time || 'TBD'}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0d2461' }}>
            {parseFloat(b.finalPayableAmount || b.totalAmount || 0) > 0 ? fmtINR(b.finalPayableAmount || b.totalAmount) : (b.amount || 'Custom')}
          </span>
          <PaymentBadge totalAmount={b.totalAmount} paidAmount={b.paidAmount} balanceAmount={b.balanceAmount} finalPayableAmount={b.finalPayableAmount} />
        </div>
        <button
          className="btn btn-sm d-inline-flex align-items-center gap-1"
          style={{ background: '#f5f0e0', border: '1px solid #c9a22740', color: '#0d2461', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}
          onClick={() => onView(b)}
        >
          View Details
        </button>
      </div>
    </div>
  )
}

// ── Report Modal ──────────────────────────────────────────────────────────────
const ReportModal = ({ open, onClose, onExport }) => {
  const [period, setPeriod] = useState('all')
  const [gstType, setGstType] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  if (!open) return null

  const handleDownload = () => {
    onExport({ period, gstType, selectedMonth, selectedYear, startDate, endDate })
  }

  return (
    <Modal open={open} onClose={onClose} title="Download Report for CA">
      <div style={{ padding: '5px 0' }}>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>
          Generate a detailed XLSX report for your accountant. Choose the period and tax status below.
        </p>

        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Tax Status (GST)</label>
          <select className="form-select form-input" style={{ fontSize: 14 }} value={gstType} onChange={e => setGstType(e.target.value)}>
            <option value="all">Both (GST + Non-GST)</option>
            <option value="with">With GST (Pakka) Only</option>
            <option value="without">Without GST (Kaccha) Only</option>
          </select>
        </div>

        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Select Period</label>
          <select className="form-select form-input" style={{ fontSize: 14 }} value={period} onChange={e => setPeriod(e.target.value)}>
            <option value="all">All Records</option>
            <option value="month">Month Wise</option>
            <option value="range">Specific Date Range</option>
          </select>
        </div>

        {period === 'month' && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 3, display: 'block' }}>Month</label>
              <select className="form-select form-input" style={{ fontSize: 14 }} value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 3, display: 'block' }}>Year</label>
              <select className="form-select form-input" style={{ fontSize: 14 }} value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
                {[2024, 2025, 2026, 2027].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {period === 'range' && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 3, display: 'block' }}>From</label>
              <input type="date" className="form-control form-input" style={{ fontSize: 14 }} value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 3, display: 'block' }}>To</label>
              <input type="date" className="form-control form-input" style={{ fontSize: 14 }} value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          </div>
        )}

        <div style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: 14 }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleDownload} style={{ fontSize: 14, padding: '8px 24px' }}>
            <Icon name="download" size={14} color="#fff" />
            <span style={{ marginLeft: 8 }}>Download XLSX</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Bookings() {
  const navigate = useNavigate()
  const { user } = useContext(AuthContext)
  const isMobile = useIsMobile(768)

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [packagesList, setPackagesList] = useState([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState({ field: 'bookingId', dir: 'desc' })
  const [viewBooking, setViewBooking] = useState(null)
  const [staffMembers, setStaffMembers] = useState([])
  const [staffMembersLoading, setStaffMembersLoading] = useState(true)
  const [staffMembersLoadFailed, setStaffMembersLoadFailed] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState([])
  const [savingAssignment, setSavingAssignment] = useState(false)
  const [editBooking, setEditBooking] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [aadhaarPreviewUrl, setAadhaarPreviewUrl] = useState(null)
  const [searchParams] = useSearchParams()

  const [filterMonth, setFilterMonth] = useState('all')
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString())
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [filterGst, setFilterGst] = useState('all')

  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [payForm, setPayForm] = useState({ amount: '', method: 'Cash', transactionId: '', notes: '', date: new Date().toISOString().split('T')[0] })
  const [addingPay, setAddingPay] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const canManageBookings = ['Admin', 'SuperAdmin'].includes(user?.role)

  useEffect(() => {
    if (!canManageBookings) return
    api.get('/users')
      .then(({ data }) => setStaffMembers(data.filter(account => account.role === 'Staff')))
      .catch(error => {
        setStaffMembersLoadFailed(true)
        toast.error(error.response?.data?.message || 'Could not load staff accounts')
      })
      .finally(() => setStaffMembersLoading(false))
  }, [canManageBookings])

  useEffect(() => {
    setSelectedStaff((viewBooking?.assignedStaff || []).map(account =>
      typeof account === 'string' ? account : account._id
    ))
  }, [viewBooking])

  const saveStaffAssignment = async () => {
    if (!viewBooking) return
    setSavingAssignment(true)
    try {
      const { data } = await api.put(`/bookings/${viewBooking._id}`, { assignedStaff: selectedStaff })
      setBookings(current => current.map(booking => booking._id === data._id ? data : booking))
      setViewBooking(current => current?._id === data._id ? { ...current, ...data } : current)
      toast.success('Staff assignment updated')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update staff assignment')
    } finally {
      setSavingAssignment(false)
    }
  }

  const handleAddInstallment = async () => {
    if (!payForm.amount || parseFloat(payForm.amount) <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    const amountNum = parseFloat(payForm.amount)
    const balance = parseFloat(viewBooking.balanceAmount || 0)

    if (amountNum > balance + 0.1) {
      toast.error(`Amount exceeds balance (Remaining: ${fmtINR(balance)})`)
      return
    }

    const t = toast.loading('Adding payment installment...')
    setAddingPay(true)
    try {
      const { data } = await api.post(`/bookings/${viewBooking._id}/payments`, payForm)
      toast.success(data.message || 'Payment added!', { id: t })
      
      // Update local state
      setBookings(prev => prev.map(b => b._id === viewBooking._id ? data.booking : b))
      setViewBooking(data.booking)
      
      // Reset form
      setPayForm({ amount: '', method: 'Cash', transactionId: '', notes: '', date: new Date().toISOString().split('T')[0] })
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.message || 'Failed to add payment', { id: t })
    } finally {
      setAddingPay(false)
    }
  }

  useEffect(() => {
    const q = searchParams.get('search')
    if (q) setSearch(q)
  }, [searchParams])

  const PER_PAGE = 8

  const filtered = useMemo(() => {
    let res = [...bookings]
    if (filterStatus !== 'all') res = res.filter(b => b.status === filterStatus)

    if (filterMonth !== 'all' || filterYear !== 'all') {
      res = res.filter(b => {
        const d = b.start ? new Date(b.start) : new Date(b.date)
        if (isNaN(d)) return true // Don't filter out if date is unparseable
        const matchMonth = filterMonth === 'all' || d.getMonth() === parseInt(filterMonth)
        const matchYear = filterYear === 'all' || d.getFullYear() === parseInt(filterYear)
        return matchMonth && matchYear
      })
    }

    if (startDate) {
      const s = new Date(startDate)
      s.setHours(0, 0, 0, 0)
      res = res.filter(b => {
        const d = b.start ? new Date(b.start) : new Date(b.date)
        return isNaN(d) || d >= s
      })
    }
    if (endDate) {
      const e = new Date(endDate)
      e.setHours(23, 59, 59, 999)
      res = res.filter(b => {
        const d = b.start ? new Date(b.start) : new Date(b.date)
        return isNaN(d) || d <= e
      })
    }

    if (filterGst === 'with') {
      res = res.filter(b => (b.gstBaseAmount || 0) > 0)
    } else if (filterGst === 'without') {
      res = res.filter(b => (b.kacchaAmount || 0) > 0)
    }

    if (search) {
      const q = search.toLowerCase()
      const cleanSearch = q.replace(/\D/g, '')
      res = res.filter(b => {
        const matchText =
          b.client?.toLowerCase().includes(q) ||
          b.bookingId?.toLowerCase().includes(q) ||
          b.pkg?.toLowerCase().includes(q) ||
          b.etype?.toLowerCase().includes(q) ||
          b.venue?.toLowerCase().includes(q)
        const bPhoneClean = (b.phone || '').replace(/\D/g, '')
        const matchPhone = cleanSearch && bPhoneClean.includes(cleanSearch)
        return matchText || matchPhone
      })
    }
    res.sort((a, b) => {
      let vA = a[sort.field], vB = b[sort.field]
      if (sort.field === 'bookingId') {
        vA = parseInt(vA?.replace(/\D/g, '') || 0, 10)
        vB = parseInt(vB?.replace(/\D/g, '') || 0, 10)
      }
      if (vA < vB) return sort.dir === 'asc' ? -1 : 1
      if (vA > vB) return sort.dir === 'asc' ? 1 : -1
      return 0
    })
    return res
  }, [bookings, search, filterStatus, sort, filterMonth, filterYear, startDate, endDate, filterGst])

  const paginated = useMemo(() => filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE), [filtered, page])
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  const fetchPackages = useCallback(async () => {
    try {
      const { data } = await api.get('/packages')
      const pkgs = data.map(p => ({
        icon: TIER_ICON_MAP[p.tier] || 'silver',
        iconColor: TIER_COLOR_MAP[p.tier] || '#6b7280',
        name: p.name,
        price: p.price,
        rawPrice: parseInt((p.price || '0').replace(/[^0-9]/g, ''), 10),
        desc: p.desc,
        accent: TIER_COLOR_MAP[p.tier] || '#6b7280',
      }))
      setPackagesList([
        ...pkgs,
        { icon: 'custom', iconColor: '#c9a227', name: 'Custom Package', price: 'Quote', rawPrice: 0, desc: 'Tailored services, flexible crew & pricing', accent: '#c9a227' },
      ])
    } catch {
      toast.error('Failed to load packages')
    }
  }, [])

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/bookings')
      if (Array.isArray(data)) setBookings(data.map(b => ({ ...b, status: computeStatus(b.start || b.date) })))
      else toast.error('Invalid data format received from server')
    } catch (error) {
      toast.error(`Fetch failed: ${error.response?.data?.message || error.message}`)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPackages()
    fetchBookings()
  }, [fetchPackages, fetchBookings])

  // Listen for background sync success to refresh the list
  useEffect(() => {
    const handleSyncSuccess = () => {
      console.log('Bookings: Sync success detected, refreshing list...');
      fetchBookings();
    };
    window.addEventListener('sync-success', handleSyncSuccess);
    return () => window.removeEventListener('sync-success', handleSyncSuccess);
  }, [fetchBookings])

  const saveEdit = async (updated) => {
    const total = parseFloat(updated.totalAmount || 0)
    const paid = parseFloat(updated.paidAmount || 0)
    if (total > 0 && paid > total) {
      toast.error('Paid amount cannot exceed total amount')
      return
    }
    try {
      const { data } = await api.put(`/bookings/${updated._id}`, updated)
      setBookings(prev => prev.map(b => b._id === data._id ? { ...data, status: computeStatus(data.start || data.date) } : b))
      setEditBooking(null)
      toast.success('Booking updated successfully')
    } catch (error) {
      toast.error(`Update failed: ${error.response?.data?.message || error.message}`)
    }
  }

  const deleteBooking = async (id) => {
    try {
      const response = await api.delete(`/bookings/${id}`)
      setBookings(prev => prev.filter(b => b._id !== id))
      setDeleteTarget(null)
      toast.success(response.data.message || 'Booking moved to Recycle Bin')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed')
    }
  }

  const unlockBooking = async (id) => {
    if (!window.confirm('Are you sure you want to UNLOCK this booking? This allows editing financial data again.')) return;
    try {
      await api.put(`/bookings/${id}`, { isInvoiceLocked: false });
      setBookings(prev => prev.map(b => b._id === id ? { ...b, isInvoiceLocked: false } : b));
      setViewBooking(prev => prev?._id === id ? { ...prev, isInvoiceLocked: false } : prev);
      toast.success('Booking unlocked successfully');
    } catch (error) {
      toast.error('Unlock failed');
    }
  }

  // ── Shared row builder ────────────────────────────────────────────────────
  const buildFullRow = (b) => [
    b.bookingId || '',
    b.client || '',
    b.email || '',
    b.pkg || '',
    b.etype || '',
    b.date || '',
    b.time || '',
    b.amount || '',
    parseFloat(b.totalAmount || 0),
    parseFloat(b.gstBaseAmount || 0),
    parseFloat(b.kacchaAmount || 0),
    parseFloat(b.gstTotal || 0),
    parseFloat(b.discountApplied || 0),
    parseFloat(b.finalPayableAmount || b.totalAmount || 0),
    parseFloat(b.paidAmount || 0),
    parseFloat(b.balanceAmount || 0),
    b.status || '',
  ]

  const FULL_HEADERS = [
    'Booking ID', 'Client Name', 'Email', 'Package', 'Event Type',
    'Date', 'Time', 'Amount', 'Base Total', 'With GST Portion',
    'Without GST Portion', 'GST Amount', 'Discount', 'Grand Total',
    'Paid', 'Balance', 'Status',
  ]

  const sumCols = (rows, indices) => {
    const totals = Array(FULL_HEADERS.length).fill('')
    totals[0] = 'TOTAL'
    indices.forEach(i => {
      totals[i] = rows.reduce((acc, r) => acc + (parseFloat(r[i]) || 0), 0)
    })
    return totals
  }

  // ── Advanced report (modal) ───────────────────────────────────────────────
  const handleExport = async (cfg) => {
    const { period, gstType, selectedMonth, selectedYear, startDate: s, endDate: e } = cfg

    let data = [...bookings]

    if (period === 'month') {
      data = data.filter(b => {
        const d = new Date(b.date)
        return !isNaN(d) && d.getMonth() === parseInt(selectedMonth) && d.getFullYear() === parseInt(selectedYear)
      })
    } else if (period === 'range') {
      if (s) { const sd = new Date(s); sd.setHours(0, 0, 0, 0); data = data.filter(b => { const d = new Date(b.date); return !isNaN(d) && d >= sd }) }
      if (e) { const ed = new Date(e); ed.setHours(23, 59, 59, 999); data = data.filter(b => { const d = new Date(b.date); return !isNaN(d) && d <= ed }) }
    }

    if (gstType === 'with') data = data.filter(b => (b.gstBaseAmount || 0) > 0)
    if (gstType === 'without') data = data.filter(b => (b.gstBaseAmount || 0) === 0)

    if (data.length === 0) { toast.error('No records found for the selected criteria'); return }

    const t = toast.loading('Generating XLSX report…')
    try {
      await loadXLSX()
      const rows = data.map(buildFullRow)
      // numeric total row for cols 8-15
      rows.push(sumCols(rows, [8, 9, 10, 11, 12, 13, 14, 15]))

      const date = new Date().toISOString().split('T')[0]
      writeStyledXLSX(FULL_HEADERS, rows, FULL_REPORT_COLS, 'Bookings Report', `bookings_report_${date}.xlsx`)

      toast.success('Report downloaded!', { id: t })
      setIsReportModalOpen(false)
    } catch (err) {
      console.error(err)
      toast.error('Export failed', { id: t })
    }
  }

  // ── Quick exports (Pakka / Kaccha / Total) ────────────────────────────────
  const handleDirectExport = async (type) => {
    const t = toast.loading('Generating XLSX report…')
    try {
      await loadXLSX()
      const data = [...filtered]
      if (data.length === 0) { toast.error('No records match your filters', { id: t }); return }

      const date = new Date().toISOString().split('T')[0]

      if (type === 'pakka') {
        const pakkaRecords = data.filter(b => (b.gstBaseAmount || 0) > 0)
        if (pakkaRecords.length === 0) { toast.error('No Pakka (GST) records in this view', { id: t }); return }

        const headers = [
          'Booking ID', 'Client Name', 'Date', 'GST Number',
          'Taxable Amount', 'CGST (9%)', 'SGST (9%)', 'GST Total', 'Pakka Final Amount',
        ]

        let sumTaxable = 0, sumGst = 0, sumFinal = 0
        const rows = pakkaRecords.map(b => {
          const taxable = parseFloat(b.gstBaseAmount || 0)
          const gst = parseFloat(b.gstTotal || 0)
          const final = taxable + gst
          sumTaxable += taxable; sumGst += gst; sumFinal += final
          return [b.bookingId, b.client, b.date, b.gstNumber || '', taxable, gst / 2, gst / 2, gst, final]
        })
        rows.push(['TOTAL', '', '', '', sumTaxable, sumGst / 2, sumGst / 2, sumGst, sumFinal])

        writeStyledXLSX(headers, rows, PAKKA_COLS, 'Pakka Report', `pakka_report_${date}.xlsx`)
      }

      else if (type === 'kaccha') {
        const kacchaRecords = data.filter(b => (b.kacchaAmount || 0) > 0)
        if (kacchaRecords.length === 0) { toast.error('No Kaccha records in this view', { id: t }); return }

        const headers = ['Booking ID', 'Client Name', 'Date', 'Kaccha Base', 'Discount', 'Kaccha Final']

        let sumBase = 0, sumDisc = 0, sumFinal = 0
        const rows = kacchaRecords.map(b => {
          const kFinal = parseFloat(b.kacchaAmount || 0)
          const disc = parseFloat(b.discountApplied || 0)
          const kBase = kFinal + disc
          sumBase += kBase; sumDisc += disc; sumFinal += kFinal
          return [b.bookingId, b.client, b.date, kBase, disc, kFinal]
        })
        rows.push(['TOTAL', '', '', sumBase, sumDisc, sumFinal])

        writeStyledXLSX(headers, rows, KACCHA_COLS, 'Kaccha Report', `kaccha_report_${date}.xlsx`)
      }

      else {
        // Total — uses current filtered view, all columns
        const rows = data.map(buildFullRow)
        rows.push(sumCols(rows, [8, 9, 10, 11, 12, 13, 14, 15]))
        writeStyledXLSX(FULL_HEADERS, rows, FULL_REPORT_COLS, 'Total Report', `total_report_${date}.xlsx`)
      }

      toast.success('Report downloaded!', { id: t })
    } catch (err) {
      console.error(err)
      toast.error('Export failed', { id: t })
    }
  }

  const kpis = [
    { label: 'Total Bookings', value: bookings.length, sub: 'All time', color: '#c9a227' },
    { label: 'Upcoming', value: bookings.filter(b => b.status === 'upcoming').length, sub: 'Future events', color: '#0369a1' },
    { label: 'Ongoing', value: bookings.filter(b => b.status === 'ongoing').length, sub: 'Happening today', color: '#c2410c' },
    { label: 'Done', value: bookings.filter(b => b.status === 'done').length, sub: 'Successfully finished', color: '#15803d' },
  ]

  return (
    <div className="page-wrap">

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
        {kpis.map((k, i) => (
          <div key={i} className="card fade-up" style={{ borderLeft: `4px solid ${k.color}`, animationDelay: `${i * .06}s` }}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: .6, color: 'var(--muted)' }}>{k.label}</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 26 : 32, lineHeight: 1.1, marginTop: 4 }}>{k.value}</div>
            <div style={{ fontSize: 12.5, color: k.color, marginTop: 3, fontWeight: 600 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Bookings Table / Card List */}
      <div className="card fade-up-1">

        {/* Section header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: isMobile ? 18 : 22, fontWeight: 700, color: '#0d2461' }}>All Bookings</div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{filtered.length} of {bookings.length} bookings</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 }}>
            <button className="btn-primary btn-sm d-inline-flex align-items-center gap-1" onClick={() => navigate('/bookings/new')}>
              <Icon name="plus" size={13} color="#fff" />
              {isMobile ? 'New' : 'New Booking'}
            </button>
            <button className="btn-ghost btn-sm d-inline-flex align-items-center gap-1" onClick={() => handleDirectExport('pakka')}>
              <Icon name="download" size={12} color="currentColor" />
              Pakka (GST)
            </button>
            <button className="btn-ghost btn-sm d-inline-flex align-items-center gap-1" onClick={() => handleDirectExport('kaccha')}>
              <Icon name="download" size={12} color="currentColor" />
              Kaccha (Non-GST)
            </button>
            <button className="btn-ghost btn-sm d-inline-flex align-items-center gap-1" onClick={() => handleDirectExport('total')}>
              <Icon name="download" size={12} color="currentColor" />
              Total Report
            </button>
            <button className="btn-ghost btn-sm d-inline-flex align-items-center gap-1" onClick={() => setIsReportModalOpen(true)}>
              <Icon name="download" size={12} color="currentColor" />
              Advanced
            </button>
          </div>
        </div>

        {/* Search + Filter chips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          <div className="position-relative">
            <span className="position-absolute top-50 translate-middle-y d-flex align-items-center" style={{ left: 10, pointerEvents: 'none' }}>
              <Icon name="search" size={13} color="var(--muted)" />
            </span>
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search by client, package, event…"
              className="form-control form-input"
              style={{ paddingLeft: 34, height: 38, width: '100%' }}
            />
            {search && (
              <button onClick={() => { setSearch(''); setPage(1) }}
                className="position-absolute top-50 translate-middle-y d-flex align-items-center"
                style={{ right: 10, background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
                <Icon name="xCircle" size={14} color="var(--muted)" />
              </button>
            )}
          </div>

          {/* Advanced Filters Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', background: '#f8fafc', padding: '12px', borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Month</label>
              <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)} className="form-select form-input" style={{ height: 36, fontSize: 13, minWidth: 110 }}>
                <option value="all">All Months</option>
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Year</label>
              <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className="form-select form-input" style={{ height: 36, fontSize: 13, minWidth: 90 }}>
                <option value="all">All Years</option>
                {[2024, 2025, 2026, 2027].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Start Date</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-control form-input" style={{ height: 36, fontSize: 13, padding: '0 10px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>End Date</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="form-control form-input" style={{ height: 36, fontSize: 13, padding: '0 10px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>GST Type</label>
              <select value={filterGst} onChange={e => setFilterGst(e.target.value)} className="form-select form-input" style={{ height: 36, fontSize: 13, minWidth: 120 }}>
                <option value="all">All (Total)</option>
                <option value="with">With GST</option>
                <option value="without">Without GST</option>
              </select>
            </div>
            <button
              className="btn btn-sm btn-ghost"
              style={{ marginTop: 'auto', height: 36, fontSize: 12, fontWeight: 700, color: '#dc2626' }}
              onClick={() => {
                setFilterMonth('all')
                setFilterYear(new Date().getFullYear().toString())
                setStartDate('')
                setEndDate('')
                setFilterGst('all')
                setSearch('')
                setFilterStatus('all')
              }}
            >
              Reset
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingBottom: 2 }}>
            {['all', ...STATUSES].map(s => (
              <button key={s}
                className={`chip ${filterStatus === s ? 'active' : ''}`}
                style={{ fontSize: 12, padding: '5px 12px', whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 20 }}
                onClick={() => { setFilterStatus(s); setPage(1) }}>
                {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                {s !== 'all' && (
                  <span style={{ marginLeft: 4, fontSize: 10, opacity: .65 }}>
                    ({bookings.filter(b => b.status === s).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop table | Mobile cards */}
        {isMobile ? (
          <div>
            {paginated.length === 0
              ? <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: 14 }}>No bookings match your search</div>
              : paginated.map(b => <MobileBookingCard key={b._id} b={b} onView={(booking) => setViewBooking({ ...booking, tempGstAmount: booking.gstBaseAmount || 0 })} />)
            }
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table table table-hover align-middle">
              <thead>
                <tr>
                  <th>CLIENT</th>
                  <th>EVENT</th>
                  <th>DATE</th>
                  <th>PAYMENT</th>
                  <th>INVOICE</th>
                  <th>STATUS</th>
                  <th className="text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0
                  ? <tr><td colSpan={7} className="text-center py-5" style={{ color: 'var(--muted)', fontSize: 14 }}>No bookings match your search</td></tr>
                  : paginated.map(b => (
                    <tr key={b._id}>
                      <td>
                        <div style={{ fontWeight: 800, fontSize: 15, color: '#0d2461', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: 6 }}>
                          {b.isInvoiceLocked && <Icon name="lock" size={12} color="#c9a227" />}
                          {b.client}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 2 }}>{b.email}</div>
                        <div style={{ fontSize: 10, color: 'var(--muted)' }}>{b.bookingId}</div>
                      </td>
                      <td><EventCell pkg={b.pkg} etype={b.etype} /></td>
                      <td className="text-nowrap">
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{b.date || 'TBD'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{b.time || 'TBD'}</div>
                      </td>
                      <td>
                        <div style={{
                          background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10,
                          padding: '8px 12px', minWidth: 110, display: 'inline-flex', flexDirection: 'column', gap: 4,
                          boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                        }}>
                          {parseFloat(b.finalPayableAmount || b.totalAmount || 0) > 0 ? (
                            <>
                              <div style={{ fontSize: 14, fontWeight: 800, color: '#0d2461' }}>{fmtINR(b.finalPayableAmount || b.totalAmount)}</div>
                              <div style={{ fontSize: 9, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginTop: -2 }}>Final Payable</div>
                              <PaymentBadge totalAmount={b.totalAmount} paidAmount={b.paidAmount} balanceAmount={b.balanceAmount} finalPayableAmount={b.finalPayableAmount} />
                              {b.payments?.length > 1 && (
                                <div style={{ fontSize: 9, color: '#15803d', fontWeight: 800 }}>{b.payments.length} Installments</div>
                              )}
                            </>
                          ) : (
                            <>
                              <div style={{ fontSize: 14, fontWeight: 800, color: '#0d2461' }}>{b.amount || 'Custom'}</div>
                              <PaymentBadge totalAmount={0} paidAmount={0} balanceAmount={0} />
                            </>
                          )}
                        </div>
                      </td>
                      <td>
                        {b.pakkaInvoiceId ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#16a34a', fontSize: 12, fontWeight: 700 }}>
                            <Icon name="check" size={14} color="#16a34a" /> Dual
                          </div>
                        ) : (
                          <span style={{ fontSize: 11, color: '#94a3b8' }}>- Pending -</span>
                        )}
                      </td>
                      <td><StatusPill status={b.status} /></td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm d-inline-flex align-items-center gap-1"
                          style={{ background: '#f5f0e0', border: '1px solid #c9a22740', color: '#0d2461', fontSize: 11, fontWeight: 700 }}
                          onClick={() => setViewBooking({ ...b, tempGstAmount: b.gstBaseAmount || 0 })}>
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)',
            flexWrap: 'wrap', gap: 8,
          }}>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              {(page - 1) * PER_PAGE + 1}-{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </span>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <button className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center"
                disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '4px 8px' }}>
                <Icon name="chevronLeft" size={14} color="currentColor" />
                {!isMobile && <span style={{ marginLeft: 4 }}>Prev</span>}
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => !isMobile || Math.abs(p - page) <= 1 || p === 1 || p === totalPages)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…')
                  acc.push(p)
                  return acc
                }, [])
                .map((p, i) =>
                  p === '…'
                    ? <span key={`ellipsis-${i}`} style={{ padding: '0 4px', color: 'var(--muted)', fontSize: 13 }}>…</span>
                    : <button key={p} className="btn btn-sm" onClick={() => setPage(p)}
                      style={{
                        background: p === page ? 'linear-gradient(135deg,#c9a227,#f0c950)' : 'transparent',
                        color: p === page ? '#0a1628' : 'var(--muted)',
                        border: `1px solid ${p === page ? '#c9a227' : 'var(--border)'}`,
                        fontWeight: p === page ? 800 : 500, minWidth: 32,
                      }}>{p}</button>
                )
              }

              <button className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center"
                disabled={page === totalPages} onClick={() => setPage(p => p + 1)} style={{ padding: '4px 8px' }}>
                {!isMobile && <span style={{ marginRight: 4 }}>Next</span>}
                <Icon name="chevronRight" size={14} color="currentColor" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── View Modal ── */}
      <Modal open={!!viewBooking} onClose={() => setViewBooking(null)} title="Booking Details" size="lg">
        {viewBooking && (
          <div>
            {viewBooking.venue && (
              <div style={{
                background: 'linear-gradient(135deg, #0d2461 0%, #1a3a7a 100%)',
                borderRadius: 12, padding: '14px 18px', marginBottom: 16,
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10, background: '#c9a22720',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="#c9a227" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#c9a22790', textTransform: 'uppercase', letterSpacing: .7, marginBottom: 2 }}>Venue / Lawn</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>{viewBooking.venue}</div>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
              {[
                ['Booking ID', viewBooking.bookingId],
                ['Client', viewBooking.client],
                ['Email', viewBooking.email],
                ['Phone', viewBooking.phone || '-'],
                ['Package', viewBooking.pkg],
                ['Event Type', viewBooking.etype],
                ['Date & Time', (
                  <div className="d-flex align-items-center gap-2">
                    <Icon name="clock" size={14} color="#c9a227" />
                    {viewBooking.date} at {viewBooking.time}
                  </div>
                )],
                ['Amount', viewBooking.amount],
                ['Payment Mode', viewBooking.paymentMethod || 'Cash'],
                ...(viewBooking.paymentMethod === 'UPI' || viewBooking.paymentMethod === 'Card' ? [['Transaction ID', viewBooking.transactionId || '—']] : []),
                ...(viewBooking.paymentMethod === 'Cheque' ? [['Cheque Number', viewBooking.chequeNumber || '—']] : []),
                ['Services', viewBooking.customServices?.length
                  ? viewBooking.customServices.map(s => s.name).join(', ')
                  : (viewBooking.pkg === 'Custom Package' ? '-' : 'Included in Package')],
                ...(viewBooking.guests ? [['Guests', viewBooking.guests]] : []),
                ...(viewBooking.notes ? [['Notes', viewBooking.notes]] : []),
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="form-label">{k}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, wordBreak: 'break-word' }}>{v}</div>
                </div>
              ))}
              <div>
                <div className="form-label">Status</div>
                <StatusPill status={viewBooking.status} />
              </div>
            </div>

            {canManageBookings && (
              <div style={{ margin: '18px 0', padding: 14, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                <label className="form-label" style={{ fontWeight: 800, color: '#0d2461' }}>Assigned Staff</label>
                <div style={{ display: 'grid', gap: 8, maxHeight: 180, overflowY: 'auto', padding: '8px 10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: 6 }}>
                  {staffMembersLoading ? <span className="text-muted">Loading staff accounts…</span> :
                    staffMembers.length === 0 ? <span className="text-muted">Create a Staff account before assigning work.</span> :
                      staffMembers.map(member => (
                        <label key={member._id} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={selectedStaff.includes(member._id)}
                            onChange={event => setSelectedStaff(current =>
                              event.target.checked
                                ? [...current, member._id]
                                : current.filter(id => id !== member._id)
                            )}
                          />
                          <span>{member.name} <small className="text-muted">({member.email})</small></span>
                        </label>
                      ))
                  }
                  {staffMembersLoadFailed && <span className="text-danger">Staff list failed to load; assignments are disabled to prevent accidental removal.</span>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 10 }}>
                  <small className="text-muted">Staff can view only bookings assigned to their own account.</small>
                  <button type="button" className="btn btn-primary btn-sm" onClick={saveStaffAssignment} disabled={savingAssignment || staffMembersLoading || staffMembersLoadFailed}>
                    {savingAssignment ? 'Saving…' : 'Save assignment'}
                  </button>
                </div>
              </div>
            )}

            {viewBooking.customServices?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#0d2461', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="#c9a227" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z" /><path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" /><path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z" /><path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z" /><path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z" /><path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z" /><path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z" /><path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z" />
                  </svg>
                  Services Included ({viewBooking.customServices.length})
                </div>

                {(() => {
                  const grouped = viewBooking.customServices.reduce((acc, s) => {
                    const cat = s.category || 'Other'
                    if (!acc[cat]) acc[cat] = []
                    acc[cat].push(s)
                    return acc
                  }, {})
                  return Object.entries(grouped).map(([cat, services]) => (
                    <div key={cat} style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: .6, marginBottom: 6, paddingLeft: 2 }}>
                        {cat}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {services.map((s, i) => (
                          <div key={i} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            flexWrap: 'wrap', gap: 8,
                            background: '#f5f0e0', border: '1px solid #c9a22730',
                            borderRadius: 8, padding: '8px 12px',
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a227', flexShrink: 0 }} />
                              <span style={{ fontSize: 13, fontWeight: 700, color: '#0d2461' }}>{s.name}</span>
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 800, color: '#c9a227' }}>{s.price || '-'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                })()}

                {calcCustomTotal(viewBooking.customServices) > 0 && (
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 14px', marginTop: 4,
                    background: '#0d2461', borderRadius: 8,
                  }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#c9a22790' }}>Services Total</span>
                    <span style={{ fontSize: 15, fontWeight: 800, color: '#f0c950' }}>{fmtCustomTotal(viewBooking.customServices)}</span>
                  </div>
                )}
              </div>
            )}

            {parseFloat(viewBooking.totalAmount || 0) > 0 && (
              <div style={{ marginBottom: 16 }}>
                <PaymentPanel
                  form={{
                    totalAmount: viewBooking.totalAmount,
                    paidAmount: viewBooking.paidAmount,
                    balanceAmount: viewBooking.balanceAmount,
                    paymentMethod: viewBooking.paymentMethod,
                    transactionId: viewBooking.transactionId,
                    chequeNumber: viewBooking.chequeNumber,
                    finalPayableAmount: viewBooking.finalPayableAmount,
                    gstBaseAmount: viewBooking.gstBaseAmount,
                    discountApplied: viewBooking.discountApplied,
                    manualGstRate: viewBooking.manualGstRate
                  }}
                  setForm={() => { }}
                  readOnly={true}
                />
              </div>
            )}

            {viewBooking.pakkaInvoiceId && (
              <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="badge bg-success d-flex align-items-center gap-2" style={{ padding: '8px 12px' }}>
                  <Icon name="check" size={12} color="#fff" /> Invoices Generated
                </div>
                <button className="btn btn-sm btn-outline-primary" onClick={() => navigate(`/invoices?search=${viewBooking.referenceGroupId || viewBooking.bookingId}`)}>View Invoices</button>
                {canManageBookings && viewBooking.isInvoiceLocked && (
                  <button className="btn btn-sm d-flex align-items-center gap-1" style={{ background: '#fffbeb', border: '1px solid #fcd34d', color: '#b45309', fontWeight: 700 }} onClick={() => unlockBooking(viewBooking._id)}>
                    <Icon name="unlock" size={12} color="#b45309" /> Unlock Booking
                  </button>
                )}
              </div>
            )}

            {/* Financial Summary Card */}
            <div style={{ marginTop: 24, padding: '16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setShowPaymentModal(true)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: '#16a34a15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="creditCard" size={20} color="#16a34a" />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#0d2461' }}>Payment Structure</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{viewBooking.payments?.length || 0} Installments recorded</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#16a34a' }}>Paid: {fmtINR(viewBooking.paidAmount || 0)}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#dc2626' }}>Balance: {fmtINR(viewBooking.balanceAmount || 0)}</div>
                </div>
                <div style={{ paddingLeft: 12 }}>
                  <Icon name="chevronRight" size={16} color="#94a3b8" />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', borderTop: '1px solid #edf2f7', paddingTop: 16 }}>
              <button className="btn-primary d-inline-flex align-items-center gap-1"
                onClick={() => navigate('/bookings/new', { state: { editBooking: viewBooking } })}>
                <Icon name="pencil" size={14} color="#fff" /> Edit
              </button>

              {/* <button className="btn-ghost d-inline-flex align-items-center gap-1" onClick={() => window.print()}>
                <Icon name="printer" size={14} color="currentColor" /> Print
              </button> */}

              {viewBooking.aadhaarUrl ? (
                <button
                  className="btn btn-sm d-inline-flex align-items-center gap-1"
                  style={{ background: '#eff6ff', border: '1px solid #93c5fd', color: '#1d4ed8', fontWeight: 700, fontSize: 12, padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}
                  onClick={() => setAadhaarPreviewUrl(viewBooking.aadhaarUrl)}
                >
                  <AadhaarIcon color="#1d4ed8" size={14} />
                  View Aadhaar Card
                </button>
              ) : (
                <button
                  className="btn btn-sm d-inline-flex align-items-center gap-1"
                  title="No Aadhaar on file - click to upload"
                  style={{ background: '#f3f4f6', border: '1px solid #e5e7eb', color: '#6b7280', fontWeight: 700, fontSize: 12, padding: '6px 12px', borderRadius: 8, cursor: 'pointer', transition: 'background .15s, border-color .15s, color .15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.borderColor = '#93c5fd'; e.currentTarget.style.color = '#1d4ed8' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = '#6b7280' }}
                  onClick={() => openAadhaarTab(viewBooking.bookingId, viewBooking.client)}
                >
                  <AadhaarIcon color="currentColor" size={14} />
                  View Aadhaar Card
                </button>
              )}

              <button
                className="btn btn-sm d-inline-flex align-items-center gap-1"
                style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#dc2626', fontWeight: 700, marginLeft: 'auto' }}
                onClick={() => { setDeleteTarget(viewBooking); setViewBooking(null) }}
              >
                <Icon name="trash" size={14} color="#dc2626" /> Delete
              </button>
            </div>

          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editBooking} onClose={() => setEditBooking(null)} title={`Edit Booking ${editBooking?.bookingId}`} size="lg">
        {editBooking && (
          <EditBookingModal
            booking={editBooking}
            onSave={saveEdit}
            onClose={() => setEditBooking(null)}
            packagesList={packagesList}
          />
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Booking?" size="sm">
        {deleteTarget && (
          <div>
            <p style={{ fontSize: 14, marginBottom: 20 }}>
              Permanently delete <strong>{deleteTarget.bookingId}</strong> for <strong>{deleteTarget.client}</strong>?{' '}
              <span style={{ color: '#dc2626', fontWeight: 600 }}>This cannot be undone.</span>
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="btn btn-sm d-inline-flex align-items-center gap-1"
                style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#dc2626', fontWeight: 700, padding: '7px 16px' }}
                onClick={() => deleteBooking(deleteTarget._id)}
              >
                <Icon name="trash" size={14} color="#dc2626" /> Yes, Delete It
              </button>
              <button className="btn-ghost" onClick={() => setDeleteTarget(null)}>Keep Booking</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Aadhaar Preview Modal */}
      <Modal open={!!aadhaarPreviewUrl} onClose={() => setAadhaarPreviewUrl(null)} title="Aadhaar Card Preview" size="lg">
        {aadhaarPreviewUrl && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ height: '70vh', minHeight: 450, background: '#f1f5f9', borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
              <iframe
                src={/\.(jpg|jpeg|png)$/i.test(aadhaarPreviewUrl)
                  ? aadhaarPreviewUrl
                  : `https://docs.google.com/viewer?url=${encodeURIComponent(aadhaarPreviewUrl)}&embedded=true`
                }

                title="Aadhaar Preview"
                width="100%"
                height="100%"
                style={{ border: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <a
                href={aadhaarPreviewUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm d-inline-flex align-items-center gap-1"
                style={{ background: '#0d2461', color: '#fff', fontWeight: 700, padding: '8px 16px', borderRadius: 8 }}
              >
                <Icon name="download" size={14} color="#fff" /> Download Original
              </a>
            </div>
          </div>
        )}
      </Modal>

      <ReportModal
        open={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onExport={handleExport}
      />

      {/* Payment Modal */}
      <Modal open={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Payment Structure & Installments" size="lg">
        {viewBooking && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#0d2461', fontFamily: "'Playfair Display',serif" }}>Installment Records</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Detailed history for {viewBooking.client}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#16a34a' }}>Collected: {fmtINR(viewBooking.paidAmount || 0)}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#dc2626' }}>Remaining: {fmtINR(viewBooking.balanceAmount || 0)}</div>
              </div>
            </div>

            <div className="table-responsive" style={{ background: '#f8fafc', borderRadius: 12, padding: 12, border: '1px solid #e2e8f0', marginBottom: 20 }}>
              <table className="table table-sm align-middle mb-0" style={{ fontSize: 13 }}>
                <thead>
                  <tr>
                    <th style={{ fontSize: 10, textTransform: 'uppercase', color: '#64748b' }}>Date</th>
                    <th style={{ fontSize: 10, textTransform: 'uppercase', color: '#64748b' }}>Method</th>
                    <th style={{ fontSize: 10, textTransform: 'uppercase', color: '#64748b' }}>Notes</th>
                    <th style={{ fontSize: 10, textTransform: 'uppercase', color: '#64748b', textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(viewBooking.payments || []).length > 0 ? (
                    viewBooking.payments.map((p, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ color: '#64748b', fontWeight: 500, padding: '12px 8px' }}>{new Date(p.date).toLocaleDateString()}</td>
                        <td style={{ padding: '12px 8px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span className="badge" style={{ background: '#e0f2fe', color: '#0369a1', fontSize: 10, alignSelf: 'flex-start', padding: '4px 8px' }}>{p.method}</span>
                            {p.transactionId && <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, paddingLeft: 4 }}>Ref: {p.transactionId}</div>}
                          </div>
                        </td>
                        <td style={{ fontSize: 11, color: '#64748b', fontStyle: 'italic', padding: '12px 8px' }}>{p.notes || '-'}</td>
                        <td style={{ textAlign: 'right', fontWeight: 800, color: '#0f172a', padding: '12px 8px' }}>{fmtINR(p.amount)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={4} className="text-center py-4 text-muted">No installments recorded yet</td></tr>
                  )}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#fff', borderTop: '2.5px solid #0d2461' }}>
                    <td colSpan={3} style={{ fontWeight: 900, color: '#0d2461', fontSize: 14, padding: '12px 8px' }}>Total Collected History</td>
                    <td style={{ textAlign: 'right', fontWeight: 900, fontSize: 18, color: '#16a34a', padding: '12px 8px' }}>{fmtINR(viewBooking.paidAmount || 0)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {parseFloat(viewBooking.balanceAmount || 0) > 0 ? (
              <div style={{ background: '#fff', border: '1.5px solid #f1f5f9', borderRadius: 16, padding: 20, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#0d2461', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="plus" size={16} color="#fff" />
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0d2461' }}>Record New Payment</div>
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>Amount Received *</label>
                    <div className="input-group">
                      <span className="input-group-text" style={{ background: '#f8fafc', borderRight: 'none', color: '#64748b', fontWeight: 600 }}>₹</span>
                      <input 
                        type="number" 
                        className="form-control" 
                        style={{ borderLeft: 'none', fontWeight: 700, fontSize: 15 }}
                        value={payForm.amount} 
                        onChange={e => setPayForm({...payForm, amount: e.target.value})} 
                        placeholder="0.00" 
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>Payment Mode</label>
                    <select className="form-select" style={{ fontWeight: 600 }} value={payForm.method} onChange={e => setPayForm({...payForm, method: e.target.value})}>
                      <option value="Cash">💵 Cash Payment</option>
                      <option value="UPI">📱 UPI / QR Code</option>
                      <option value="Card">💳 Credit / Debit Card</option>
                      <option value="Transfer">🏦 Bank Transfer (NEFT/IMPS)</option>
                      <option value="Cheque">✍️ Cheque Payment</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>Payment Date</label>
                    <input type="date" className="form-control" style={{ fontWeight: 600 }} value={payForm.date} onChange={e => setPayForm({...payForm, date: e.target.value})} />
                  </div>

                  {/* Dynamic Fields based on Payment Mode */}
                  {payForm.method !== 'Cash' && (
                    <div className="col-12 col-md-8">
                      <label className="form-label" style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
                        {payForm.method === 'Cheque' ? 'Cheque Number & Bank Details' : 'Transaction / Reference ID'}
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={payForm.transactionId} 
                        onChange={e => setPayForm({...payForm, transactionId: e.target.value})} 
                        placeholder={payForm.method === 'Cheque' ? "e.g. Chq #123456 - SBI Bank" : "Enter UTR or Ref number"} 
                      />
                    </div>
                  )}

                  <div className={payForm.method === 'Cash' ? 'col-12 col-md-8' : 'col-12 col-md-4'}>
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>Internal Notes (Optional)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={payForm.notes} 
                      onChange={e => setPayForm({...payForm, notes: e.target.value})} 
                      placeholder="Add any internal remarks..." 
                    />
                  </div>

                  <div className="col-12 mt-4">
                    <button 
                      className="btn-primary w-100" 
                      onClick={handleAddInstallment} 
                      disabled={addingPay} 
                      style={{ height: 48, borderRadius: 12, fontSize: 15, fontWeight: 800, letterSpacing: '0.5px', boxShadow: '0 10px 15px -3px rgba(13, 36, 97, 0.2)' }}
                    >
                      {addingPay ? (
                        <span className="d-flex align-items-center justify-content-center gap-2">
                          <span className="spinner-border spinner-border-sm" role="status"></span> Processing...
                        </span>
                      ) : (
                        <span className="d-flex align-items-center justify-content-center gap-2">
                          <Icon name="check" size={18} color="#fff" /> Confirm & Add Installment
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ background: '#f0fdf4', border: '2px solid #bbf7d0', borderRadius: 20, padding: 32, textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Icon name="check" size={32} color="#fff" />
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#16a34a', fontFamily: "'Playfair Display', serif" }}>Full Payment Received!</div>
                <div style={{ fontSize: 14, color: '#15803d', marginTop: 8, maxWidth: 300, margin: '8px auto 0' }}>This booking has been completely cleared. No further installments are required.</div>
              </div>
            )}
            
            <div className="mt-4 text-end">
              <button className="btn-ghost" onClick={() => setShowPaymentModal(false)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}