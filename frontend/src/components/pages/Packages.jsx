import { useState, useEffect } from 'react'
import api from '../../api/axios'
import { Modal } from '../ui'
import toast from 'react-hot-toast'

// ── SVG Icon Library ──────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    leaf:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>,
    utensils: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>,
    pencil:   <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    check:    <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="20 6 9 17 4 12"/></svg>,
    plus:     <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    trash:    <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    star:     <svg viewBox="0 0 24 24" style={{ fill: color, stroke: 'none' }} width={size} height={size}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    alertTriangle: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    refresh:  <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
    arrowRight: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    arrowLeft:  <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    search:   <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    tag:      <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
  }
  return icons[name] || null
}

// ── Constants ─────────────────────────────────────────────────────────────────
const PKG_META = {
  'Lawn': {
    icon: 'leaf', accent: '#2D6B46',
    bg: 'linear-gradient(135deg, #eafaf0 0%, #f5fff8 100%)',
    border: '#2D6B4630', iconBg: '#e0f4e8', tagBg: '#d1fae5', tagColor: '#065f46',
    desc: 'Complete lawn setup & décor for your outdoor event.', badge: 'Outdoor Only', featured: false,
  },
  'Lawn & Catering': {
    icon: 'utensils', accent: '#c9a227',
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fffdf5 100%)',
    border: '#c9a22730', iconBg: '#fef3c7', tagBg: '#fde68a', tagColor: '#92400e',
    desc: 'Full lawn experience plus premium catering & dining.', badge: 'Most Popular', featured: true,
  },
}

const getMeta = (name) => PKG_META[name] || {
  icon: 'leaf', accent: '#2D6B46',
  bg: 'linear-gradient(135deg, #eafaf0 0%, #f5fff8 100%)',
  border: '#2D6B4630', iconBg: '#e0f4e8', tagBg: '#d1fae5', tagColor: '#065f46',
  desc: `${name} event package.`, badge: 'Custom', featured: false,
}

