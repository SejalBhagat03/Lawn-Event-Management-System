import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useSync } from '../../context/SyncContext'

//    SVG Icon Library
const Icon = ({ name, size = 16, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    wedding: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
    birthday: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
    corporate: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>,
    anniversary: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>,
    graduation: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>,
    reunion: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
    custom: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    silver: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>,
    gold: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="3" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>,
    platinum: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
    arrowRight: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
    arrowLeft: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
    check: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
    checkStep: <svg viewBox="0 0 24 24" style={{ fill: 'none', stroke: '#fff', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' }} width={size} height={size}><polyline points="20 6 9 17 4 12" /></svg>,
    alertCircle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
    externalLink: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>,
    wallet: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
    upload: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>,
    idCard: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="8" cy="12" r="2" /><path d="M13 11h5M13 15h3" /></svg>,
    sparkle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>,
    tag: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>,
    list: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
    clock: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
    fileCheck: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><polyline points="9 15 11 17 15 13" /></svg>,
    sliders: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>,
    edit: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
    cloudUp: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>,
    phone: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.08 6.08l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
    restore: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-4.95" /></svg>,
    trash: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>,
    printer: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>,
  }
  return icons[name] || null
}

//    Constants
const EVENT_TYPES = [
  { label: 'Wedding', icon: 'wedding' },
  { label: 'Birthday', icon: 'birthday' },
  { label: 'Corporate', icon: 'corporate' },
  { label: 'Anniversary', icon: 'anniversary' },
  { label: 'Graduation', icon: 'graduation' },
  { label: 'Reunion', icon: 'reunion' },
]

const TIER_ICON_MAP = { silver: 'silver', gold: 'gold', platinum: 'platinum' }
const TIER_COLOR_MAP = { silver: '#6b7280', gold: '#c9a227', platinum: '#0d2461' }
const CREWS = ['Team Alpha', 'Team Beta', 'Team Gamma']

// ── Persistent Storage (localStorage) ────────────────────────────────────────
const LS_KEY = 'nb_wizard_draft'

const saveDraft = (state) => {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ ...state, _savedAt: Date.now() })) } catch { }
}

const loadDraft = () => {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed._savedAt && Date.now() - parsed._savedAt > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(LS_KEY)
      return null
    }
    return parsed
  } catch { return null }
}

const clearDraft = () => { try { localStorage.removeItem(LS_KEY) } catch { } }

const SESSION_KEY = 'nb_wizard_state'
const clearSession = () => { try { sessionStorage.removeItem(SESSION_KEY) } catch { } }

//    Helpers
const fmtDate = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[+m - 1]} ${+d}, ${y}`
}

const unformatDate = (fmtStr) => {
  if (!fmtStr) return ''
  const d = new Date(fmtStr)
  if (isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

const fmtTime = (t) => {
  if (!t) return ''
  const [hStr, mStr] = t.split(':')
  const h = parseInt(hStr, 10)
  const m = mStr || '00'
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return `${h12}:${m} ${ampm}`
}

const to24h = (t) => {
  if (!t || !t.includes(' ')) return t
  const [time, period] = t.split(' ')
  let [h, m] = time.split(':')
  h = parseInt(h, 10)
  if (period === 'PM' && h < 12) h += 12
  if (period === 'AM' && h === 12) h = 0
  return `${String(h).padStart(2, '0')}:${m.padStart(2, '0')}`
}

const parsePrice = (priceStr) => {
  if (!priceStr) return 0
  const num = parseInt(String(priceStr).replace(/[^0-9]/g, ''), 10)
  return isNaN(num) ? 0 : num
}

const calcCustomTotal = (services = []) =>
  services.reduce((sum, s) => sum + parsePrice(s.price), 0)

const formatInput = (val) => {
  if (val === undefined || val === null || val === '') return ''
  const num = val.toString().replace(/[^0-9.]/g, '')
  if (!num) return ''
  return Number(num).toLocaleString('en-IN')
}

const parseInput = (val) => {
  return String(val).replace(/,/g, '')
}

const sanitizePrice = (p) => {
  if (!p) return ''
  const sym = String.fromCharCode(8377)
  const numeric = String(p).replace(/[^0-9,]/g, '')
  return numeric ? `${sym}${numeric}` : p
}

const fmtINR = (val) => {
  const n = parseFloat(val || 0)
  const sym = String.fromCharCode(8377)
  return isNaN(n) ? `${sym}0` : `${sym}${n.toLocaleString('en-IN')}`
}

const calcBalance = (total, paid) => {
  const t = parseFloat(total || 0)
  const p = parseFloat(paid || 0)
  return Math.max(0, t - p)
}

const paymentStatus = (total, paid) => {
  const t = parseFloat(total || 0)
  const p = parseFloat(paid || 0)
  if (t === 0) return null
  if (p >= t) return { label: 'Fully Paid', color: '#16a34a', bg: '#f0fdf4' }
  if (p === 0) return { label: 'Unpaid', color: '#dc2626', bg: '#fef2f2' }
  return { label: 'Partially Paid', color: '#b45309', bg: '#fff7ed' }
}

// ── FIXED calculateBilling — applies GST on discounted Pakka base ──
const calculateBilling = (effectiveTotal, gstBase, ratePercent, discount, paidAmount) => {
  const baseTotal = parseFloat(effectiveTotal) || 0
  const G = (gstBase === undefined || gstBase === null || gstBase === "") ? baseTotal : (parseFloat(gstBase) || 0)
  const rate = (parseFloat(ratePercent) || 18) / 100
  const disc = parseFloat(discount) || 0
  const paid = parseFloat(paidAmount) || 0

  // Rule: GST applies only to the discounted Pakka base
  const discountedG = Math.max(0, G - disc)
  const gstAmt = discountedG * rate
  
  // Rule: Kaccha part = Total - Original G
  const kacchaPart = Math.max(0, baseTotal - G)

  // grandTotal = Discounted Pakka + GST + Kaccha
  // Which simplifies to: (baseTotal - disc) + gstAmt
  const grandTotal = Math.round(Math.max(0, baseTotal - disc) + gstAmt)
  const balance = Math.round(Math.max(0, grandTotal - paid))

  return {
    gstAmt: Number(gstAmt.toFixed(2)),
    baseAfterDiscount: Number(discountedG.toFixed(2)), // Now represents discounted Pakka base
    kacchaPart: Number(kacchaPart.toFixed(2)),
    grandTotal,
    balance,
  }
}

const parseTimeNum = (timeStr, isEnd = false) => {
  if (!timeStr || timeStr === 'Full Day (24 hrs)') return isEnd ? 23.99 : 0
  try {
    const parts = timeStr.split(' ')
    if (parts.length < 2) return isEnd ? 23.99 : 0
    const [time, period] = parts
    let [h, min] = time.split(':').map(Number)
    if (period === 'PM' && h !== 12) h += 12
    if (period === 'AM' && h === 12) h = 0
    return h + (min || 0) / 60
  } catch { return isEnd ? 23.99 : 0 }
}

// ── Micro Components ──────────────────────────────────────────────────────────
const FieldError = ({ msg }) => msg
  ? <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 5, color: '#dc2626', fontSize: 11.5, fontWeight: 600 }}>
    <Icon name="alertCircle" size={12} color="#dc2626" /> {msg}
  </div>
  : null

// ── Draft Restore Banner ──────────────────────────────────────────────────────
function DraftRestoreBanner({ draft, onRestore, onDiscard }) {
  if (!draft) return null
  const savedAt = draft._savedAt ? new Date(draft._savedAt) : null
  const timeStr = savedAt
    ? savedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) + ', ' +
    savedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : 'recently'
  const clientName = draft.wizForm?.clientName || ''
  return (
    <div style={{
      background: 'linear-gradient(135deg, #fffbf0, #fff8e1)',
      border: '1.5px solid #c9a22760',
      borderRadius: 14,
      padding: '14px 18px',
      marginBottom: 20,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      flexWrap: 'wrap',
      boxShadow: '0 4px 16px rgba(201,162,39,0.12)',
      animation: 'nb-modal-card-in 0.3s ease',
    }}>
      <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a22730,#f0c95020)', border: '1.5px solid #c9a22750', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon name="restore" size={17} color="#c9a227" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 13, color: '#0d2461', fontFamily: "'Nunito',sans-serif" }}>
          Unsaved draft found{clientName ? ` for ${clientName}` : ''}
        </div>
        <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 2 }}>
          Last saved {timeStr} · Step {draft.step || 1} of 4
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button
          onClick={onDiscard}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 13px', borderRadius: 9, border: '1.5px solid #e5e7eb', background: '#fff', color: '#6b7280', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#dc2626'; e.currentTarget.style.color = '#dc2626' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = '#6b7280' }}>
          <Icon name="trash" size={12} color="currentColor" /> Discard
        </button>
        <button
          onClick={onRestore}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 15px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg,#c9a227,#f0c950)', color: '#0a1628', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", boxShadow: '0 3px 10px rgba(201,162,39,0.3)', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 5px 16px rgba(201,162,39,0.42)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 3px 10px rgba(201,162,39,0.3)' }}>
          <Icon name="restore" size={12} color="#0a1628" /> Restore Draft
        </button>
      </div>
    </div>
  )
}

// ── Validation ────────────────────────────────────────────────────────────────
const validateStep1 = (f) => {
  const e = {}
  if (!f.clientName?.trim()) e.clientName = 'Client name is required'

  if (!f.phone?.trim()) {
    e.phone = 'Phone number is required'
  } else {
    const phoneRegex = /^[6-9]\d{9}$/
    if (!phoneRegex.test(f.phone.trim())) {
      e.phone = 'Enter a valid 10-digit mobile number (starts with 6, 7, 8, or 9)'
    }
  }

  if (f.altPhone?.trim()) {
    const altPhoneRegex = /^[6-9]\d{9}$/
    if (!altPhoneRegex.test(f.altPhone.trim())) {
      e.altPhone = 'Enter a valid 10-digit mobile number'
    }
    if (f.altPhone.trim() === f.phone?.trim()) {
      e.altPhone = 'Alternate number must be different from primary number'
    }
  }

  const isMulti = f.dateMode === 'multiple'
  if (isMulti) {
    if (!f.eventDateFrom) e.eventDateFrom = 'Start date is required'
    if (!f.eventDateTo) e.eventDateTo = 'End date is required'
    else if (f.eventDateFrom && f.eventDateTo && f.eventDateTo < f.eventDateFrom)
      e.eventDateTo = 'End date must be after start date'
  } else {
    if (!f.eventDate) e.eventDate = 'Event date is required'
  }

  if (!f.guests || String(f.guests).trim() === '' || Number(f.guests) < 1) e.guests = 'Please enter number of guests'
  if (!f.aadhaarFileName) e.aadhaarFile = 'Aadhaar upload is required'

  return e
}

const validateStep2 = ({ evType, selPkg }) => {
  const e = {}
  if (!evType) e.evType = 'Please select an event type'
  if (!selPkg) e.selPkg = 'Please select a package'
  return e
}

// ── Amount Breakdown Component ────────────────────────────────────────────────
function AmountBreakdown({ isCustom, customServices, pkg, showBoth }) {
  if (isCustom) {
    if (!customServices || customServices.length === 0) return null
    const total = calcCustomTotal(customServices)
    return (
      <div style={{ background: '#fff', border: '1.5px solid #c9a22730', borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontWeight: 800, fontSize: 12, color: '#374151' }}>
          <Icon name="list" size={13} color="#c9a227" /> Services Breakdown
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {customServices.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 10px', background: '#fafafa', borderRadius: 8, border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a227', flexShrink: 0, display: 'inline-block' }} />
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0d2461', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
                {s.qty && s.qty > 1 && <span style={{ fontSize: 10, fontWeight: 700, color: '#6b7280', background: '#f3f4f6', borderRadius: 6, padding: '1px 6px', flexShrink: 0 }}>×{s.qty}</span>}
              </div>
              <span style={{ fontSize: 13, fontWeight: 800, color: '#374151', whiteSpace: 'nowrap', flexShrink: 0 }}>
                {fmtINR(parsePrice(s.price) * (s.qty || 1))}
              </span>
            </div>
          ))}
        </div>
        {total > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTop: '1.5px dashed #c9a22750' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>Subtotal ({customServices.length} service{customServices.length !== 1 ? 's' : ''})</span>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: '#c9a227' }}>{fmtINR(total)}</span>
          </div>
        )}
      </div>
    )
  }

  if (!pkg) return null
  const pkgPrice = parsePrice(pkg.price)
  const svcsTotal = showBoth && customServices && customServices.length > 0 ? calcCustomTotal(customServices) : 0
  const grandTotal = pkgPrice + svcsTotal
  if (pkgPrice === 0) return null

  return (
    <div style={{ background: '#fff', border: '1.5px solid #0d246120', borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontWeight: 800, fontSize: 12, color: '#374151' }}>
        <Icon name="tag" size={13} color="#0d2461" />
        {showBoth && svcsTotal > 0 ? 'Package + Services Breakdown' : 'Package Breakdown'}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#f5f8ff', borderRadius: 9, border: '1px solid #0d246115', marginBottom: svcsTotal > 0 ? 8 : 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: `${pkg.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon name={pkg.icon} size={14} color={pkg.accent} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#0d2461' }}>{pkg.name}</div>
            {pkg.desc && <div style={{ fontSize: 10.5, color: '#6b7280', marginTop: 1 }}>{pkg.desc}</div>}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: '#c9a227' }}>{fmtINR(pkgPrice)}</div>
          <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 600 }}>Package Price</div>
        </div>
      </div>
      {showBoth && customServices && customServices.length > 0 && (
        <>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 5, paddingLeft: 2 }}>+ Additional Services</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 4 }}>
            {customServices.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 10px', background: '#fffbf0', borderRadius: 8, border: '1px solid #c9a22720' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#c9a227', flexShrink: 0, display: 'inline-block' }} />
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
                  {s.qty && s.qty > 1 && <span style={{ fontSize: 10, fontWeight: 700, color: '#6b7280', background: '#f3f4f6', borderRadius: 6, padding: '1px 6px', flexShrink: 0 }}>×{s.qty}</span>}
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color: '#374151', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {fmtINR(parsePrice(s.price) * (s.qty || 1))}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTop: '1.5px dashed #0d246120' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>
          {showBoth && svcsTotal > 0 ? 'Grand Total (Package + Services)' : 'Total Amount'}
        </span>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: '#0d2461' }}>{fmtINR(grandTotal)}</span>
      </div>
    </div>
  )
}