const FALLBACK_FEATURES = {
  'Lawn': ['Lawn mowing & edging', 'Floral arch setup', 'String light canopy', 'Post-event cleanup', 'Crew on-site support'],
  'Lawn & Catering': ['Everything in Lawn', 'Full catering setup', 'Buffet / plated service', 'Crockery & linen', 'Dedicated catering crew'],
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

// ── Step Indicator ────────────────────────────────────────────────────────────
function StepIndicator({ step, accent, steps }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
      {steps.map((label, i) => {
        const idx = i + 1
        const active = step === idx
        const done = step > idx
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 800, transition: 'all 0.2s',
                background: done || active ? accent : '#e5e7eb',
                color: done || active ? '#fff' : '#9ca3af',
                boxShadow: active ? `0 0 0 3px ${accent}30` : 'none',
              }}>
                {done ? <Icon name="check" size={13} color="#fff" /> : idx}
              </div>
              <span style={{ fontSize: 12.5, fontWeight: active || done ? 700 : 500, color: active || done ? '#0d1f14' : '#9ca3af', whiteSpace: 'nowrap' }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, margin: '0 12px', background: done ? accent : '#e5e7eb', transition: 'background 0.3s', minWidth: 24 }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Service Picker (shared between Add & Edit) ────────────────────────────────
function ServicePicker({ selectedIds, onChange, accent }) {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    api.get('/services')
      .then(({ data }) => setServices(data))
      .catch(() => toast.error('Failed to load services'))
      .finally(() => setLoading(false))
  }, [])

  const categories = ['All', ...Array.from(new Set(services.map(s => s.category || s.cat || 'General').filter(Boolean)))]

  const filtered = services.filter(s => {
    const cat = s.category || s.cat || 'General'
    const matchCat = activeCategory === 'All' || cat === activeCategory
    const matchSearch = !search || s.name?.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const toggle = (id) => onChange(selectedIds.includes(id) ? selectedIds.filter(x => x !== id) : [...selectedIds, id])

  const toggleAll = () => {
    const filteredIds = filtered.map(s => s._id || s.id)
    if (filteredIds.every(id => selectedIds.includes(id))) {
      onChange(selectedIds.filter(id => !filteredIds.includes(id)))
    } else {
      onChange([...new Set([...selectedIds, ...filteredIds])])
    }
  }

  const allFilteredSelected = filtered.length > 0 && filtered.every(s => selectedIds.includes(s._id || s.id))

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '32px 0', color: '#9ca3af', fontSize: 13 }}>Loading services…</div>
  )

  if (services.length === 0) return (
    <div style={{ textAlign: 'center', padding: '32px 20px', background: '#f9fafb', borderRadius: 12, border: '1px dashed #d1d5db' }}>
      <div style={{ fontSize: 26, marginBottom: 8, opacity: 0.3 }}>🔧</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>No services found</div>
      <div style={{ fontSize: 12, color: '#9ca3af' }}>Add services from the Services page first.</div>
    </div>
  )

  return (
    <div>
      {/* Search + Select All */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <Icon name="search" size={13} color="#9ca3af" />
          </span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search services…"
            style={{ width: '100%', paddingLeft: 32, paddingRight: 10, paddingTop: 8, paddingBottom: 8, fontSize: 13, border: '1.5px solid #e5e7eb', borderRadius: 9, outline: 'none', boxSizing: 'border-box', background: '#fff' }}
          />
        </div>
        <button onClick={toggleAll} style={{
          padding: '8px 12px', borderRadius: 9, border: `1.5px solid ${allFilteredSelected ? accent : '#e5e7eb'}`,
          background: allFilteredSelected ? `${accent}12` : '#f9fafb',
          color: allFilteredSelected ? accent : '#6b7280',
          fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {allFilteredSelected ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      {/* Category Tabs */}
      {categories.length > 2 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{
              padding: '4px 12px', borderRadius: 20, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', border: 'none',
              background: activeCategory === cat ? accent : '#f3f4f6',
              color: activeCategory === cat ? '#fff' : '#6b7280',
              transition: 'all 0.15s',
            }}>{cat}</button>
          ))}
        </div>
      )}

      {/* Service List */}
      <div style={{ maxHeight: 240, overflowY: 'auto', paddingRight: 2 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#9ca3af', fontSize: 13 }}>No services match your search.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {filtered.map(svc => {
              const id = svc._id || svc.id
              const selected = selectedIds.includes(id)
              return (
                <div key={id} onClick={() => toggle(id)} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                  borderRadius: 10, cursor: 'pointer', transition: 'all 0.14s',
                  border: `1.5px solid ${selected ? accent : '#e5e7eb'}`,
                  background: selected ? `${accent}08` : '#fff',
                }}
                  onMouseEnter={e => { if (!selected) e.currentTarget.style.background = '#f9fafb' }}
                  onMouseLeave={e => { if (!selected) e.currentTarget.style.background = selected ? `${accent}08` : '#fff' }}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `2px solid ${selected ? accent : '#d1d5db'}`,
                    background: selected ? accent : '#fff', transition: 'all 0.14s',
                  }}>
                    {selected && <Icon name="check" size={11} color="#fff" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0d1f14', marginBottom: 2 }}>{svc.name}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      {(svc.category || svc.cat) && (
                        <span style={{ fontSize: 10.5, background: '#f3f4f6', color: '#6b7280', padding: '1px 7px', borderRadius: 10, fontWeight: 600 }}>
                          {svc.category || svc.cat}
                        </span>
                      )}
                      {svc.desc && (
                        <span style={{ fontSize: 11, color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                          {svc.desc}
                        </span>
                      )}
                    </div>
                  </div>
                  {svc.price && (
                    <div style={{ fontSize: 13, fontWeight: 800, color: accent, flexShrink: 0 }}>{svc.price}</div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Selection count */}
      {selectedIds.length > 0 && (
        <div style={{ marginTop: 10, padding: '7px 12px', background: `${accent}10`, borderRadius: 8, border: `1px solid ${accent}25`, fontSize: 12, color: accent, fontWeight: 700 }}>
          ✓ {selectedIds.length} service{selectedIds.length !== 1 ? 's' : ''} selected
        </div>
      )}
    </div>
  )
}

// ── Add Package Modal (2-step) ────────────────────────────────────────────────
function AddPackageModal({ onSave, onClose }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', price: '', desc: '', features: '' })
  const [selectedServiceIds, setSelectedServiceIds] = useState([])
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const meta = getMeta(form.name.trim())

  const handleNext = () => {
    if (!form.name.trim()) { toast.error('Package name is required'); return }
    if (!form.price.trim()) { toast.error('Price is required'); return }
    setStep(2)
  }

  const handleSubmit = () => {
    onSave({
      name: form.name.trim(),
      tier: form.name.trim() === 'Lawn' ? 'silver' : 'gold',
      etype: 'Any', cat: 'any',
      desc: form.desc.trim() || meta.desc,
      price: form.price.trim(),
      color: meta.accent, bg: meta.bg,
      features: form.features.split('\n').map(l => l.trim()).filter(Boolean),
      serviceIds: selectedServiceIds,
    })
  }

  return (
    <div>
      <StepIndicator step={step} accent={meta.accent || '#2D6B46'} steps={['Package Details', 'Add Services']} />

      {step === 1 && (
        <div>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label">Package Name <span style={{ color: '#dc2626' }}>*</span></label>
              <input className="form-control form-input" value={form.name} onChange={e => set('name', e.target.value)}
                placeholder='e.g. Lawn, Lawn & Catering, Premium Lawn…' autoFocus />
              <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4 }}>"Lawn" and "Lawn & Catering" get their branded styling automatically.</div>
            </div>
            <div className="col-12">
              <label className="form-label">Description</label>
              <input className="form-control form-input" value={form.desc} onChange={e => set('desc', e.target.value)} placeholder={meta.desc} />
            </div>
            <div className="col-12">
              <label className="form-label">Price <span style={{ color: '#dc2626' }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: meta.accent || '#2D6B46' }}>₹</span>
                <input type="text" className="form-control form-input" style={{ paddingLeft: 25, fontWeight: 700 }}
                  value={formatInput(form.price)} 
                  onChange={e => {
                    const v = parseInput(e.target.value);
                    if (!isNaN(v) || v === '') set('price', v)
                  }}
                  placeholder="e.g. 25,000" />
              </div>
            </div>
            <div className="col-12">
              <label className="form-label">Features <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 400 }}>(one per line)</span></label>
              <textarea className="form-control form-input" rows={4} value={form.features} onChange={e => set('features', e.target.value)}
                placeholder={(FALLBACK_FEATURES[form.name.trim()] || ['Feature 1', 'Feature 2', 'Feature 3']).join('\n')}
                style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }} />
            </div>
          </div>
          <div className="d-flex gap-2 mt-4">
            <button onClick={handleNext} style={{
              background: meta.accent || '#2D6B46', border: 'none', borderRadius: 10, color: '#fff',
              fontSize: 13, fontWeight: 700, padding: '9px 18px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              Next: Add Services <Icon name="arrowRight" size={14} color="#fff" />
            </button>
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
            background: meta.bg, border: `1px solid ${meta.border}`, borderRadius: 10, marginBottom: 16,
          }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: meta.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={meta.icon} size={16} color={meta.accent} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#0d1f14' }}>{form.name}</div>
              <div style={{ fontSize: 11.5, color: '#6b7280' }}>{form.price} / event</div>
            </div>
            <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600 }}>Step 2 of 2</div>
          </div>

          <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 10 }}>
            Select services to include
            <span style={{ fontSize: 11.5, fontWeight: 400, color: '#9ca3af', marginLeft: 6 }}>(optional)</span>
          </div>

          <ServicePicker selectedIds={selectedServiceIds} onChange={setSelectedServiceIds} accent={meta.accent} />

          <div className="d-flex gap-2 mt-4">
            <button onClick={() => setStep(1)} style={{
              background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, color: '#374151',
              fontSize: 13, fontWeight: 700, padding: '9px 14px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Icon name="arrowLeft" size={14} color="#374151" /> Back
            </button>
            <button onClick={handleSubmit} style={{
              background: meta.accent, border: 'none', borderRadius: 10, color: '#fff',
              fontSize: 13, fontWeight: 700, padding: '9px 18px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Icon name="plus" size={14} color="#fff" /> Save Package
            </button>
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Edit Package Modal (2-step, pre-populated) ────────────────────────────────
function EditPackageModal({ pkg, onSave, onClose }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: pkg.name || '',
    price: pkg.price || '',
    desc: pkg.desc || '',
    features: (pkg.features?.length ? pkg.features : FALLBACK_FEATURES[pkg.name] || []).join('\n'),
  })
  const [selectedServiceIds, setSelectedServiceIds] = useState(pkg.serviceIds || [])
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const meta = getMeta(form.name.trim())

  const handleNext = () => {
    if (!form.name.trim()) { toast.error('Package name is required'); return }
    if (!form.price.trim()) { toast.error('Price is required'); return }
    setStep(2)
  }

  const handleSubmit = async () => {
    setSaving(true)
    await onSave({
      name: form.name.trim(),
      desc: form.desc.trim() || meta.desc,
      price: form.price.trim(),
      color: meta.accent,
      bg: meta.bg,
      features: form.features.split('\n').map(l => l.trim()).filter(Boolean),
      serviceIds: selectedServiceIds,
    })
    setSaving(false)
  }

  return (
    <div>
      <StepIndicator step={step} accent={meta.accent || '#2D6B46'} steps={['Package Details', 'Services']} />

      {/* ── Step 1: Details ── */}
      {step === 1 && (
        <div>
          {/* Preview pill */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
            background: meta.bg, border: `1px solid ${meta.border}`, borderRadius: 10, marginBottom: 20,
          }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: meta.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={meta.icon} size={18} color={meta.accent} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#0d1f14' }}>{form.name || 'Package Name'}</div>
              <div style={{ fontSize: 11.5, color: '#6b7280' }}>Editing package</div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <label className="form-label">Package Name <span style={{ color: '#dc2626' }}>*</span></label>
              <input className="form-control form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Package name" />
            </div>
            <div className="col-12">
              <label className="form-label">Description</label>
              <input className="form-control form-input" value={form.desc} onChange={e => set('desc', e.target.value)} placeholder={meta.desc} />
            </div>
            <div className="col-12">
              <label className="form-label">Price <span style={{ color: '#dc2626' }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: meta.accent || '#2D6B46' }}>₹</span>
                <input type="text" className="form-control form-input" style={{ paddingLeft: 25, fontWeight: 700 }}
                  value={formatInput(form.price)} 
                  onChange={e => {
                    const v = parseInput(e.target.value);
                    if (!isNaN(v) || v === '') set('price', v)
                  }}
                  placeholder="e.g. 25,000" />
              </div>
            </div>
            <div className="col-12">
              <label className="form-label">Features <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 400 }}>(one per line)</span></label>
              <textarea className="form-control form-input" rows={4} value={form.features} onChange={e => set('features', e.target.value)}
                placeholder={(FALLBACK_FEATURES[form.name.trim()] || ['Feature 1', 'Feature 2', 'Feature 3']).join('\n')}
                style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }} />
            </div>
          </div>

          <div className="d-flex gap-2 mt-4">
            <button onClick={handleNext} style={{
              background: meta.accent || '#2D6B46', border: 'none', borderRadius: 10, color: '#fff',
              fontSize: 13, fontWeight: 700, padding: '9px 18px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              Next: Services <Icon name="arrowRight" size={14} color="#fff" />
            </button>
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </div>
      )}

      {/* ── Step 2: Services ── */}
      {step === 2 && (
        <div>
          {/* Package summary pill */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
            background: meta.bg, border: `1px solid ${meta.border}`, borderRadius: 10, marginBottom: 16,
          }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: meta.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={meta.icon} size={16} color={meta.accent} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#0d1f14' }}>{form.name}</div>
              <div style={{ fontSize: 11.5, color: '#6b7280' }}>{form.price} / event</div>
            </div>
            <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600 }}>Step 2 of 2</div>
          </div>

          <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 10 }}>
            Services included in this package
            <span style={{ fontSize: 11.5, fontWeight: 400, color: '#9ca3af', marginLeft: 6 }}>(update selection below)</span>
          </div>

          <ServicePicker selectedIds={selectedServiceIds} onChange={setSelectedServiceIds} accent={meta.accent} />

          <div className="d-flex gap-2 mt-4">
            <button onClick={() => setStep(1)} style={{
              background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, color: '#374151',
              fontSize: 13, fontWeight: 700, padding: '9px 14px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Icon name="arrowLeft" size={14} color="#374151" /> Back
            </button>
            <button onClick={handleSubmit} disabled={saving} style={{
              background: meta.accent, border: 'none', borderRadius: 10, color: '#fff',
              fontSize: 13, fontWeight: 700, padding: '9px 18px', cursor: 'pointer',
              opacity: saving ? 0.7 : 1,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <Icon name="check" size={14} color="#fff" /> {saving ? 'Saving…' : 'Save Changes'}
            </button>
            <button className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteConfirmModal({ pkg, onConfirm, onClose }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: '#fff1f2', borderRadius: 10, marginBottom: 18, border: '1px solid #fecdd3' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name="alertTriangle" size={20} color="#dc2626" />
        </div>
        <div>
          <div style={{ fontWeight: 800, color: '#dc2626', fontSize: 14 }}>Delete Package</div>
          <div style={{ fontSize: 12.5, color: '#9f1239', marginTop: 2 }}>This cannot be undone.</div>
        </div>
      </div>
      <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
        Delete <strong style={{ color: '#0d2461' }}>{pkg.name}</strong>? Clients won't be able to book this package.
      </p>
      <div className="d-flex gap-2">
        <button style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#dc2626', fontWeight: 700, padding: '8px 18px', borderRadius: 9, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }} onClick={onConfirm}>
          <Icon name="trash" size={14} color="#dc2626" /> Yes, Delete
        </button>
        <button className="btn-ghost" onClick={onClose}>Keep Package</button>
      </div>
    </div>
  )
}

// ── Package Card ──────────────────────────────────────────────────────────────
function PkgCard({ pkg, onEdit, onDelete }) {
  const name = pkg.name || ''
  const meta = getMeta(name)
  const features = (pkg.features?.length ? pkg.features : FALLBACK_FEATURES[name]) || []

  return (
    <div style={{
      background: meta.bg, border: `1.5px solid ${meta.border}`, borderRadius: 20,
      overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.06)',
      display: 'flex', flexDirection: 'column', position: 'relative', transition: 'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 40px ${meta.accent}22` }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,0.06)' }}
    >
      {meta.featured ? (
        <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 4, background: meta.tagBg, color: meta.tagColor, fontSize: 10.5, fontWeight: 800, padding: '3px 10px', borderRadius: 20, letterSpacing: 0.3 }}>
          <Icon name="star" size={10} color={meta.tagColor} /> {meta.badge}
        </div>
      ) : (
        <div style={{ position: 'absolute', top: 16, right: 16, background: meta.tagBg, color: meta.tagColor, fontSize: 10.5, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>{meta.badge}</div>
      )}
      <div style={{ padding: '28px 24px 20px' }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: meta.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, boxShadow: `0 4px 12px ${meta.accent}20` }}>
          <Icon name={meta.icon} size={28} color={meta.accent} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#0d1f14', fontFamily: "'Playfair Display', serif", marginBottom: 6 }}>{name}</div>
        <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>{pkg.desc || meta.desc}</div>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={{ fontSize: 26, fontWeight: 800, color: meta.accent, fontFamily: "'Playfair Display', serif" }}>{pkg.price || '-'}</span>
          <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>/ event</span>
        </div>
      </div>
      <div style={{ height: 1, background: `${meta.accent}18`, margin: '0 24px' }} />
      <div style={{ padding: '16px 24px 20px', flex: 1 }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {features.map((f, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#374151' }}>
              <span style={{ flexShrink: 0, marginTop: 2 }}><Icon name="check" size={13} color={meta.accent} /></span>
              {f}
            </li>
          ))}
        </ul>

        {pkg.serviceIds?.length > 0 && (
          <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', background: `${meta.accent}10`, borderRadius: 8, border: `1px solid ${meta.accent}20` }}>
            <Icon name="tag" size={12} color={meta.accent} />
            <span style={{ fontSize: 11.5, fontWeight: 700, color: meta.accent }}>{pkg.serviceIds.length} service{pkg.serviceIds.length !== 1 ? 's' : ''} included</span>
          </div>
        )}

        <button onClick={() => onEdit(pkg)} style={{
          width: '100%', padding: '12px 0', borderRadius: 12, border: `1.5px solid ${meta.accent}`,
          background: '#fff', color: meta.accent, fontSize: 14, fontWeight: 800,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 8, marginBottom: 10, transition: 'background 0.15s, transform 0.15s, box-shadow 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = meta.iconBg; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = `0 4px 16px ${meta.accent}30` }}
          onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
        >
          <Icon name="pencil" size={15} color={meta.accent} /> Edit Package
        </button>

        <button onClick={() => onDelete(pkg)} style={{
          width: '100%', padding: '9px 0', borderRadius: 10, border: '1px solid #fca5a5',
          background: '#fff', color: '#dc2626', fontSize: 12, fontWeight: 700, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'background 0.14s',
        }}
          onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
          onMouseLeave={e => e.currentTarget.style.background = '#fff'}
        >
          <Icon name="trash" size={13} color="#dc2626" /> Delete
        </button>
      </div>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ onAdd }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
      <div style={{ fontSize: 42, marginBottom: 12, opacity: 0.2 }}>🌿</div>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>No packages yet</div>
      <div style={{ fontSize: 13, marginBottom: 20 }}>Add your Lawn or Lawn & Catering package to get started.</div>
      <button onClick={onAdd} className="btn-primary d-inline-flex align-items-center gap-2">
        <Icon name="plus" size={14} color="#fff" /> Add Package
      </button>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Packages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [editPkg, setEditPkg] = useState(null)
  const [deletePkg, setDeletePkg] = useState(null)

  useEffect(() => { fetchPackages() }, [])

  const FALLBACK_PACKAGES = [
    { _id: 'P1', id: 'P1', name: 'Lawn', price: '₹1,50,000', tier: 'silver', desc: 'Complete lawn setup & décor', features: ['Lawn mowing', 'Floral arch', 'Cleanup'] },
    { _id: 'P2', id: 'P2', name: 'Lawn & Catering', price: '₹2,50,000', tier: 'gold', desc: 'Premium lawn & catering', features: ['Everything in Lawn', 'Full buffet', 'Waitstaff'] }
  ];

  const fetchPackages = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/packages')
      const normalized = data.map(p => ({ ...p, id: p._id }))
      setPackages(normalized)
      localStorage.setItem('zootopia_packages_cache', JSON.stringify(normalized))
    } catch {
      const cached = localStorage.getItem('zootopia_packages_cache')
      if (cached) {
        setPackages(JSON.parse(cached))
      } else {
        setPackages(FALLBACK_PACKAGES)
      }
    } finally { setLoading(false) }
  }

  const handleSave = async (payload) => {
    try {
      await api.post('/packages', payload)
      toast.success('Package saved!')
      fetchPackages()
      setAddOpen(false)
    } catch { toast.error('Failed to save package') }
  }

  const handleEdit = async (payload) => {
    try {
      await api.put(`/packages/${editPkg._id}`, payload)
      toast.success('Package updated!')
      fetchPackages()
      setEditPkg(null)
    } catch { toast.error('Failed to update package') }
  }

  const handleDelete = async () => {
    try {
      if (deletePkg._id) await api.delete(`/packages/${deletePkg._id}`)
      toast.success('Package deleted')
      fetchPackages()
      setDeletePkg(null)
    } catch { toast.error('Failed to delete') }
  }

  const sorted = [...packages].sort((a, b) => {
    const order = { 'Lawn': 0, 'Lawn & Catering': 1 }
    const aO = order[a.name] ?? 2
    const bO = order[b.name] ?? 2
    if (aO !== bO) return aO - bO
    return a.name.localeCompare(b.name)
  })

  return (
    <div className="page-wrap">
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .pkg-fade { animation: fadeUp 0.35s ease both; }
      `}</style>

      <div className="pkg-fade" style={{
        background: 'linear-gradient(105deg, #071540 0%, #0d2461 55%, #0a1c55 100%)',
        borderRadius: 16, padding: '32px 36px', marginBottom: 28, color: '#fff',
        border: '1.5px solid rgba(201,162,39,0.25)', boxShadow: '0 8px 32px rgba(13,36,97,0.2)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.15, backgroundImage: 'radial-gradient(rgba(201,162,39,0.4) 1px, transparent 1px)', backgroundSize: '22px 22px', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, marginBottom: 8, color: '#f0c950' }}>Lawn Event Packages</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', maxWidth: 500, lineHeight: 1.7 }}>
            Choose from our curated packages - a simple lawn setup or the full lawn & catering experience. Customize services for each client booking.
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between mb-4">
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
          {loading ? 'Loading…' : <><strong>{sorted.length}</strong> package{sorted.length !== 1 ? 's' : ''} available</>}
        </div>
        <div className="d-flex gap-2">
          
          <button onClick={() => setAddOpen(true)} className="d-inline-flex align-items-center gap-2"
            style={{ background: 'linear-gradient(135deg, #0d2461, #1a3a8f)', border: 'none', borderRadius: 10, color: '#fff', fontSize: 13, fontWeight: 700, padding: '8px 16px', cursor: 'pointer', boxShadow: '0 2px 8px rgba(13,36,97,0.25)' }}>
            <Icon name="plus" size={14} color="#fff" /> Add Package
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>Loading packages…</div>
      ) : sorted.length === 0 ? (
        <EmptyState onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="row g-4 mb-5">
          {sorted.map((pkg, i) => (
            <div key={pkg.id} className="col-12 col-md-6 pkg-fade" style={{ animationDelay: `${i * 0.08}s` }}>
              <PkgCard pkg={pkg} onEdit={p => setEditPkg(p)} onDelete={p => setDeletePkg(p)} />
            </div>
          ))}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Package" size="md">
        <AddPackageModal onSave={handleSave} onClose={() => setAddOpen(false)} />
      </Modal>

      <Modal open={!!editPkg} onClose={() => setEditPkg(null)} title="Edit Package" size="md">
        {editPkg && <EditPackageModal pkg={editPkg} onSave={handleEdit} onClose={() => setEditPkg(null)} />}
      </Modal>

      <Modal open={!!deletePkg} onClose={() => setDeletePkg(null)} title="Delete Package?" size="sm">
        {deletePkg && <DeleteConfirmModal pkg={deletePkg} onConfirm={handleDelete} onClose={() => setDeletePkg(null)} />}
      </Modal>
    </div>
  )
}