// ── Custom Date Input (DD / MM / YYYY) ────────────────────────────────────────
function DateInput({ value, onChange, minDate, hasError }) {
  const parse = (iso) => {
    if (!iso) return { dd: '', mm: '', yyyy: '' }
    const [y, m, d] = (iso || '').split('-')
    return { dd: d || '', mm: m || '', yyyy: y || '' }
  }

  const [parts, setParts] = useState(() => parse(value))
  const [focused, setFocused] = useState(false)
  const internalValueRef = useRef(value || '')

  useEffect(() => {
    if (value !== internalValueRef.current) {
      internalValueRef.current = value || ''
      setParts(parse(value))
    }
  }, [value])

  const ddRef = useRef(null)
  const mmRef = useRef(null)
  const yyyyRef = useRef(null)
  const nativeRef = useRef(null)
  const wrapRef = useRef(null)

  const emit = (next) => {
    const { dd, mm, yyyy } = next
    if (dd && mm && yyyy && yyyy.length === 4) {
      const iso = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`
      internalValueRef.current = iso
      onChange(iso)
    } else {
      internalValueRef.current = ''
      onChange('')
    }
  }

  const handleDD = (e) => {
    let v = e.target.value.replace(/[^0-9]/g, '').slice(0, 2)
    if (v.length === 2 && parseInt(v, 10) > 31) v = '31'
    const next = { ...parts, dd: v }
    setParts(next); emit(next)
    if (v.length === 2) mmRef.current?.focus()
  }

  const handleMM = (e) => {
    let v = e.target.value.replace(/[^0-9]/g, '').slice(0, 2)
    if (v.length === 2 && parseInt(v, 10) > 12) v = '12'
    const next = { ...parts, mm: v }
    setParts(next); emit(next)
    if (v.length === 2) yyyyRef.current?.focus()
  }

  const handleMMKey = (e) => {
    if (e.key === 'Backspace' && parts.mm === '') { e.preventDefault(); ddRef.current?.focus() }
  }

  const handleYYYY = (e) => {
    const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 4)
    const next = { ...parts, yyyy: v }
    setParts(next); emit(next)
  }

  const handleYYYYKey = (e) => {
    if (e.key === 'Backspace' && parts.yyyy === '') { e.preventDefault(); mmRef.current?.focus() }
  }

  const openPicker = () => {
    if (nativeRef.current) {
      nativeRef.current.showPicker ? nativeRef.current.showPicker() : nativeRef.current.click()
    }
  }

  const handleNativeChange = (e) => {
    const iso = e.target.value
    if (iso) {
      internalValueRef.current = iso
      setParts(parse(iso))
      onChange(iso)
    }
  }

  const base = {
    border: 'none', outline: 'none', background: 'transparent',
    fontFamily: "'Nunito', sans-serif", fontSize: 14, fontWeight: 700,
    color: '#0d2461', textAlign: 'center', padding: 0, margin: 0,
    WebkitAppearance: 'none', MozAppearance: 'textfield', appearance: 'none',
  }

  const sep = <span style={{ color: '#9ca3af', fontWeight: 700, fontSize: 15, userSelect: 'none', flexShrink: 0, lineHeight: 1 }}>/</span>

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 3,
          height: 46, borderRadius: 10, padding: '0 12px 0 14px',
          border: `1.5px solid ${hasError ? 'rgba(220,38,38,0.6)' : focused ? '#c9a227' : 'rgba(13,36,97,0.15)'}`,
          background: focused ? '#fffdf8' : '#fafafa',
          boxShadow: focused ? '0 0 0 3px rgba(201,162,39,0.14)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
          cursor: 'text',
        }}
        onClick={() => { if (!parts.dd) ddRef.current?.focus() }}
      >
        <input ref={ddRef} inputMode="numeric" placeholder="DD" value={parts.dd}
          onChange={handleDD}
          onFocus={() => setFocused(true)}
          onBlur={e => { if (!wrapRef.current?.contains(e.relatedTarget)) setFocused(false) }}
          style={{ ...base, width: 26 }} maxLength={2} />
        {sep}
        <input ref={mmRef} inputMode="numeric" placeholder="MM" value={parts.mm}
          onChange={handleMM} onKeyDown={handleMMKey}
          onFocus={() => setFocused(true)}
          onBlur={e => { if (!wrapRef.current?.contains(e.relatedTarget)) setFocused(false) }}
          style={{ ...base, width: 26 }} maxLength={2} />
        {sep}
        <input ref={yyyyRef} inputMode="numeric" placeholder="YYYY" value={parts.yyyy}
          onChange={handleYYYY} onKeyDown={handleYYYYKey}
          onFocus={() => setFocused(true)}
          onBlur={e => { if (!wrapRef.current?.contains(e.relatedTarget)) setFocused(false) }}
          style={{ ...base, width: 42 }} maxLength={4} />
        <span style={{ flex: 1 }} />
        <button type="button" onClick={openPicker}
          onFocus={() => setFocused(true)}
          onBlur={e => { if (!wrapRef.current?.contains(e.relatedTarget)) setFocused(false) }}
          style={{ background: 'none', border: 'none', padding: '4px 2px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: focused ? '#c9a227' : '#9ca3af', transition: 'color 0.18s', flexShrink: 0 }}
          title="Pick date">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </button>
      </div>
      <input ref={nativeRef} type="date" min={minDate} max="9999-12-31" value={value || ''}
        onChange={handleNativeChange} tabIndex={-1}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, pointerEvents: 'none' }} />
    </div>
  )
}

// ── Step Indicator (CLICKABLE) ────────────────────────────────────────────────
function StepIndicator({ step, maxReached, onStepClick, isEditMode }) {
  return (
    <>
      <style>{`
        .nb-step-wrap { display:flex;align-items:center;justify-content:center;width:100%;margin-bottom:18px;overflow:hidden; }
        .nb-step-item { display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;min-width:0;position:relative; }
        .nb-step-top  { display:flex;align-items:center;width:100%; }
        .nb-step-dot  { width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;flex-shrink:0;border:2px solid #e5e7eb;background:#fff;color:#9ca3af;transition:all 0.25s ease;font-family:'Nunito',sans-serif;position:relative;z-index:1; }
        .nb-step-dot.active { border-color:#c9a227;background:linear-gradient(135deg,#c9a227,#f0c950);color:#0a1628;box-shadow:0 0 0 4px rgba(201,162,39,0.18); }
        .nb-step-dot.done   { border-color:#0d2461;background:#0d2461;color:#fff; }
        .nb-step-dot.clickable { cursor:pointer; }
        .nb-step-dot.done.clickable:hover { background:#1a3a7a;border-color:#1a3a7a;transform:scale(1.08);box-shadow:0 0 0 4px rgba(13,36,97,0.18); }
        .nb-step-line { flex:1;height:2px;background:#e5e7eb;margin:0 4px;border-radius:2px;transition:background 0.25s ease; }
        .nb-step-line.done  { background:linear-gradient(90deg,#0d2461,#c9a227); }
        .nb-step-label { font-size:10px;font-weight:700;color:#9ca3af;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;font-family:'Nunito',sans-serif;letter-spacing:0.2px;transition:color 0.2s;width:100%;display:block; }
        .nb-step-label.active { color:#c9a227; }
        .nb-step-label.done   { color:#0d2461; }
        .nb-step-label.clickable { cursor:pointer; }
        .nb-step-label.clickable:hover { text-decoration:underline; }
        .nb-card { padding:18px 20px; }
        .nb-chip-wrap { display:flex;flex-wrap:wrap;gap:6px; }
        .nb-chip { display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:20px;border:1.5px solid var(--border,#e5e7eb);background:#fff;cursor:pointer;font-size:11.5px;font-weight:700;color:#374151;font-family:'Nunito',sans-serif;transition:all 0.15s;white-space:nowrap; }
        .nb-chip:hover  { border-color:#c9a22780;background:#fffbf0; }
        .nb-chip.active { background:linear-gradient(135deg,#0d2461,#1a3a7a);color:#fff;border-color:#0d2461; }
        .nb-pkg-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:12px; }
        .nb-payment-row { display:grid;grid-template-columns:repeat(3,1fr);gap:12px; }
        .nb-review-grid { display:grid;grid-template-columns:repeat(2,1fr);gap:14px; }
        .nb-psum-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px; }
        .nb-pay-method-wrap { display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap; }
        .nb-pay-method-btn { flex:1;min-width:80px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border-radius:10px;border:1.5px solid #e5e7eb;background:#fff;cursor:pointer;transition:all 0.2s; }
        .nb-pay-method-btn.active { border-color:#0d2461;background:#f0f4ff;box-shadow:0 0 0 3px rgba(13,36,97,0.1); }
        .nb-pay-method-btn:hover:not(.active) { border-color:#c9a227;background:#fffbf0; }
        .nb-pay-method-label { fontSize:12px;fontWeight:800;color:#374151; }
        .nb-pay-method-btn.active .nb-pay-method-label { color:#0d2461; }
        .nb-btn-row { display:flex;gap:10px;flex-wrap:wrap;margin-top:16px; }
        .nb-btn-row button { flex-shrink:0; }
        .nb-ctx-banner { display:flex;align-items:center;gap:8px;border-radius:10px;padding:8px 12px;margin-bottom:12px;flex-wrap:wrap; }
        .nb-ctx-banner-amount { margin-left:auto;font-family:'Playfair Display',serif;font-size:18px;color:#c9a227;font-weight:700; }
        .nb-input-prefix { position:absolute;left:12px;top:50%;transform:translateY(-50%);font-weight:700;font-size:13px;z-index:1; }
        .nb-prefixed-input { padding-left:26px !important; }
        .nb-progress-wrap { margin-top:18px; }
        .nb-progress-header { display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;color:var(--muted);margin-bottom:6px;flex-wrap:wrap;gap:4px; }
        .nb-progress-bar-track { height:9px;background:#e5e7eb;border-radius:99px;overflow:hidden; }
        .nb-progress-due { font-size:10.5px;font-weight:600;margin-top:4px;text-align:right;color:#dc2626; }
        .nb-date-toggle { display:flex;background:#f3f4f6;border-radius:10px;padding:3px;gap:2px;margin-bottom:10px;width:fit-content; }
        .nb-date-toggle-btn { padding:6px 16px;border-radius:8px;border:none;background:transparent;font-size:12.5px;font-weight:700;color:#6b7280;cursor:pointer;transition:all 0.18s;font-family:'Nunito',sans-serif;display:flex;align-items:center;gap:5px; }
        .nb-date-toggle-btn.active { background:#fff;color:#0d2461;box-shadow:0 1px 4px rgba(0,0,0,0.10); }
        .nb-date-range-row { display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start; }
        .nb-date-range-sep { display:flex;align-items:center;justify-content:center;padding-top:32px;color:#6b7280;font-size:13px;font-weight:700; }
        @keyframes nb-modal-backdrop-in { from{opacity:0} to{opacity:1} }
        @keyframes nb-modal-card-in { from{opacity:0;transform:scale(0.88) translateY(16px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .nb-modal-backdrop { position:fixed;inset:0;z-index:1000;background:rgba(13,36,97,0.38);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;animation:nb-modal-backdrop-in 0.18s ease; }
        .nb-modal-card { background:#fff;border-radius:22px;padding:36px 30px 28px;max-width:430px;width:100%;box-shadow:0 32px 80px rgba(13,36,97,0.22),0 4px 16px rgba(0,0,0,0.08);animation:nb-modal-card-in 0.26s cubic-bezier(0.34,1.4,0.64,1); }
        .nb-modal-icon-wrap { width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#fff8e1,#fef3cd);border:2px solid #c9a22730;display:flex;align-items:center;justify-content:center;margin:0 auto 18px;box-shadow:0 4px 16px rgba(201,162,39,0.18); }
        .nb-modal-title { font-family:'Playfair Display',serif;font-size:21px;font-weight:700;color:#0d2461;text-align:center;margin-bottom:10px; }
        .nb-modal-desc  { font-size:13px;color:#6b7280;text-align:center;line-height:1.65;margin-bottom:10px; }
        .nb-modal-pkg-badge { display:flex;width:fit-content;align-items:center;gap:6px;background:linear-gradient(135deg,#f0f4ff,#e8eeff);border:1.5px solid #0d246130;color:#0d2461;font-weight:800;font-size:12.5px;padding:5px 14px;border-radius:20px;margin:0 auto 20px;font-family:'Nunito',sans-serif; }
        .nb-modal-hint  { font-size:11.5px;color:#9ca3af;text-align:center;margin-bottom:22px;line-height:1.55;padding:10px 12px;background:#f9fafb;border-radius:10px;border:1px solid #f3f4f6; }
        .nb-modal-btn-row { display:flex;gap:10px; }
        .nb-modal-btn-no  { flex:1;padding:12px 0;border-radius:12px;border:2px solid #e5e7eb;background:#fff;font-weight:800;font-size:13.5px;color:#374151;cursor:pointer;font-family:'Nunito',sans-serif;transition:all 0.15s; }
        .nb-modal-btn-no:hover { border-color:#0d2461;color:#0d2461;background:#f0f4ff; }
        .nb-modal-btn-yes { flex:1;padding:12px 0;border-radius:12px;border:none;background:linear-gradient(135deg,#c9a227,#f0c950);font-weight:800;font-size:13.5px;color:#0a1628;cursor:pointer;font-family:'Nunito',sans-serif;box-shadow:0 4px 14px rgba(201,162,39,0.35);transition:all 0.15s;display:flex;align-items:center;justify-content:center;gap:6px; }
        .nb-modal-btn-yes:hover { transform:translateY(-1px);box-shadow:0 6px 20px rgba(201,162,39,0.48); }
        .nb-modal-close { position:absolute;top:14px;right:16px;width:32px;height:32px;border-radius:50%;border:1.5px solid #e5e7eb;background:#f9fafb;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px;color:#6b7280;transition:all 0.15s;line-height:1;padding:0;font-family:'Nunito',sans-serif; }
        .nb-time-wrap { position:relative; }
        .nb-time-icon { position:absolute;right:13px;top:50%;transform:translateY(-50%);pointer-events:none;opacity:0.38;transition:opacity 0.2s; }
        .nb-time-input { width:100%;height:46px;border-radius:10px;border:1.5px solid rgba(13,36,97,0.15);background:#fafafa;color:#0d2461;font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;padding:0 42px 0 14px;outline:none;transition:border-color 0.2s,box-shadow 0.2s,background 0.2s;-webkit-appearance:none;appearance:none;cursor:pointer;box-sizing:border-box; }
        .nb-time-input:hover  { border-color:rgba(13,36,97,0.3);background:#fff; }
        .nb-time-input:focus  { border-color:#c9a227;box-shadow:0 0 0 3px rgba(201,162,39,0.14);background:#fffdf8; }
        .nb-time-input:focus ~ .nb-time-icon { opacity:0.65; }
        .nb-time-input::-webkit-calendar-picker-indicator { opacity:0;position:absolute;right:0;top:0;width:100%;height:100%;cursor:pointer; }
        .nb-upload-zone { position:relative;border:2px dashed rgba(201,162,39,0.3);border-radius:12px;background:rgba(201,162,39,0.02);padding:16px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;transition:background 0.22s,border-color 0.22s,box-shadow 0.22s;min-height:100px;overflow:hidden; }
        .nb-upload-zone::before { content:'';position:absolute;inset:0;border-radius:14px;background:radial-gradient(ellipse at 50% 0%,rgba(201,162,39,0.1) 0%,transparent 65%);pointer-events:none; }
        .nb-upload-zone:hover { background:rgba(201,162,39,0.07);border-color:rgba(201,162,39,0.72);box-shadow:0 0 0 4px rgba(201,162,39,0.1); }
        .nb-upload-zone input[type=file] { position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;z-index:2; }
        .nb-upload-zone.has-file { border-style:solid;border-color:rgba(22,163,74,0.5);background:rgba(22,163,74,0.04);box-shadow:0 0 0 3px rgba(22,163,74,0.1); }
        .nb-upload-zone.has-file::before { background:radial-gradient(ellipse at 50% 0%,rgba(22,163,74,0.08) 0%,transparent 65%); }
        .nb-upload-zone.has-error { border-color:rgba(220,38,38,0.5);background:rgba(220,38,38,0.03); }
        .nb-upload-zone.has-error::before { background:radial-gradient(ellipse at 50% 0%,rgba(220,38,38,0.07) 0%,transparent 65%); }
        .nb-upload-zone.uploading { border-color:rgba(201,162,39,0.6);background:rgba(201,162,39,0.05);animation:nb-upload-pulse 1.2s ease-in-out infinite; }
        @keyframes nb-upload-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(201,162,39,0.15)} 50%{box-shadow:0 0 0 6px rgba(201,162,39,0.08)} }
        .nb-upload-icon-ring { width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,rgba(201,162,39,0.2) 0%,rgba(201,162,39,0.06) 100%);border:1.5px solid rgba(201,162,39,0.32);display:flex;align-items:center;justify-content:center;transition:transform 0.22s,box-shadow 0.22s;flex-shrink:0; }
        .nb-upload-zone:hover .nb-upload-icon-ring { transform:translateY(-3px);box-shadow:0 6px 18px rgba(201,162,39,0.22); }
        .nb-upload-icon-ring.success { background:linear-gradient(135deg,rgba(22,163,74,0.18) 0%,rgba(22,163,74,0.06) 100%);border-color:rgba(22,163,74,0.35); }
        .nb-upload-icon-ring.error   { background:linear-gradient(135deg,rgba(220,38,38,0.14) 0%,rgba(220,38,38,0.04) 100%);border-color:rgba(220,38,38,0.3); }
        .nb-upload-chips { display:flex;gap:5px;flex-wrap:wrap;justify-content:center; }
        .nb-upload-chip  { background:rgba(13,36,97,0.065);border:1px solid rgba(13,36,97,0.12);border-radius:20px;padding:2px 9px;font-size:10px;font-weight:800;color:#0d2461;letter-spacing:0.3px;font-family:'Nunito',sans-serif; }
        .nb-upload-filename { font-size:13px;font-weight:800;color:#16a34a;max-width:260px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
        .nb-textarea-wrap { position:relative; }
        .nb-special-textarea { width:100%;min-height:96px;border-radius:10px;border:1.5px solid rgba(13,36,97,0.15);background:#fafafa;color:inherit;font-family:'Nunito',sans-serif;font-size:14px;font-weight:600;padding:12px 14px 30px 14px;outline:none;resize:vertical;transition:border-color 0.2s,box-shadow 0.2s,background 0.2s;box-sizing:border-box;line-height:1.6; }
        .nb-special-textarea:hover:not(:focus) { border-color:rgba(13,36,97,0.3);background:#fff; }
        .nb-special-textarea:focus { border-color:#c9a227;box-shadow:0 0 0 3px rgba(201,162,39,0.14);background:#fffdf8; }
        .nb-special-textarea::placeholder { color:#9ca3af;font-weight:500; }
        .nb-char-counter { position:absolute;bottom:9px;right:12px;font-size:10px;font-weight:700;color:#9ca3af;pointer-events:none;font-family:'Nunito',sans-serif;transition:color 0.2s;letter-spacing:0.2px; }
        .nb-char-counter.near-limit { color:#b45309; }
        .nb-char-counter.at-limit   { color:#dc2626; }
        .nb-aadhaar-counter { font-size:10.5px;font-weight:700;color:#9ca3af;margin-top:4px;text-align:right;font-family:'Nunito',sans-serif;transition:color 0.2s; }
        .nb-aadhaar-counter.done { color:#16a34a; }
        .nb-aadhaar-counter.partial { color:#b45309; }
        @media(max-width:700px) { .nb-pkg-grid { grid-template-columns:repeat(2,1fr); } }
        @media(max-width:600px) { .nb-payment-row { grid-template-columns:1fr; } .nb-psum-grid { grid-template-columns:1fr; } }
        @media(max-width:480px) {
          .nb-step-dot { width:28px;height:28px;font-size:11px; }
          .nb-step-label { font-size:8.5px; }
          .nb-step-line  { margin:0 2px; }
          .nb-date-range-row { grid-template-columns:1fr; }
          .nb-date-range-sep { display:none; }
          .nb-ctx-banner-amount { font-size:18px; }
          .nb-card { padding:18px 14px; }
        }
        @media(max-width:440px) { .nb-pkg-grid { grid-template-columns:1fr; } .nb-review-grid { grid-template-columns:1fr; } .nb-modal-card { padding:28px 18px 22px; } .nb-modal-btn-row { flex-direction:column; } }
        @media(max-width:360px) { .nb-step-label { display:none; } .nb-step-dot { width:26px;height:26px; } .nb-btn-row { flex-direction:column; } .nb-btn-row button { width:100%;justify-content:center; } .nb-card { padding:14px 10px; } }
      `}</style>

      <div className="nb-step-wrap">
        {[1, 2, 3, 4].map(s => {
          const isDone = step > s
          const isActive = step === s
          const isClickable = isEditMode ? true : (isDone && s !== step && s < 4)
          const labelState = isActive ? 'active' : isDone ? 'done' : ''
          return (
            <div key={s} className="nb-step-item">
              <div className="nb-step-top">
                {s > 1 && <div className={`nb-step-line ${step > s - 1 ? 'done' : ''}`} />}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div
                    className={`nb-step-dot ${isActive ? 'active' : isDone ? 'done' : ''} ${isClickable ? 'clickable' : ''}`}
                    onClick={() => isClickable && onStepClick(s)}
                    title={isClickable ? (isEditMode ? `Jump to Step ${s}` : `Go back to Step ${s}`) : undefined}
                  >
                    {isDone ? <Icon name="checkStep" size={13} /> : <span>{s}</span>}
                  </div>
                  <span
                    className={`nb-step-label ${labelState} ${isClickable ? 'clickable' : ''}`}
                    onClick={() => isClickable && onStepClick(s)}
                  >
                    {['Client Details', 'Event & Package', 'Payment', 'Review & Confirm'][s - 1]}
                  </span>
                </div>
                {s < 4 && <div className={`nb-step-line ${step > s ? 'done' : ''}`} />}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ── Customize Prompt Modal ────────────────────────────────────────────────────
function CustomizeModal({ pkg, pkgAccent, onYes, onNo }) {
  return (
    <div className="nb-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onNo() }}>
      <div className="nb-modal-card" style={{ position: 'relative' }}>
        <button className="nb-modal-close" onClick={onNo}
          onMouseEnter={e => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.color = '#374151' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.color = '#6b7280' }}>✕</button>
        <div className="nb-modal-icon-wrap"><Icon name="sparkle" size={26} color="#c9a227" /></div>
        <div className="nb-modal-title">Customize this Package?</div>
        <div className="nb-modal-desc">Would you like to tailor your package by adding or swapping individual services?</div>
        <div className="nb-modal-pkg-badge">
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: pkgAccent || '#0d2461', display: 'inline-block', flexShrink: 0 }} />
          {pkg}
        </div>
        <div className="nb-modal-hint">
          <strong style={{ color: '#374151' }}>Yes</strong> — takes you to the services page to pick individual services.<br />
          <strong style={{ color: '#374151' }}>No</strong> — continues with the package as-is.
        </div>
        <div className="nb-modal-btn-row">
          <button className="nb-modal-btn-no" onClick={onNo}>No, Continue</button>
          <button className="nb-modal-btn-yes" onClick={onYes}>
            <Icon name="sparkle" size={13} color="#0a1628" /> Yes, Customize
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Client Insights Card ────────────────────────────────────────────────────
function ClientInsightsCard({ insights }) {
  if (!insights) return null
  const { stats, client } = insights
  const { tier, tierColor, totalBookings, totalSpent, lastBookingDate, isVIP } = stats

  return (
    <div style={{
      marginTop: 12, marginBottom: 20, borderRadius: 16, overflow: 'hidden',
      border: `1.5px solid ${isVIP ? '#c9a227' : '#0d246115'}`,
      background: isVIP ? 'linear-gradient(135deg, #fffbf0, #fff)' : '#f8fafc',
      animation: 'nb-modal-card-in 0.3s ease',
      boxShadow: isVIP ? '0 8px 24px rgba(201,162,39,0.15)' : 'none'
    }}>
      <div style={{
        padding: '10px 16px', background: isVIP ? 'linear-gradient(90deg, #c9a227, #f0c950)' : '#0d2461',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="sparkle" size={14} color={isVIP ? '#c9a227' : '#0d2461'} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 900, color: isVIP ? '#0a1628' : '#fff', letterSpacing: 0.5, textTransform: 'uppercase' }}>
            {tier} Member {isVIP && '· VIP'}
          </span>
        </div>
        <span style={{ fontSize: 10, fontWeight: 800, color: isVIP ? '#0a1628' : '#fff', opacity: 0.8 }}>CLIENT INSIGHTS</span>
      </div>
      <div style={{ padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ background: '#fff', padding: '10px', borderRadius: 10, border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Total Visits</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#0d2461' }}>{totalBookings} Events</div>
        </div>
        <div style={{ background: '#fff', padding: '10px', borderRadius: 10, border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Lifetime Value</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#16a34a' }}>{fmtINR(totalSpent)}</div>
        </div>
        <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '8px 12px', borderRadius: 10, border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Last Visit: <span style={{ color: '#0d2461' }}>{lastBookingDate}</span></div>
          {isVIP && <div style={{ fontSize: 10, fontWeight: 800, color: '#c9a227', background: '#fffbf0', padding: '2px 8px', borderRadius: 20, border: '1px solid #c9a22730' }}>PRIORITY CLIENT</div>}
        </div>
      </div>
    </div>
  )
}

// ── Section Divider ───────────────────────────────────────────────────────────
function SectionDivider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 16px' }}>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(201,162,39,0.35), transparent)' }} />
      <span style={{ fontFamily: "'Nunito', sans-serif", fontSize: 10, fontWeight: 800, letterSpacing: '0.8px', color: '#c9a227', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, transparent, rgba(201,162,39,0.35))' }} />
    </div>
  )
}

// ── STEP 1 · Client Details ───────────────────────────────────────────────────
function StepClientDetails({ form, setForm, onNext, errors, setErrors, availState, clientsList, isOnline }) {
  const dateMode = form.dateMode || 'single'
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [viewingAadhaar, setViewingAadhaar] = useState(false)
  const [checkingPhone, setCheckingPhone] = useState(false)
  const [existingClient, setExistingClient] = useState(null)
  const [clientInsights, setClientInsights] = useState(null)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const abortControllerRef = useRef(null)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: undefined }))
  }

  useEffect(() => {
    const digitsOnly = String(form.phone || '').replace(/\D/g, '')
    const emailStr = String(form.email || '').trim()

    if (digitsOnly.length === 10 || (emailStr && emailStr.includes('@'))) {
      const checkClient = async () => {
        setCheckingPhone(true)
        try {
          // Try checking by phone first
          let found = null
          if (digitsOnly.length === 10) {
            const { data } = await api.get(`/clients/check-phone/${digitsOnly}`)
            found = data
          }
          
          // If not found by phone, try email
          if (!found && emailStr && emailStr.includes('@')) {
            const { data: list } = await api.get('/clients')
            found = list.find(c => c.email?.toLowerCase() === emailStr.toLowerCase())
          }

          if (found) {
            setExistingClient(found)
            // LOCK the name to the existing one
            setForm(f => ({ ...f, clientName: found.name, email: found.email || f.email, phone: found.phone || f.phone }))
            toast.success(`Profile verified for ${found.name}`, { id: 'client-check' })
            
            // Fetch Insights
            setLoadingInsights(true)
            try {
              const { data: insights } = await api.get(`/clients/insights/${found.phone || digitsOnly}`)
              setClientInsights(insights)
            } catch (iErr) {
              console.error('Insights error:', iErr)
            } finally {
              setLoadingInsights(false)
            }
          } else {
            setExistingClient(null)
            setClientInsights(null)
          }
        } catch (err) {
          console.error('Client check error:', err)
        } finally {
          setCheckingPhone(false)
        }
      }
      
      const timer = setTimeout(checkClient, 600)
      return () => clearTimeout(timer)
    } else {
      setExistingClient(null)
    }
  }, [form.phone, form.email, setForm])

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10)
    set('phone', digitsOnly)
  }

  const handleAltPhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10)
    set('altPhone', digitsOnly)
  }

  const handleNameChange = (e) => {
    const val = e.target.value
    const textOnly = val.replace(/[^a-zA-Z\s\.\-\']/g, '')
    set('clientName', textOnly)
  }

  const handleAadhaarNumberChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 12)
    set('aadhaarNumber', digitsOnly)
  }

  const setDateMode = (mode) => {
    setForm(f => ({ ...f, dateMode: mode, eventDate: '', eventDateFrom: '', eventDateTo: '' }))
    setErrors(e => ({ ...e, eventDate: undefined, eventDateFrom: undefined, eventDateTo: undefined }))
  }

  const hasFile = !!form.aadhaarFileName

  const handleAadhaarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, aadhaarFile: 'File size exceeds 5MB limit' }))
      return
    }
    abortControllerRef.current = new AbortController()
    setUploading(true)
    setUploadProgress(0)
    setErrors(prev => ({ ...prev, aadhaarFile: undefined }))
    console.log('Aadhaar upload triggered. Online status:', isOnline);
    try {
      if (!isOnline || !navigator.onLine) {
        // Offline: Save as Data URL
        const reader = new FileReader()
        reader.onload = (event) => {
          set('aadhaarFileName', file.name)
          set('aadhaarUrl', event.target.result)
          setUploading(false)
          toast.success('Offline: Aadhaar saved to vault!')
        }
        reader.readAsDataURL(file)
        return
      }

      console.log('Detected online state. Proceeding with server upload...');

      const formData = new FormData()
      formData.append('file', file)
      const { data } = await api.post('/upload/aadhaar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        signal: abortControllerRef.current.signal,
        onUploadProgress: (evt) => {
          if (evt.total) setUploadProgress(Math.round((evt.loaded / evt.total) * 100))
        },
      })
      set('aadhaarFileName', data.fileName)
      set('aadhaarUrl', data.url)
      setUploadProgress(100)
      toast.success('Aadhaar uploaded successfully!')
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
        setErrors(prev => ({ ...prev, aadhaarFile: undefined }))
      } else {
        setErrors(prev => ({ ...prev, aadhaarFile: err.response?.data?.message || 'Upload failed. Please try again.' }))
      }
    } finally {
      setUploading(false)
      setUploadProgress(0)
      abortControllerRef.current = null
    }
  }

  const handleCancelUpload = () => { if (abortControllerRef.current) abortControllerRef.current.abort() }

  const next = () => {
    if (uploading) { toast.error('Please wait for upload to complete.'); return }
    const e = validateStep1(form)
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({}); onNext()
  }

  const today = new Date().toLocaleDateString('en-CA')
  const isMulti = dateMode === 'multiple'
  const numDays = isMulti && form.eventDateFrom && form.eventDateTo
    ? Math.max(1, Math.round((new Date(form.eventDateTo) - new Date(form.eventDateFrom)) / 86400000) + 1)
    : null

  const aadhaarLen = (form.aadhaarNumber || '').length

  return (
    <div>
      <SectionDivider label="Client Information" />
      <div className="row g-3">
        <div className="col-12 col-sm-6">
          <label className="form-label">Client Name <span style={{ color: '#dc2626' }}>*</span></label>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              className={`form-control form-input ${errors.clientName ? 'is-invalid' : ''} ${existingClient ? 'is-valid' : ''}`}
              style={existingClient ? { background: '#f8fafc', color: '#64748b', fontWeight: 800, border: '1.5px solid #16a34a40' } : {}}
              placeholder="Full name" 
              value={form.clientName || ''} 
              onChange={handleNameChange} 
              readOnly={!!existingClient}
            />
            {existingClient && (
              <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Icon name="check" size={14} color="#16a34a" />
                <span style={{ fontSize: 10, fontWeight: 800, color: '#16a34a', textTransform: 'uppercase' }}>Verified</span>
              </div>
            )}
          </div>
          <datalist id="client-suggestions">
            {(clientsList || []).map(c => <option key={c._id} value={c.name}>{c.phone} | {c.email}</option>)}
          </datalist>
          {existingClient && (
            <div style={{ fontSize: 10.5, color: '#0d2461', marginTop: 4, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="alertCircle" size={12} color="#0d2461" /> Existing profile detected. Name is locked.
            </div>
          )}
          <FieldError msg={errors.clientName} />
        </div>

        <div className="col-12">
          {loadingInsights ? (
            <div style={{ padding: '12px', textAlign: 'center', color: '#6b7280', fontSize: 12 }}>
              <div className="spinner-border spinner-border-sm me-2" role="status" /> Analyzing client history...
            </div>
          ) : (
            <ClientInsightsCard insights={clientInsights} />
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Phone Number <span style={{ color: '#dc2626' }}>*</span></span>
            {checkingPhone && <div className="spinner-border spinner-border-sm" style={{ width: 12, height: 12, color: '#c9a227' }} />}
          </label>
          {existingClient && (
            <div style={{ background: '#f0fdf4', border: '1.5px solid #16a34a30', borderRadius: 8, padding: '6px 12px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, animation: 'nb-modal-card-in 0.3s ease' }}>
              <Icon name="check" size={14} color="#16a34a" />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#15803d' }}>Existing Client: <strong style={{ color: '#166534' }}>{existingClient.name}</strong></span>
              <span style={{ fontSize: 10, background: '#16a34a', color: '#fff', padding: '1px 6px', borderRadius: 10, marginLeft: 'auto' }}>Verified</span>
            </div>
          )}
          <input type="tel" className={`form-control form-input ${errors.phone ? 'is-invalid' : ''} ${existingClient ? 'is-valid' : ''}`}
            style={existingClient ? { borderColor: '#16a34a', boxShadow: '0 0 0 3px rgba(22,163,74,0.1)' } : {}}
            placeholder="e.g. 9876543210" value={form.phone || ''} onChange={handlePhoneChange}
            maxLength={10} inputMode="numeric" />
          <FieldError msg={errors.phone} />
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="phone" size={13} color="#6b7280" />
            Alternate Number
            <span style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500 }}>(Optional)</span>
          </label>
          <input
            type="tel"
            className={`form-control form-input ${errors.altPhone ? 'is-invalid' : ''}`}
            placeholder="e.g. 9123456789"
            value={form.altPhone || ''}
            onChange={handleAltPhoneChange}
            maxLength={10}
            inputMode="numeric"
          />
          <FieldError msg={errors.altPhone} />
          {form.altPhone && !errors.altPhone && form.altPhone.length === 10 && (
            <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
              Alternate number saved
            </div>
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label">Email Address <span style={{ color: '#dc2626' }}>*</span></label>
          <input type="email" className={`form-control form-input ${errors.email ? 'is-invalid' : ''}`}
            placeholder="e.g. client@example.com" value={form.email || ''}
            onChange={e => set('email', e.target.value)} />
          <FieldError msg={errors.email} />
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label">Aadhaar Number <span style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500 }}>(Optional)</span></label>
          <input
            type="text"
            className={`form-control form-input ${aadhaarLen > 0 && aadhaarLen < 12 ? 'is-invalid' : aadhaarLen === 12 ? 'is-valid' : ''}`}
            style={aadhaarLen === 12 ? { borderColor: '#16a34a', boxShadow: '0 0 0 3px rgba(22,163,74,0.1)' } : {}}
            placeholder="12-digit number"
            value={form.aadhaarNumber || ''}
            onChange={handleAadhaarNumberChange}
            inputMode="numeric"
            maxLength={12}
          />
          <div className={`nb-aadhaar-counter ${aadhaarLen === 12 ? 'done' : aadhaarLen > 0 ? 'partial' : ''}`}>
            {aadhaarLen > 0 && `${aadhaarLen} / 12 digits${aadhaarLen === 12 ? ' ✓' : ''}`}
          </div>
          {aadhaarLen > 0 && aadhaarLen < 12 && (
            <FieldError msg={`Aadhaar must be 12 digits (${12 - aadhaarLen} more needed)`} />
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label">GST Number <span style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500 }}>(Optional)</span></label>
          <input type="text" className="form-control form-input"
            placeholder="e.g. 27AAAAA0000A1Z5" value={form.gstNumber || ''}
            onChange={e => set('gstNumber', e.target.value.toUpperCase())} />
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label">Number of Guests <span style={{ color: '#dc2626' }}>*</span></label>
          <input
            type="text"
            inputMode="numeric"
            className={`form-control form-input ${errors.guests ? 'is-invalid' : ''}`}
            placeholder="e.g. 150"
            value={form.guests || ''}
            onChange={e => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, '')
              set('guests', digitsOnly)
            }}
          />
          <FieldError msg={errors.guests} />
        </div>
      </div>

      <SectionDivider label="Event Schedule" />
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
            Event Date <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <div className="nb-date-toggle">
            <button type="button" className={`nb-date-toggle-btn ${!isMulti ? 'active' : ''}`} onClick={() => setDateMode('single')}>
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Single Date
            </button>
            <button type="button" className={`nb-date-toggle-btn ${isMulti ? 'active' : ''}`} onClick={() => setDateMode('multiple')}>
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="8" y1="14" x2="16" y2="14" /><line x1="8" y1="18" x2="13" y2="18" />
              </svg>
              Multiple Dates
              {isMulti && numDays && <span style={{ background: '#0d2461', color: '#fff', fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 8, marginLeft: 2 }}>{numDays}d</span>}
            </button>
          </div>

          {!isMulti && (
            <DateInput value={form.eventDate || ''} onChange={v => set('eventDate', v)} minDate={today} hasError={!!errors.eventDate} />
          )}
          <FieldError msg={errors.eventDate} />

          {isMulti && (
            <div className="nb-date-range-row">
              <div>
                <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>From Date <span style={{ color: '#dc2626' }}>*</span></label>
                <DateInput
                  value={form.eventDateFrom || ''}
                  onChange={v => { set('eventDateFrom', v); if (form.eventDateTo && v > form.eventDateTo) set('eventDateTo', '') }}
                  minDate={today} hasError={!!errors.eventDateFrom} />
                <FieldError msg={errors.eventDateFrom} />
              </div>
              <div className="nb-date-range-sep">→</div>
              <div>
                <label className="form-label" style={{ fontSize: 11.5, marginBottom: 4 }}>To Date <span style={{ color: '#dc2626' }}>*</span></label>
                <DateInput value={form.eventDateTo || ''} onChange={v => set('eventDateTo', v)} minDate={form.eventDateFrom || today} hasError={!!errors.eventDateTo} />
                <FieldError msg={errors.eventDateTo} />
              </div>
            </div>
          )}

          {isMulti && numDays && (
            <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f0f4ff', border: '1px solid #0d246130', borderRadius: 8, padding: '5px 12px' }}>
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#0d2461" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0d2461' }}>
                {numDays} day{numDays !== 1 ? 's' : ''} · {fmtDate(form.eventDateFrom)} – {fmtDate(form.eventDateTo)}
              </span>
            </div>
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Icon name="clock" size={13} color="#6b7280" /> Start Time
          </label>
          <div className="nb-time-wrap">
            <input type="time" className="nb-time-input" value={form.startTime || ''} onChange={e => set('startTime', e.target.value)} />
            <span className="nb-time-icon"><Icon name="clock" size={15} color="#0d2461" /></span>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Icon name="clock" size={13} color="#6b7280" /> End Time
          </label>
          <div className="nb-time-wrap">
            <input type="time" className="nb-time-input" value={form.endTime || ''} onChange={e => set('endTime', e.target.value)} />
            <span className="nb-time-icon"><Icon name="clock" size={15} color="#0d2461" /></span>
          </div>
        </div>
      </div>

      {availState && availState.status !== 'idle' && (
        <div style={{
          marginTop: 8, marginBottom: 16, padding: '12px 16px', borderRadius: 12,
          display: 'flex', alignItems: 'center', gap: 10,
          background: availState.status === 'available' ? '#f0fdf4' : '#fef2f2',
          border: `1.5px solid ${availState.status === 'available' ? '#86efac' : '#fca5a5'}`,
          color: availState.status === 'available' ? '#166534' : '#991b1b',
          fontSize: 13, fontWeight: 700, animation: 'nb-modal-card-in 0.3s ease'
        }}>
          {availState.status === 'checking'
            ? <div className="spinner-border spinner-border-sm" style={{ width: 14, height: 14, color: '#64748b' }} />
            : <Icon name={availState.status === 'available' ? 'check' : 'alertCircle'} size={16} color="currentColor" />
          }
          {availState.message}
        </div>
      )}

      <SectionDivider label="Identity Verification" />
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Icon name="idCard" size={14} color="#0d2461" />
            Upload Aadhaar Card
            <span style={{ color: '#dc2626' }}>*</span>
            <span style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500, marginLeft: 2 }}>(JPG / PNG / PDF, max 5MB)</span>
          </label>

          {viewingAadhaar && form.aadhaarUrl && (
            <div style={{ position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(13,36,97,0.72)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
              onClick={() => setViewingAadhaar(false)}>
              <div style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', maxWidth: 480, width: '100%', boxShadow: '0 32px 80px rgba(0,0,0,0.3)', animation: 'nb-modal-card-in 0.22s cubic-bezier(0.34,1.4,0.64,1)' }}
                onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #f3f4f6' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="idCard" size={16} color="#0d2461" />
                    <span style={{ fontWeight: 800, fontSize: 14, color: '#0d2461', fontFamily: "'Nunito',sans-serif" }}>Aadhaar Document</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <a href={form.aadhaarUrl} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 800, color: '#0d2461', background: '#f0f4ff', border: '1.5px solid #0d246130', borderRadius: 8, padding: '5px 10px', textDecoration: 'none' }}>
                      <Icon name="externalLink" size={12} color="#0d2461" /> Open in new tab
                    </a>
                    <button onClick={() => setViewingAadhaar(false)}
                      style={{ width: 30, height: 30, borderRadius: '50%', border: '1.5px solid #e5e7eb', background: '#f9fafb', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#6b7280', fontFamily: "'Nunito',sans-serif" }}>✕</button>
                  </div>
                </div>
                <div style={{ padding: 16, background: '#f9fafb', minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {/\.(jpg|jpeg|png)$/i.test(form.aadhaarFileName || '') ? (
                    <img src={form.aadhaarUrl} alt="Aadhaar" style={{ maxWidth: '100%', maxHeight: 380, borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }} />
                  ) : (
                    <iframe
                      src={`https://docs.google.com/viewer?url=${encodeURIComponent(form.aadhaarUrl)}&embedded=true`}
                      title="Aadhaar PDF"
                      style={{ width: '100%', height: 360, border: 'none', borderRadius: 10 }}
                    />
                  )}
                </div>
                <div style={{ padding: '12px 18px', borderTop: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="fileCheck" size={13} color="#16a34a" />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{form.aadhaarFileName}</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#16a34a', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: '2px 8px', marginLeft: 'auto', flexShrink: 0 }}>Verified ✓</span>
                </div>
              </div>
            </div>
          )}

          <div className={`nb-upload-zone ${uploading ? 'uploading' : hasFile ? 'has-file' : errors.aadhaarFile ? 'has-error' : ''}`}>
            <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={handleAadhaarUpload} disabled={uploading} />
            {uploading ? (
              <>
                <div className="nb-upload-icon-ring" style={{ borderColor: 'rgba(201,162,39,0.5)' }}>
                  <div className="spinner-border spinner-border-sm" style={{ color: '#c9a227', width: 22, height: 22 }} />
                </div>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: '#c9a227' }}>Uploading to cloud… {uploadProgress > 0 ? `${uploadProgress}%` : ''}</span>
                <div style={{ width: '80%', maxWidth: 200, height: 6, background: 'rgba(201,162,39,0.2)', borderRadius: 99, overflow: 'hidden', margin: '2px 0' }}>
                  <div style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,#c9a227,#f0c950)', width: `${uploadProgress}%`, transition: 'width 0.3s ease' }} />
                </div>
                <button type="button"
                  onClick={e => { e.stopPropagation(); e.preventDefault(); handleCancelUpload() }}
                  style={{ marginTop: 4, zIndex: 3, position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 14px', borderRadius: 20, border: '1.5px solid rgba(220,38,38,0.4)', background: '#fff1f2', color: '#dc2626', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.borderColor = '#dc2626' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff1f2'; e.currentTarget.style.borderColor = 'rgba(220,38,38,0.4)' }}>
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  Cancel Upload
                </button>
              </>
            ) : hasFile ? (
              <>
                <div className="nb-upload-icon-ring success"><Icon name="fileCheck" size={22} color="#16a34a" /></div>
                <span className="nb-upload-filename">{form.aadhaarFileName}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#16a34a', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 20, padding: '2px 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                    Saved to Cloudinary
                  </span>
                  <button type="button"
                    onClick={e => { e.stopPropagation(); e.preventDefault(); setViewingAadhaar(true) }}
                    style={{ zIndex: 3, position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 10px', borderRadius: 20, border: '1.5px solid #0d246140', background: '#f0f4ff', color: '#0d2461', fontSize: 10, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#e0e8ff'; e.currentTarget.style.borderColor = '#0d2461' }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#f0f4ff'; e.currentTarget.style.borderColor = '#0d246140' }}>
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                    View
                  </button>
                  <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>· tap to replace</span>
                </div>
              </>
            ) : (
              <>
                <div className={`nb-upload-icon-ring ${errors.aadhaarFile ? 'error' : ''}`}>
                  <Icon name="upload" size={22} color={errors.aadhaarFile ? '#dc2626' : '#c9a227'} />
                </div>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: errors.aadhaarFile ? '#dc2626' : '#0d2461' }}>Click or drag to upload Aadhaar</span>
                <span style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 600 }}>Front side · or both sides as a single PDF</span>
                <div className="nb-upload-chips">
                  {['JPG', 'PNG', 'PDF', 'Max 5 MB'].map(t => <span key={t} className="nb-upload-chip">{t}</span>)}
                </div>
              </>
            )}
          </div>
          <FieldError msg={errors.aadhaarFile} />
        </div>
      </div>

      <div className="nb-btn-row">
        <button className="btn-primary d-inline-flex align-items-center gap-2" onClick={next} disabled={uploading}>
          {uploading
            ? <><div className="spinner-border spinner-border-sm" role="status" /> Uploading…</>
            : <>Next: Event &amp; Package <Icon name="arrowRight" size={15} color="#fff" /></>
          }
        </button>
      </div>
    </div>
  )
}

// ── STEP 2 · Event Type + Package ─────────────────────────────────────────────
function StepEventPackage({ evType, setEvType, selPkg, setSelPkg, selectedLawns, setSelectedLawns, onBack, onNext, onPickServices, onCustomizePackage, errors, setErrors, form, setForm, packagesList }) {
  const [showCustomizeModal, setShowCustomizeModal] = useState(false)
  const selectedPkgObj = (packagesList || []).find(p => p.name === selPkg)

  const next = () => {
    if (selPkg === 'Custom Package') {
      if (!evType) { setErrors(e => ({ ...e, evType: 'Please select an event type before picking services' })); return }
      onPickServices()
      return
    }
    const e = validateStep2({ evType, selPkg })
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({})
    setShowCustomizeModal(true)
  }

  return (
    <div>
      {showCustomizeModal && (
        <CustomizeModal
          pkg={selPkg}
          pkgAccent={selectedPkgObj?.accent}
          onYes={() => { setShowCustomizeModal(false); onCustomizePackage(selPkg, selectedPkgObj) }}
          onNo={() => { setShowCustomizeModal(false); onNext() }}
        />
      )}

      <div style={{ marginBottom: 24 }}>
        <label className="form-label">Event Type <span style={{ color: '#dc2626' }}>*</span></label>
        <div className="nb-chip-wrap" style={{ marginTop: 8 }}>
          {EVENT_TYPES.map(({ label, icon }) => (
            <button key={label} className={`nb-chip ${evType === label ? 'active' : ''}`}
              onClick={() => { setEvType(label); setErrors(e => ({ ...e, evType: undefined })) }}>
              <Icon name={icon} size={13} color={evType === label ? '#fff' : '#374151'} />
              {label}
            </button>
          ))}
        </div>
        <FieldError msg={errors.evType} />
      </div>

      <div style={{ marginBottom: 24 }}>
        <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>
          Select Package <span style={{ color: '#dc2626' }}>*</span>
        </label>
        <div className="nb-pkg-grid">
          {(packagesList || []).map(p => {
            const active = selPkg === p.name
            const isCustom = p.name === 'Custom Package'
            return (
              <div key={p.name}
                onClick={() => {
                  setSelPkg(p.name)
                  setErrors(e => ({ ...e, selPkg: undefined }))
                  if (p.name === 'Custom Package') {
                    if (!evType) { setErrors(e => ({ ...e, evType: 'Please select an event type before picking services' })); return }
                    onPickServices()
                  }
                }}
                style={{
                  border: `2px solid ${active ? p.accent : errors.selPkg ? '#fca5a5' : 'var(--border,#e5e7eb)'}`,
                  borderRadius: 14, padding: '16px 12px', cursor: 'pointer',
                  background: active ? (isCustom ? '#fff8e1' : '#f5f0e0') : '#fff',
                  boxShadow: active ? `0 0 0 3px ${p.accent}22` : 'none',
                  transition: 'all .18s', position: 'relative', textAlign: 'center',
                }}>
                {isCustom && (
                  <div style={{ position: 'absolute', top: 8, right: 8, background: '#c9a227', color: '#fff', fontSize: 8.5, fontWeight: 800, padding: '2px 6px', borderRadius: 10, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>PICK SERVICES →</div>
                )}
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${p.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                  <Icon name={p.icon} size={18} color={p.accent} />
                </div>
                <div style={{ fontWeight: 800, fontSize: 12.5 }}>{p.name}</div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, color: '#c9a227', marginTop: 1 }}>{sanitizePrice(p.price)}</div>
                <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2, lineHeight: 1.3 }}>{p.desc}</div>
                {isCustom && (
                  <div style={{ marginTop: 8, fontSize: 10.5, color: '#c9a227', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                    <Icon name="externalLink" size={10} color="#c9a227" /> Choose individual services
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <FieldError msg={errors.selPkg} />
      </div>

      <div style={{ marginTop: 8 }}>
        <SectionDivider label="Special Requests" />
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          Special Requests
          <span style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500 }}>Optional</span>
        </label>
        <div className="nb-textarea-wrap">
          <textarea
            className="nb-special-textarea"
            placeholder="Floral theme, tent area, extra lighting, vegetarian catering…"
            maxLength={500}
            value={form.notes || ''}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          />
          <span className={`nb-char-counter ${(form.notes?.length || 0) >= 500 ? 'at-limit' : (form.notes?.length || 0) >= 450 ? 'near-limit' : ''}`}>
            {form.notes?.length || 0} / 500
          </span>
        </div>
      </div>

      <div className="nb-btn-row">
        <button className="btn-secondary d-inline-flex align-items-center gap-2" onClick={onBack}>
          <Icon name="arrowLeft" size={15} color="currentColor" /> Back
        </button>
        <button className="btn-primary d-inline-flex align-items-center gap-2" onClick={next}>
          {selPkg === 'Custom Package'
            ? <><Icon name="externalLink" size={15} color="#fff" /> Pick Services</>
            : <>Next: Payment <Icon name="arrowRight" size={15} color="#fff" /></>
          }
        </button>
        {selPkg && selPkg !== 'Custom Package' && (
          <button
            onClick={() => onCustomizePackage(selPkg, selectedPkgObj)}
            style={{ padding: '9px 18px', borderRadius: 10, border: '2px solid #c9a227', background: '#fffbf0', color: '#b8891e', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: "'Nunito', sans-serif", display: 'inline-flex', alignItems: 'center', gap: 6, transition: 'all 0.18s', boxShadow: '0 2px 8px rgba(201,162,39,0.15)' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fff8e1'; e.currentTarget.style.borderColor = '#b8891e'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(201,162,39,0.25)' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fffbf0'; e.currentTarget.style.borderColor = '#c9a227'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(201,162,39,0.15)' }}
          >
            <Icon name="sliders" size={14} color="#b8891e" /> Customize
          </button>
        )}
      </div>
    </div>
  )
}

// ── STEP 3 · Payment ──────────────────────────────────────────────────────────
function StepPayment({ form, setForm, onBack, onNext, errors, setErrors, selPkg, packagesList, customServices }) {
  const isCustom = selPkg === 'Custom Package'
  const pkg = (packagesList || []).find(p => p.name === selPkg)

  const pkgPrice = isCustom ? 0 : (pkg ? parsePrice(pkg.price) : 0)
  const svcsTotal = customServices && customServices.length > 0 ? calcCustomTotal(customServices) : 0
  const autoTotal = isCustom ? svcsTotal : pkgPrice + svcsTotal
  const showBoth = !isCustom && svcsTotal > 0

  const [totalEditable, setTotalEditable] = useState(false)
  const [manualTotal, setManualTotal] = useState('')

  const effectiveTotal = (manualTotal !== '' && manualTotal !== null) ? (parseFloat(manualTotal) || 0) : autoTotal

  const { gstAmt, grandTotal, balance, baseAfterDiscount } = calculateBilling(
    effectiveTotal, form.gstBaseAmount, form.manualGstRate, form.discountApplied, form.paidAmount
  )
  const paidAmt = parseFloat(form.paidAmount || 0)

  useEffect(() => {
    setForm(f => ({
      ...f,
      totalAmount: effectiveTotal.toString(),
      balanceAmount: balance.toString(),
      finalPayableAmount: grandTotal,
      gstTotal: gstAmt,
      baseAmount: effectiveTotal.toString()
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grandTotal, balance, effectiveTotal, gstAmt])

  // Removed autofill of GST Base per user request

  const handleToggleEdit = () => {
    if (!totalEditable) {
      setManualTotal(effectiveTotal.toString())
    }
    setTotalEditable(prev => !prev)
  }

  const next = () => {
    const e = {}
    const { grandTotal: trueGrandTotal } = calculateBilling(
      effectiveTotal, form.gstBaseAmount, form.manualGstRate, form.discountApplied, form.paidAmount
    )

    const paid = parseFloat(form.paidAmount || 0)
    const disc = parseFloat(form.discountApplied || 0)

    // Audit trail validation
    if (totalEditable && parseFloat(manualTotal) !== autoTotal && !form.priceChangeReason?.trim()) {
      e.priceChangeReason = 'Please provide a reason for the manual price override'
    }

    if (disc > effectiveTotal + 0.1) {
      e.discountApplied = `Discount (₹${disc}) cannot exceed the Subtotal (₹${effectiveTotal})`
    }

    if (paid > trueGrandTotal + 0.5 && trueGrandTotal > 0) {
      e.paidAmount = `Paid amount cannot exceed ${fmtINR(trueGrandTotal)}`
    }

    const gBase = parseFloat(form.gstBaseAmount || 0)
    if (gBase > effectiveTotal + 0.1) {
      e.gstBaseAmount = `GST Base (₹${gBase}) cannot exceed Package Amount (₹${effectiveTotal})`
    }

    if (Object.keys(e).length) {
      setErrors(e)
      toast.error(Object.values(e)[0])
      return
    }
    setErrors({}); onNext()
  }

  const pctResult = effectiveTotal > 0 ? Math.min(100, Math.round((paidAmt / effectiveTotal) * 100)) : 0
  const ctxLabel = isCustom ? 'Custom Package'
    : showBoth ? `${selPkg} + ${customServices.length} Extra Service${customServices.length !== 1 ? 's' : ''}` : selPkg
  const ctxSub = isCustom
    ? `${customServices?.length || 0} service${(customServices?.length || 0) !== 1 ? 's' : ''} selected · total auto-calculated`
    : showBoth
      ? `Package ${fmtINR(pkgPrice)} + Services ${fmtINR(svcsTotal)} · grand total auto-calculated`
      : 'Package price auto-applied as total amount'

  return (
    <div>
      <div className="nb-ctx-banner" style={{ background: isCustom ? '#fff8e1' : '#f0f4ff', border: `1.5px solid ${isCustom ? '#c9a22740' : '#0d246130'}`, padding: '6px 12px' }}>
        <Icon name="wallet" size={14} color={isCustom ? '#c9a227' : '#0d2461'} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: isCustom ? '#c9a227' : '#0d2461' }}>{ctxLabel}</div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 1 }}>{ctxSub}</div>
        </div>
        <div className="nb-ctx-banner-amount">{effectiveTotal > 0 ? fmtINR(effectiveTotal) : (sanitizePrice(pkg?.price) || '-')}</div>
      </div>

      <AmountBreakdown isCustom={isCustom} customServices={customServices} pkg={pkg} showBoth={showBoth} />

      {(() => {
        const { gstAmt: gst, grandTotal: gt, balance: bal, baseAfterDiscount: bad } = calculateBilling(
          effectiveTotal, form.gstBaseAmount, form.manualGstRate, form.discountApplied, form.paidAmount
        )
        const paid = parseFloat(form.paidAmount || 0)
        const isOverpaid = paid > gt + 0.1

        return (
          <div style={{ background: '#fffcf5', border: '1.5px solid #c9a22740', borderRadius: 14, padding: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
            <div style={{ fontWeight: 800, fontSize: 13, color: '#0d2461', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="wallet" size={16} color="#c9a227" /> Payment Details
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>DISCOUNT AMOUNT (OPTIONAL)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: '#dc2626' }}>- ₹</span>
                  <input type="text" className="form-control form-input" style={{ paddingLeft: 30, fontWeight: 700 }}
                    placeholder="0" value={formatInput(form.discountApplied)} inputMode="decimal"
                    onChange={e => {
                      const v = parseInput(e.target.value);
                      if (!isNaN(v) || v === '') setForm(f => ({ ...f, discountApplied: v }))
                    }} />
                </div>
              </div>
              <div className="col-md-4">
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>GST BASE (FOR PAKKA BILL)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: '#0d2461' }}>₹</span>
                  <input type="text" className="form-control form-input" style={{ paddingLeft: 25, fontWeight: 700 }}
                    placeholder="0" value={formatInput(form.gstBaseAmount)} inputMode="decimal"
                    onChange={e => {
                      const v = parseInput(e.target.value);
                      if (!isNaN(v) || v === '') setForm(f => ({ ...f, gstBaseAmount: v }))
                    }} />
                </div>
              </div>
              <div className="col-md-4">
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>GST RATE (%)</label>
                <input type="number" className="form-control form-input" style={{ fontWeight: 700 }}
                  placeholder="18" value={form.manualGstRate || '18'}
                  onChange={e => setForm(f => ({ ...f, manualGstRate: e.target.value }))} />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                  PACKAGE BASE AMOUNT
                  <button type="button" onClick={handleToggleEdit} style={{ border: 'none', background: 'none', color: '#c9a227', fontSize: 10, fontWeight: 800, padding: 0 }}>
                    {totalEditable ? 'Lock' : 'Edit'}
                  </button>
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: '#c9a227' }}>₹</span>
                  <input type="text" className="form-control form-input" readOnly={!totalEditable}
                    style={{ paddingLeft: 25, fontWeight: 800, background: totalEditable ? '#fff' : '#f8fafc', color: '#0d2461' }}
                    value={totalEditable ? formatInput(manualTotal) : formatInput(effectiveTotal)}
                    inputMode="decimal"
                    onChange={e => {
                      if (!totalEditable) return;
                      const v = parseInput(e.target.value);
                      if (!isNaN(v) || v === '') setManualTotal(v);
                    }} />
                </div>
                {totalEditable && parseFloat(manualTotal) !== autoTotal && (
                  <div style={{ marginTop: 8, animation: 'nb-modal-card-in 0.2s ease' }}>
                    <label className="form-label" style={{ fontSize: 10, color: '#dc2626', fontWeight: 800 }}>REASON FOR PRICE OVERRIDE <span style={{ color: '#dc2626' }}>*</span></label>
                    <textarea 
                      className="form-control form-input" 
                      style={{ fontSize: 11.5, minHeight: 60, border: '1.5px solid #fca5a5' }}
                      placeholder="e.g. Special discount for regular client, match competitor price..."
                      value={form.priceChangeReason || ''}
                      onChange={e => setForm(f => ({ ...f, priceChangeReason: e.target.value }))}
                    />
                  </div>
                )}
              </div>
              <div className="col-md-4">
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>PAID AMOUNT <span style={{ color: '#dc2626' }}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: isOverpaid ? '#ef4444' : '#16a34a' }}>₹</span>
                  <input type="text" className={`form-control form-input ${isOverpaid ? 'is-invalid' : ''}`}
                    style={{ paddingLeft: 25, fontWeight: 700, border: isOverpaid ? '2px solid #ef4444' : '' }}
                    value={formatInput(form.paidAmount)} placeholder="Enter amount"
                    inputMode="decimal"
                    onChange={e => {
                      const v = parseInput(e.target.value);
                      if (!isNaN(v) || v === '') setForm(f => ({ ...f, paidAmount: v }))
                    }} />
                </div>
                {isOverpaid && <div style={{ color: '#ef4444', fontSize: 10, fontWeight: 700, marginTop: 4 }}>! Cannot exceed total of {fmtINR(gt)}</div>}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 10, display: 'block' }}>CHOOSE PAYMENT METHOD</label>
              <div className="nb-pay-method-wrap">
                {[
                  { id: 'Cash', icon: 'wallet', label: 'Cash' },
                  { id: 'Card', icon: 'idCard', label: 'Card' },
                  { id: 'UPI', icon: 'sparkle', label: 'UPI' },
                  { id: 'Cheque', icon: 'printer', label: 'Cheque' }
                ].map(m => (
                  <button key={m.id} type="button"
                    className={`nb-pay-method-btn ${form.paymentMethod === m.id ? 'active' : ''}`}
                    onClick={() => {
                      setForm(f => ({
                        ...f,
                        paymentMethod: m.id,
                        transactionId: m.id === 'Cash' || m.id === 'Cheque' ? '' : f.transactionId,
                        chequeNumber: m.id === 'Cheque' ? f.chequeNumber : ''
                      }))
                    }}>
                    <Icon name={m.icon} size={18} color={form.paymentMethod === m.id ? '#0d2461' : '#64748b'} />
                    <span className="nb-pay-method-label">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {(form.paymentMethod === 'UPI' || form.paymentMethod === 'Card') && (
              <div style={{ marginBottom: 20 }}>
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>TRANSACTION ID</label>
                <input type="text" className="form-control form-input" style={{ fontWeight: 700 }}
                  placeholder="Enter transaction ID" value={form.transactionId || ''}
                  onChange={e => setForm(f => ({ ...f, transactionId: e.target.value }))} />
              </div>
            )}

            {form.paymentMethod === 'Cheque' && (
              <div style={{ marginBottom: 20 }}>
                <label className="form-label" style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>CHEQUE NUMBER</label>
                <input type="text" className="form-control form-input" style={{ fontWeight: 700 }}
                  placeholder="Enter cheque number" value={form.chequeNumber || ''}
                  onChange={e => setForm(f => ({ ...f, chequeNumber: e.target.value }))} />
              </div>
            )}

            <div style={{ marginTop: 20, borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
              <div style={{ background: '#0d2461', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#fff', fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>Final Collection Summary</span>
                <span style={{ background: '#fff', color: '#0d2461', fontSize: 10, fontWeight: 800, padding: '2px 10px', borderRadius: 20 }}>{pctResult}% PAID</span>
              </div>
              <div style={{ background: '#fff', padding: '20px' }}>
                <div className="nb-summary-flex">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: '#64748b' }}>Subtotal:</span>
                      <span style={{ fontWeight: 700 }}>{fmtINR(effectiveTotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: '#dc2626', fontWeight: 600 }}>Discount:</span>
                      <span style={{ fontWeight: 700, color: '#dc2626' }}>- {fmtINR(form.discountApplied || 0)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ color: '#0d2461', fontWeight: 800 }}>Net Subtotal:</span>
                      <span style={{ fontWeight: 800, color: '#0d2461' }}>{fmtINR(bad)}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: '#16a34a', fontWeight: 600, maxWidth: '65%' }}>GST ({form.manualGstRate || '18'}% on {fmtINR(bad)}):</span>
                      <span style={{ fontWeight: 700, color: '#16a34a' }}>+ {fmtINR(gst)}</span>
                    </div>
                    <div style={{ marginTop: 6, paddingTop: 10, borderTop: '1px dashed #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: '#0d2461' }}>Total Payable:</span>
                        <span style={{ fontSize: 18, fontWeight: 900, color: '#0d2461' }}>{fmtINR(gt)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, flexWrap: 'wrap', gap: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: '#dc2626' }}>Actual Balance Due:</span>
                        <span style={{ fontSize: 22, fontWeight: 900, color: '#dc2626' }}>{fmtINR(bal)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ background: '#f8fafc', padding: '12px 20px', borderTop: '1px solid #e2e8f0' }}>
                <div className="nb-progress-bar-track">
                  <div style={{ height: '100%', borderRadius: 99, width: `${pctResult}%`, background: '#c9a227', transition: 'width .4s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
                  <span>Payment Progress</span>
                  <span>{pctResult}% paid · {fmtINR(paidAmt)} of {fmtINR(gt)}</span>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      <div className="nb-btn-row">
        <button className="btn-secondary d-inline-flex align-items-center gap-2" onClick={onBack}>
          <Icon name="arrowLeft" size={15} color="currentColor" /> Back
        </button>
        <button className="btn-primary d-inline-flex align-items-center gap-2" onClick={next}>
          Next: Review &amp; Confirm <Icon name="arrowRight" size={15} color="#fff" />
        </button>
      </div>
    </div>
  )
}

// ── STEP 4 · Review & Confirm ─────────────────────────────────────────────────
function StepReview({ evType, selPkg, form, onBack, onConfirm, submitting, packagesList, customServices, selectedLawns, editMode }) {
  const pkg = (packagesList || []).find(p => p.name === selPkg)
  const isCustom = selPkg === 'Custom Package'
  const pkgPrice = isCustom ? 0 : (pkg ? parsePrice(pkg.price) : 0)
  const svcsTotal = customServices && customServices.length > 0 ? calcCustomTotal(customServices) : 0
  const showBoth = !isCustom && svcsTotal > 0
  const totalAmt = parseFloat(form.totalAmount || 0)
  const paidAmt = parseFloat(form.paidAmount || 0)
  const baseAmt = parseFloat(form.baseAmount || 0)
  const { gstAmt, baseAfterDiscount, grandTotal } = calculateBilling(
    baseAmt, form.gstBaseAmount, form.manualGstRate, form.discountApplied, form.paidAmount
  )
  const balanceAmt = calcBalance(grandTotal, paidAmt)
  const grandTotalFmt = grandTotal > 0 ? `₹${grandTotal.toLocaleString('en-IN')}` : (isCustom ? 'Custom Quote' : (sanitizePrice(pkg?.price) || '-'))
  const isMulti = form.dateMode === 'multiple'
  const dateDisplay = isMulti
    ? (form.eventDateFrom && form.eventDateTo ? `${fmtDate(form.eventDateFrom)} – ${fmtDate(form.eventDateTo)}` : '-')
    : (fmtDate(form.eventDate) || '-')
  const timeDisplay = form.startTime && form.endTime
    ? `${fmtTime(form.startTime)} – ${fmtTime(form.endTime)}`
    : form.startTime ? fmtTime(form.startTime) : '—'
  const pkgDisplay = isCustom && customServices?.length > 0
    ? `Custom (${customServices.length} service${customServices.length !== 1 ? 's' : ''})`
    : showBoth ? `${selPkg} + ${customServices.length} extra service${customServices.length !== 1 ? 's' : ''}` : (selPkg || '—')

  // ── CHANGE 2: Removed ['Lawn(s)', ...] entry from rows ──
  const rows = [
    ['Event Type', evType || '—'],
    ['Package', pkgDisplay],
    ['Client', form.clientName || '—'],
    ['Phone', form.phone || '—'],
    ...(form.altPhone ? [['Alt. Number', form.altPhone]] : []),
    ['Email', form.email || '—'],
    [isMulti ? 'Event Dates' : 'Date', dateDisplay],
    ['Time', timeDisplay],
    ['Guests', form.guests ? `${form.guests} guests` : '—'],
    ['Payment Method', form.paymentMethod || 'Cash'],
    ...(form.paymentMethod === 'UPI' || form.paymentMethod === 'Card' ? [['Transaction ID', form.transactionId || '—']] : []),
    ...(form.paymentMethod === 'Cheque' ? [['Cheque Number', form.chequeNumber || '—']] : []),
  ]

  return (
    <div>
      <div style={{ background: '#f5f0e0', borderRadius: 14, padding: '20px 20px', marginBottom: 20, border: '1px solid var(--border)' }}>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, marginBottom: 16 }}>Booking Summary</div>
        <div className="nb-review-grid">
          {rows.map(([k, v]) => (
            <div key={k}>
              <div className="form-label">{k}</div>
              <div style={{ fontWeight: 700, fontSize: 14, wordBreak: 'break-word' }}>{v}</div>
            </div>
          ))}
        </div>
        {form.notes && (
          <div style={{ marginTop: 14 }}>
            <div className="form-label">Special Requests</div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{form.notes}</div>
          </div>
        )}
        {form.aadhaarFileName && (
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="form-label" style={{ margin: 0 }}>Aadhaar</div>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#16a34a', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 20, padding: '2px 10px', display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
              {form.aadhaarFileName}
              {form.aadhaarUrl && (
                <button
                  type="button"
                  style={{ color: '#0d2461', marginLeft: 4, display: 'inline-flex', alignItems: 'center', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  onClick={e => {
                    e.stopPropagation()
                    const isImage = /\.(jpg|jpeg|png)$/i.test(form.aadhaarFileName || '')
                    const url = isImage
                      ? form.aadhaarUrl
                      : `https://docs.google.com/viewer?url=${encodeURIComponent(form.aadhaarUrl)}&embedded=false`
                    window.open(url, '_blank')
                  }}
                >
                  <Icon name="externalLink" size={10} color="#0d2461" />
                </button>
              )}
            </span>
          </div>
        )}
        <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#0d2461', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Financial Breakdown</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: '#fff', padding: '12px 16px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: '#64748b' }}>Subtotal:</span>
              <span style={{ fontWeight: 700 }}>{fmtINR(baseAmt)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: '#dc2626' }}>Discount:</span>
              <span style={{ fontWeight: 700, color: '#dc2626' }}>- {fmtINR(form.discountApplied || 0)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderTop: '1px dashed #f1f5f9', borderBottom: '1px dashed #f1f5f9' }}>
              <span style={{ color: '#0d2461', fontWeight: 800 }}>Net Subtotal:</span>
              <span style={{ fontWeight: 800, color: '#0d2461' }}>{fmtINR(baseAfterDiscount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: '#16a34a' }}>GST ({form.manualGstRate || '18'}% on {fmtINR(form.gstBaseAmount || 0)}):</span>
              <span style={{ fontWeight: 700, color: '#16a34a' }}>+ {fmtINR(gstAmt)}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, paddingTop: 14, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontWeight: 700 }}>Total Payable</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, color: '#c9a227' }}>{grandTotalFmt}</div>
        </div>
      </div>

      {totalAmt > 0 && (() => {
        const pStat = paymentStatus(totalAmt, paidAmt)
        const pct = Math.min(100, Math.round((paidAmt / totalAmt) * 100))
        return (
          <div style={{ background: 'linear-gradient(135deg,#f5f0e0,#fffbf0)', border: '1.5px solid #c9a22740', borderRadius: 14, padding: 20, marginBottom: 20 }}>
            <div style={{ fontWeight: 800, fontSize: 13, color: '#0d2461', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="wallet" size={14} color="#c9a227" /> Payment Summary
              </div>
              {pStat && <span style={{ fontSize: 11, fontWeight: 700, color: pStat.color, background: pStat.bg, padding: '3px 10px', borderRadius: 20, border: `1px solid ${pStat.color}30` }}>{pStat.label}</span>}
            </div>
            <div className="nb-psum-grid">
              {[
                { label: 'Total Amount', value: fmtINR(totalAmt), color: '#0d2461', size: 22 },
                { label: 'Paid Amount', value: fmtINR(paidAmt), color: '#16a34a', size: 20 },
                { label: 'Balance Due', value: fmtINR(balanceAmt), color: balanceAmt > 0 ? '#dc2626' : '#16a34a', size: 20 },
              ].map(({ label, value, color, size }) => (
                <div key={label} style={{ background: '#fff', borderRadius: 10, padding: '10px 14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 3 }}>{label}</div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: size, color, fontWeight: 700 }}>{value}</div>
                </div>
              ))}
            </div>
            <div className="nb-progress-bar-track" style={{ marginTop: 16 }}>
              <div style={{ height: '100%', borderRadius: 99, width: `${pct}%`, background: pct === 100 ? 'linear-gradient(90deg,#16a34a,#4ade80)' : 'linear-gradient(90deg,#c9a227,#f0c950)', transition: 'width .4s ease' }} />
            </div>
          </div>
        )
      })()}

      <div className="nb-btn-row">
        <button className="btn-secondary d-inline-flex align-items-center gap-2" onClick={onBack}>
          <Icon name="arrowLeft" size={15} color="currentColor" /> Back
        </button>
        <button className="btn-primary d-inline-flex align-items-center gap-2" onClick={onConfirm} disabled={submitting}>
          {submitting ? <div className="spinner-border spinner-border-sm" role="status" /> : <Icon name="check" size={15} color="#fff" />}
          {submitting ? (editMode ? 'Saving...' : 'Confirming...') : (editMode ? 'Save Changes' : 'Confirm Booking')}
        </button>
      </div>
    </div>
  )
}

// ── Main NewBooking Page ───────────────────────────────────────────────────────
export default function NewBooking() {
  const navigate = useNavigate()
  const { isOnline, addToQueue } = useSync()
  const location = useLocation()

  const [packagesList, setPackagesList] = useState(() => {
    const cached = localStorage.getItem('zootopia_packages_cache')
    if (cached) {
      try {
        return JSON.parse(cached)
      } catch (e) {
        return []
      }
    }
    return []
  })
  const [allBookings, setAllBookings] = useState([])
  const [clients, setClients] = useState([])
  const [availState, setAvailState] = useState({ status: 'idle', message: '' })

  const returningData = useMemo(() => {
    const raw = sessionStorage.getItem('nb_returning_from_services')
    if (raw) {
      try {
        return JSON.parse(raw)
      } catch (e) { /* ignore */ }
    }
    // Fallback to location state if available
    if (location.state?.customServices) {
      return location.state
    }
    return null
  }, [location.state])

  useEffect(() => {
    if (returningData) {
      sessionStorage.removeItem('nb_returning_from_services')
    }
  }, [returningData])

  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState(returningData ? 3 : 1)
  const [maxReached, setMaxReached] = useState(returningData ? 3 : 1)
  const [wizForm, setWizForm] = useState(returningData?.wizState?.wizForm || { gstNumber: '', paymentMethod: 'Cash' })
  const [evType, setEvType] = useState(returningData?.evType || '')
  const [selPkg, setSelPkg] = useState(returningData?.selectedPackage || '')
  const [wizErrors, setWizErrors] = useState({})
  const [customServices, setCustomServices] = useState(returningData?.customServices || [])
  const [selectedLawns, setSelectedLawns] = useState(returningData?.wizState?.selectedLawns || [])
  const [pendingDraft, setPendingDraft] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [editBookingId, setEditBookingId] = useState(null)
  const [originalState, setOriginalState] = useState(null)
  const [rawBooking, setRawBooking] = useState(null)
  const [showSaveWarning, setShowSaveWarning] = useState(false)

  // ── Auto-save draft ───────────────────────────────────────────────────────
  const draftSaveRef = useRef(null)
  useEffect(() => {
    clearTimeout(draftSaveRef.current)
    draftSaveRef.current = setTimeout(() => {
      const hasData = wizForm.clientName || wizForm.phone || evType || selPkg || customServices.length > 0
      if (hasData) {
        saveDraft({ wizForm, evType, selPkg, customServices, selectedLawns, step, maxReached })
      }
    }, 600)
    return () => clearTimeout(draftSaveRef.current)
  }, [wizForm, evType, selPkg, customServices, selectedLawns, step, maxReached])

  useEffect(() => { setMaxReached(prev => Math.max(prev, step)) }, [step])

  const handleStepClick = (targetStep) => {
    if (targetStep <= maxReached) { setWizErrors({}); setStep(targetStep) }
  }

  const applyDraft = (draft) => {
    setWizForm(draft.wizForm || { gstNumber: '', paymentMethod: 'Cash' })
    setEvType(draft.evType || '')
    setSelPkg(draft.selPkg || '')
    setCustomServices(draft.customServices || [])
    setSelectedLawns(draft.selectedLawns || [])
    if (draft.step) setStep(draft.step)
    if (draft.maxReached) setMaxReached(draft.maxReached)
    setPendingDraft(null)
    toast.success('Draft restored!', { duration: 3000 })
  }

  const discardDraft = () => {
    clearDraft()
    setPendingDraft(null)
  }

  const fetchPackages = useCallback(async () => {
    try {
      const { data } = await api.get('/packages')
      const pkgs = data.map(p => ({
        icon: TIER_ICON_MAP[p.tier] || 'silver',
        iconColor: TIER_COLOR_MAP[p.tier] || '#6b7280',
        name: p.name, price: p.price,
        rawPrice: parseInt((p.price || '0').replace(/[^0-9]/g, ''), 10),
        desc: p.desc, accent: TIER_COLOR_MAP[p.tier] || '#6b7280',
      }))
      const full = [...pkgs, { icon: 'custom', iconColor: '#c9a227', name: 'Custom Package', price: 'Quote', rawPrice: 0, desc: 'Tailored services, flexible crew & pricing', accent: '#c9a227' }]
      setPackagesList(full)
      localStorage.setItem('zootopia_packages_cache', JSON.stringify(full))
      return full
    } catch (err) {
      console.error('Failed to load packages:', err)
      const cached = localStorage.getItem('zootopia_packages_cache')
      if (cached) {
        const full = JSON.parse(cached)
        setPackagesList(full)
        return full
      }
      toast.error('Failed to load packages')
      return []
    }
  }, [])

  const initializedRef = useRef(false)

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [bookingsRes, clientsRes] = await Promise.all([api.get('/bookings'), api.get('/clients')])
        setAllBookings(bookingsRes.data || [])
        setClients(clientsRes.data || [])
      } catch (err) { console.error('Failed to pre-fetch data:', err) }
    }
    loadAll()
  }, [])

  const toastFiredRef = useRef(false)
  useEffect(() => {
    if (returningData && returningData.customServices && !toastFiredRef.current) {
      toastFiredRef.current = true
      const count = returningData.customServices.length
      toast.success(`${count} service${count !== 1 ? 's' : ''} selected! Proceeding to payment.`, { id: 'service-confirm-toast' })
    }
  }, [returningData])

  useEffect(() => {
    // 2. Pre-filled from calendar
    if (location.state?.date) {
      const s24 = to24h(location.state.startTime)
      const e24 = to24h(location.state.endTime)
      setWizForm(prev => ({ ...prev, eventDate: location.state.date, startTime: s24, endTime: e24 }))
      setStep(1)
      toast.success('Date and time pre-filled! Please enter client details.', { duration: 4000 })
      navigate(location.pathname, { replace: true, state: {} })
      clearDraft()
      fetchPackages()
      return
    }

    // 3. Edit Existing Booking
    if (location.state?.editBooking && !initializedRef.current) {
      const b = location.state.editBooking
      initializedRef.current = true
      setEditMode(true)
      setEditBookingId(b._id)

      let parsedPkg = b.pkg || ''
      if (parsedPkg.startsWith('Custom')) {
        parsedPkg = 'Custom Package'
      } else if (parsedPkg.includes(' + extras')) {
        parsedPkg = parsedPkg.split(' + extras')[0]
      }
      setSelPkg(parsedPkg)
      setCustomServices(b.customServices || [])
      setSelectedLawns(b.lawns || [])
      setEvType(b.etype || '')

      const initWizForm = {
        clientName: b.client || '',
        phone: b.phone || '',
        altPhone: b.altPhone || '',
        email: b.email || '',
        aadhaarNumber: b.aadhaarNumber || '',
        dateMode: b.dateMode || 'single',
        eventDate: b.dateMode === 'multiple' ? '' : unformatDate((b.date || '').split(' – ')[0]),
        eventDateFrom: b.eventDateFrom || '',
        eventDateTo: b.eventDateTo || '',
        startTime: b.time ? to24h(b.time) : '',
        endTime: b.endTime ? to24h(b.endTime) : '',
        guests: b.guests ? String(b.guests).replace(/[^0-9]/g, '') : '',
        notes: b.notes || '',
        aadhaarFileName: b.aadhaarFileName || '',
        aadhaarUrl: b.aadhaarUrl || '',
        totalAmount: b.totalAmount || '',
        paidAmount: b.paidAmount || '',
        balanceAmount: b.balanceAmount || '',
        discountApplied: b.discountApplied || 0,
        gstBaseAmount: b.gstBaseAmount || 0,
        manualGstRate: b.manualGstRate || '18',
        gstNumber: b.gstNumber || '',
        paymentMethod: b.paymentMethod || 'Cash',
        taxMode: b.taxMode || 'exclusive',
        transactionId: b.transactionId || '',
        chequeNumber: b.chequeNumber || '',
      }

      setWizForm(initWizForm)
      setRawBooking(b)

      setOriginalState({
        wizForm: initWizForm,
        evType: b.etype || '',
        selPkg: parsedPkg,
        customServices: b.customServices || [],
        selectedLawns: b.lawns || []
      })

      setStep(1)
      setMaxReached(4)

      navigate(location.pathname, { replace: true, state: {} })
      clearDraft()
      fetchPackages()
      return
    }

    // 4. Check for saved draft
    const draft = loadDraft()
    if (draft && (draft.wizForm?.clientName || draft.wizForm?.phone || draft.evType || draft.selPkg)) {
      setPendingDraft(draft)
    }

    fetchPackages()
  }, [fetchPackages, location, navigate])

  // ── CHANGE 1: Availability check updated to handle multiple dates ──────────
  useEffect(() => {
    const { eventDate, startTime, endTime, dateMode, eventDateFrom, eventDateTo } = wizForm
    const isMulti = dateMode === 'multiple'

    if (isMulti) {
      // Need both dates selected to check
      if (!eventDateFrom || !eventDateTo) {
        setAvailState({ status: 'idle', message: '' })
        return
      }

      // Collect all bookings whose formatted date falls within [eventDateFrom, eventDateTo]
      const from = new Date(eventDateFrom)
      const to = new Date(eventDateTo)

      const overlappingBookings = allBookings.filter(b => {
        if (b.status === 'cancelled') return false
        // b.date is stored as formatted string like "Jan 5, 2025" or a range "Jan 5, 2025 – Jan 7, 2025"
        // Try to parse the start date of the booking
        const bookingDateStr = (b.date || '').split(' – ')[0].trim()
        const bookingDate = new Date(bookingDateStr)
        if (isNaN(bookingDate.getTime())) return false
        // Check if booking date falls within our range
        return bookingDate >= from && bookingDate <= to
      })

      if (overlappingBookings.length > 0) {
        const conflictDates = [...new Set(overlappingBookings.map(b => (b.date || '').split(' – ')[0].trim()))].join(', ')
        setAvailState({
          status: 'conflict',
          message: `${overlappingBookings.length} booking${overlappingBookings.length !== 1 ? 's' : ''} already exist in this date range (${conflictDates}).`
        })
      } else {
        setAvailState({ status: 'available', message: `Date range is available! 🎉 (${Math.round((to - from) / 86400000) + 1} days)` })
      }
      return
    }

    // Single date logic (unchanged)
    if (!eventDate) { setAvailState({ status: 'idle', message: '' }); return }
    const formattedDate = fmtDate(eventDate)
    const dayBookings = allBookings.filter(b => b.date === formattedDate && b.status !== 'cancelled')
    if (!startTime || !endTime) {
      if (dayBookings.length > 0) {
        setAvailState({ status: 'warning', message: `${dayBookings.length} event${dayBookings.length !== 1 ? 's' : ''} already on this day. Pick a time to check for overlap.` })
      } else {
        setAvailState({ status: 'idle', message: '' })
      }
      return
    }
    const qStart = parseTimeNum(fmtTime(startTime))
    const qEnd = parseTimeNum(fmtTime(endTime), true)
    const conflict = dayBookings.find(b => {
      const bStart = parseTimeNum(b.time)
      const bEnd = b.endTime ? parseTimeNum(b.endTime, true) : bStart + 2
      return qStart < bEnd && qEnd > bStart
    })
    if (conflict) {
      setAvailState({ status: 'conflict', message: `Conflict detected! This day already has a booking from ${conflict.time} to ${conflict.endTime || '—'}.` })
    } else {
      setAvailState({ status: 'available', message: 'Slot is available! 🎉' })
    }
  }, [wizForm.eventDate, wizForm.startTime, wizForm.endTime, wizForm.dateMode, wizForm.eventDateFrom, wizForm.eventDateTo, allBookings])

  const getDiffs = useCallback(() => {
    if (!originalState) return []
    const changes = []

    const isDifferent = (a, b) => {
      if (typeof a === 'number' || typeof b === 'number') {
        return Math.abs(Number(a || 0) - Number(b || 0)) >= 1
      }
      return String(a || '').trim() !== String(b || '').trim()
    }

    if (originalState.evType !== evType) changes.push({ label: 'Event Type', old: originalState.evType, new: evType })
    if (originalState.selPkg !== selPkg) changes.push({ label: 'Package', old: originalState.selPkg, new: selPkg })

    const wizKeys = [
      { key: 'clientName', label: 'Client Name' },
      { key: 'phone', label: 'Phone' },
      { key: 'altPhone', label: 'Alt Phone' },
      { key: 'email', label: 'Email' },
      { key: 'aadhaarNumber', label: 'Aadhaar Number' },
      { key: 'eventDate', label: 'Event Date', isDate: true },
      { key: 'startTime', label: 'Start Time' },
      { key: 'totalAmount', label: 'Total Amount', isPrice: true },
      { key: 'paidAmount', label: 'Paid Amount', isPrice: true },
      { key: 'gstBaseAmount', label: 'GST Base', isPrice: true },
      { key: 'manualGstRate', label: 'GST Rate' },
      { key: 'notes', label: 'Notes' }
    ]

    wizKeys.forEach(({ key, label, isPrice, isDate }) => {
      let v1 = originalState.wizForm[key]
      let v2 = wizForm[key]

      if (isDate) {
        v1 = unformatDate(v1)
        v2 = unformatDate(v2)
      }

      if (isPrice ? isDifferent(v1, v2) : (String(v1 || '').trim() !== String(v2 || '').trim())) {
        changes.push({ label, old: v1, new: v2 })
      }
    })

    if (JSON.stringify(originalState.selectedLawns) !== JSON.stringify(selectedLawns)) {
      changes.push({ label: 'Lawns', old: originalState.selectedLawns.join(', '), new: selectedLawns.join(', ') })
    }

    return changes
  }, [originalState, wizForm, evType, selPkg, selectedLawns])

  const hasChanges = useCallback(() => getDiffs().length > 0, [getDiffs])

  useEffect(() => {
    if (!editMode) return
    const handleBeforeUnload = (e) => {
      if (hasChanges()) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [editMode, hasChanges])

  const handleRevert = () => {
    if (!originalState) return
    if (!window.confirm('Are you sure you want to revert all changes?')) return
    setWizForm(originalState.wizForm)
    setEvType(originalState.evType)
    setSelPkg(originalState.selPkg)
    setCustomServices(originalState.customServices)
    setSelectedLawns(originalState.selectedLawns)
    toast.success('Reverted to original booking data')
  }

  const handleResetStep = () => {
    if (!originalState) return
    if (step === 1) {
      setWizForm(prev => ({
        ...prev,
        clientName: originalState.wizForm.clientName,
        phone: originalState.wizForm.phone,
        altPhone: originalState.wizForm.altPhone,
        email: originalState.wizForm.email,
        aadhaarNumber: originalState.wizForm.aadhaarNumber,
        dateMode: originalState.wizForm.dateMode,
        eventDate: originalState.wizForm.eventDate,
        eventDateFrom: originalState.wizForm.eventDateFrom,
        eventDateTo: originalState.wizForm.eventDateTo,
        startTime: originalState.wizForm.startTime,
        endTime: originalState.wizForm.endTime,
        guests: originalState.wizForm.guests,
        aadhaarFileName: originalState.wizForm.aadhaarFileName,
        aadhaarUrl: originalState.wizForm.aadhaarUrl
      }))
    } else if (step === 2) {
      setEvType(originalState.evType)
      setSelPkg(originalState.selPkg)
      setCustomServices(originalState.customServices)
      setSelectedLawns(originalState.selectedLawns)
      setWizForm(prev => ({ ...prev, notes: originalState.wizForm.notes }))
    } else if (step === 3) {
      setWizForm(prev => ({
        ...prev,
        totalAmount: originalState.wizForm.totalAmount,
        paidAmount: originalState.wizForm.paidAmount,
        balanceAmount: originalState.wizForm.balanceAmount,
        discountApplied: originalState.wizForm.discountApplied,
        gstBaseAmount: originalState.wizForm.gstBaseAmount,
        manualGstRate: originalState.wizForm.manualGstRate,
        gstNumber: originalState.wizForm.gstNumber,
        paymentMethod: originalState.wizForm.paymentMethod,
        transactionId: originalState.wizForm.transactionId,
        chequeNumber: originalState.wizForm.chequeNumber
      }))
    }
    toast.success(`Reset Step ${step} data`)
  }

  const handlePickServices = () =>
    navigate('/services', { state: { selectMode: true, wizState: { evType, wizForm }, customServices } })

  const handleCustomizePackage = (pkgName, pkgObj) =>
    navigate('/services', { state: { selectMode: true, selectedPackage: pkgName, selectedPackageObj: pkgObj, wizState: { evType, wizForm }, customServices } })

  const handleConfirmClick = () => {
    if (editMode && hasChanges()) {
      setShowSaveWarning(true)
    } else {
      confirmBooking()
    }
  }

  const confirmBooking = async () => {
    if (submitting) return
    if (availState.status === 'conflict') {
      toast.error('Cannot proceed with a conflicting slot. Please check the calendar.')
      return
    }

    const pkg = (packagesList || []).find(p => p.name === selPkg)
    const isCustom = selPkg === 'Custom Package'
    const pkgPrice = isCustom ? 0 : (pkg ? parsePrice(pkg.price) : 0)
    const svcsTotal = customServices && customServices.length > 0 ? calcCustomTotal(customServices) : 0
    const autoTotal = isCustom ? svcsTotal : pkgPrice + svcsTotal
    const effectiveTotal = (wizForm.totalAmount && parseFloat(wizForm.totalAmount) > 0) ? parseFloat(wizForm.totalAmount) : autoTotal

    const { grandTotal: calcGrandTotal, balance: calcBalanceAmt } = calculateBilling(
      effectiveTotal, wizForm.gstBaseAmount, wizForm.manualGstRate, wizForm.discountApplied, wizForm.paidAmount
    )

    const totalAmt = effectiveTotal
    const paidAmt = parseFloat(wizForm.paidAmount || 0)
    const balanceAmt = calcBalanceAmt
    const finalPayableAmt = calcGrandTotal
    const grandTotalFmt = finalPayableAmt > 0 ? `₹${finalPayableAmt.toLocaleString('en-IN')}` : 'Custom Quote'

    const notesWithServices = isCustom && customServices.length > 0
      ? `[Custom Services: ${customServices.map(s => s.name).join(', ')}]${wizForm.notes ? '\n' + wizForm.notes : ''}`
      : customServices.length > 0
        ? `[Extra Services: ${customServices.map(s => s.name).join(', ')}]${wizForm.notes ? '\n' + wizForm.notes : ''}`
        : wizForm.notes || ''

    const isMulti = wizForm.dateMode === 'multiple'
    const dateDisplay = isMulti
      ? (wizForm.eventDateFrom && wizForm.eventDateTo ? `${fmtDate(wizForm.eventDateFrom)} – ${fmtDate(wizForm.eventDateTo)}` : '')
      : fmtDate(wizForm.eventDate)

    const pkgLabel = isCustom
      ? `Custom (${customServices.map(s => s.name).join(', ')})`
      : customServices.length > 0 ? `${selPkg} + extras: ${customServices.map(s => s.name).join(', ')}` : selPkg

    const updatedData = {
      client: wizForm.clientName,
      phone: wizForm.phone,
      altPhone: wizForm.altPhone || '',
      email: wizForm.email,
      aadhaarNumber: wizForm.aadhaarNumber,
      pkg: pkgLabel,
      etype: evType,
      venue: wizForm.venue,
      lawns: selectedLawns,
      dateMode: wizForm.dateMode || 'single',
      date: isMulti ? dateDisplay : fmtDate(wizForm.eventDate),
      eventDateFrom: isMulti ? wizForm.eventDateFrom : '',
      eventDateTo: isMulti ? wizForm.eventDateTo : '',
      time: wizForm.startTime ? fmtTime(wizForm.startTime) : '',
      endTime: wizForm.endTime ? fmtTime(wizForm.endTime) : '',
      crew: wizForm.crew || CREWS[0],
      amount: grandTotalFmt,
      guests: wizForm.guests || '',
      notes: notesWithServices,
      aadhaarFileName: wizForm.aadhaarFileName || '',
      aadhaarUrl: wizForm.aadhaarUrl || '',
      customServices: customServices,
      totalAmount: totalAmt > 0 ? totalAmt.toString() : '',
      paidAmount: paidAmt > 0 ? paidAmt.toString() : '',
      balanceAmount: balanceAmt.toString(),
      finalPayableAmount: finalPayableAmt,
      discountApplied: parseFloat(wizForm.discountApplied || 0),
      gstBaseAmount: parseFloat(wizForm.gstBaseAmount || 0),
      manualGstRate: String(wizForm.manualGstRate || '18'),
      gstNumber: wizForm.gstNumber || '',
      paymentMethod: wizForm.paymentMethod || 'Cash',
      transactionId: wizForm.transactionId || '',
      chequeNumber: wizForm.chequeNumber || '',
      shouldGenerateInvoices: true,
    }

    try {
      setSubmitting(true)
      if (editMode && editBookingId) {
        const diff = {}
        Object.keys(updatedData).forEach(key => {
          const newVal = updatedData[key]
          const oldVal = rawBooking[key]
          if (Array.isArray(newVal)) {
            if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) diff[key] = newVal
          } else {
            if (String(newVal || '') !== String(oldVal || '')) diff[key] = newVal
          }
        })

        if (Object.keys(diff).length === 0) {
          toast('No significant changes detected.')
        } else {
          if (!isOnline) {
            toast.error('Offline update not supported. Please connect to internet to edit bookings.')
            setSubmitting(false)
            return
          }
          await api.put(`/bookings/${editBookingId}`, diff)
          toast.success('Booking updated successfully!')
        }
      } else if (!editMode) {
        if (!isOnline || !navigator.onLine) {
          addToQueue(`Booking for ${wizForm.clientName}`, '/bookings', updatedData)
          toast.success('Offline: Booking saved to local vault. Will sync when online.')
        } else {
          await api.post('/bookings', updatedData)
          toast.success(`Booking created for ${wizForm.clientName}!`)
        }
      } else {
        throw new Error('Missing Booking ID for Update.')
      }

      clearDraft()
      clearSession()

      setStep(1); setMaxReached(1); setEvType(''); setSelPkg('')
      setWizForm({ gstNumber: '', paymentMethod: 'Cash' }); setWizErrors({}); setCustomServices([]); setSelectedLawns([])
      setEditMode(false); setEditBookingId(null)

      navigate('/bookings')
    } catch (error) {
      toast.error(`${editMode ? 'Update' : 'Create'} failed: ${error.response?.data?.message || error.message}`)
    } finally {
      setSubmitting(false)
      setShowSaveWarning(false)
    }
  }

  const renderChangesSummary = () => {
    const diffs = getDiffs()
    if (diffs.length === 0) return <div style={{ fontSize: 13, color: '#6b7280' }}>No significant fields changed.</div>
    return (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e5e7eb', textAlign: 'left' }}>
              <th style={{ padding: '8px 4px', color: '#6b7280', fontWeight: 600 }}>Field Name</th>
              <th style={{ padding: '8px 4px', color: '#6b7280', fontWeight: 600 }}>Previous</th>
              <th style={{ padding: '8px 4px', color: '#6b7280', fontWeight: 600 }}>Updated</th>
            </tr>
          </thead>
          <tbody>
            {diffs.map((d, i) => (
              <tr key={i} style={{ borderBottom: i === diffs.length - 1 ? 'none' : '1px solid #f3f4f6' }}>
                <td style={{ padding: '10px 4px', fontWeight: 700, color: '#374151' }}>{d.label}</td>
                <td style={{ padding: '10px 4px', color: '#ef4444' }}>{String(d.old || '—')}</td>
                <td style={{ padding: '10px 4px', color: '#10b981', fontWeight: 700 }}>{String(d.new || '—')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="page-wrap">
      {editMode && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", color: '#0d2461', margin: 0, fontSize: 24, fontWeight: 700 }}>Edit Booking</h2>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleResetStep}
              style={{ padding: '7px 16px', borderRadius: 10, border: '1.5px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 800, color: '#374151', cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = '#d1d5db' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e5e7eb' }}>
              Reset Step {step}
            </button>
            <button onClick={handleRevert}
              style={{ padding: '7px 16px', borderRadius: 10, border: '1.5px solid #fca5a5', background: '#fef2f2', fontSize: 13, fontWeight: 800, color: '#dc2626', cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.borderColor = '#ef4444' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#fca5a5' }}>
              Revert to Original
            </button>
          </div>
        </div>
      )}

      <div className="card fade-up nb-card" style={{ position: 'relative' }}>
        <StepIndicator step={step} maxReached={maxReached} onStepClick={handleStepClick} isEditMode={editMode} />

        {pendingDraft && step === 1 && !returningData && (
          <DraftRestoreBanner
            draft={pendingDraft}
            onRestore={() => applyDraft(pendingDraft)}
            onDiscard={discardDraft}
          />
        )}

        {step === 1 && (
          <StepClientDetails
            form={wizForm} setForm={setWizForm}
            onNext={() => setStep(2)}
            errors={wizErrors} setErrors={setWizErrors}
            availState={availState}
            clientsList={clients}
            isOnline={isOnline}
          />
        )}
        {step === 2 && (
          <StepEventPackage
            evType={evType} setEvType={setEvType}
            selPkg={selPkg} setSelPkg={setSelPkg}
            selectedLawns={selectedLawns} setSelectedLawns={setSelectedLawns}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            onPickServices={handlePickServices}
            onCustomizePackage={handleCustomizePackage}
            errors={wizErrors} setErrors={setWizErrors}
            form={wizForm} setForm={setWizForm}
            packagesList={packagesList}
          />
        )}
        {step === 3 && (
          <StepPayment
            form={wizForm} setForm={setWizForm}
            onBack={() => setStep(2)}
            onNext={() => setStep(4)}
            errors={wizErrors} setErrors={setWizErrors}
            selPkg={selPkg}
            packagesList={packagesList}
            customServices={customServices}
          />
        )}
        {step === 4 && (
          <StepReview
            evType={evType} selPkg={selPkg} form={wizForm}
            onBack={() => setStep(3)} onConfirm={handleConfirmClick}
            submitting={submitting} packagesList={packagesList}
            customServices={customServices}
            selectedLawns={selectedLawns}
            editMode={editMode}
          />
        )}
      </div>

      {showSaveWarning && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowSaveWarning(false)}>
          <div style={{ background: '#fff', padding: 24, borderRadius: 16, width: '90%', maxWidth: 450, boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Icon name="checkStep" size={24} color="#0d2461" />
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0d2461', marginBottom: 8, fontFamily: "'Playfair Display',serif" }}>Save Changes?</div>
            <div style={{ fontSize: 14, color: '#4b5563', marginBottom: 16 }}>You are about to update this booking. Please review the key changes below:</div>
            <div style={{ background: '#f9fafb', borderRadius: 12, padding: '14px 16px', marginBottom: 12, border: '1px solid #e5e7eb', maxHeight: 200, overflowY: 'auto' }}>
              {renderChangesSummary()}
            </div>
            {rawBooking?.isInvoiceLocked && (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 12px', marginBottom: 20, display: 'flex', alignItems: 'start', gap: 8 }}>
                <Icon name="fileCheck" size={14} color="#166534" />
                <div style={{ fontSize: 11, color: '#166534', fontWeight: 600, lineHeight: 1.4 }}>
                  Audit Notice: This update will overwrite current values on Invoice #{rawBooking.referenceGroupId || 'N/A'} and recalculate all totals.
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff', fontWeight: 600, color: '#374151', cursor: 'pointer' }}
                onClick={() => setShowSaveWarning(false)}>
                Cancel
              </button>
              <button
                style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#0d2461', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
                onClick={() => { setShowSaveWarning(false); confirmBooking() }}>
                <Icon name="check" size={13} color="#fff" /> Confirm Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}