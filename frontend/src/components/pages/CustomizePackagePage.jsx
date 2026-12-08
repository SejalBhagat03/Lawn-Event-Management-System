import { useState, useMemo } from 'react'

// ── Icon Library (subset) ─────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    arrowLeft: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    checkSmall: <svg viewBox="0 0 24 24" style={{ fill:'none', stroke:color, strokeWidth:2.5, strokeLinecap:'round', strokeLinejoin:'round' }} width={size} height={size}><polyline points="20 6 9 17 4 12"/></svg>,
    save: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
    plus: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    minus: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    tag: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    leaf: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>,
    flower: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="3"/><path d="M12 2a3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3z"/><path d="M22 12a3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3 3 3 0 0 1 3 3z"/><path d="M12 22a3 3 0 0 1-3-3 3 3 0 0 1 3-3 3 3 0 0 1 3 3 3 3 0 0 1-3 3z"/><path d="M2 12a3 3 0 0 1 3-3 3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3z"/></svg>,
    crown: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M2 20h20"/><polyline points="4 9 12 4 20 9"/><path d="M4 20V9l8-5 8 5v11"/></svg>,
    sparkle: <svg viewBox="0 0 24 24" style={{ fill:color, stroke:'none' }} width={size} height={size}><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>,
    receipt: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/></svg>,
  }
  return icons[name] || null
}

// ── Amenity Catalogue ─────────────────────────────────────────────────────────
const AMENITY_CATALOGUE = [
  {
    category: 'Seating & Furniture',
    emoji: '🪑',
    items: [
      { id: 'chairs_basic',   name: 'Folding Chairs',       unit: 'per chair',  unitPrice: 25,   description: 'Standard white folding chairs' },
      { id: 'chairs_fancy',   name: 'Chiavari Chairs',      unit: 'per chair',  unitPrice: 85,   description: 'Elegant gold/silver banquet chairs' },
      { id: 'tables_round',   name: 'Round Tables (6ft)',   unit: 'per table',  unitPrice: 120,  description: 'Seats 8-10 guests comfortably' },
      { id: 'tables_rect',    name: 'Rectangular Tables',   unit: 'per table',  unitPrice: 95,   description: '8ft banquet tables' },
      { id: 'lounge_set',     name: 'Lounge Sofa Set',      unit: 'per set',    unitPrice: 350,  description: 'Modern 3-piece outdoor lounge' },
      { id: 'highchair',      name: 'Bar High Chairs',      unit: 'per chair',  unitPrice: 40,   description: 'Tall stools for cocktail tables' },
    ],
  },
  {
    category: 'Flooring & Carpets',
    emoji: '🪞',
    items: [
      { id: 'carpet_red',     name: 'Red Carpet Runner',    unit: 'per 10ft',   unitPrice: 60,   description: 'Classic VIP entrance runner' },
      { id: 'carpet_white',   name: 'White Carpet',         unit: 'per 10ft',   unitPrice: 55,   description: 'Clean, elegant event carpet' },
      { id: 'dance_floor',    name: 'Dance Floor (10×10)',  unit: 'per section', unitPrice: 280, description: 'Portable parquet dance floor' },
      { id: 'artificial_turf',name: 'Artificial Turf',      unit: 'per 100sqft',unitPrice: 110,  description: 'Premium green turf overlay' },
    ],
  },
  {
    category: 'Lighting',
    emoji: '💡',
    items: [
      { id: 'string_lights',  name: 'String Lights',        unit: 'per 50ft',   unitPrice: 75,   description: 'Warm Edison bulb strands' },
      { id: 'uplights',       name: 'LED Uplights',         unit: 'per light',  unitPrice: 45,   description: 'Colour-changing perimeter uplights' },
      { id: 'fairy_curtain',  name: 'Fairy Light Curtain',  unit: 'per panel',  unitPrice: 90,   description: '3×6ft cascading fairy lights' },
      { id: 'spotlight',      name: 'Pin Spotlights',       unit: 'per spot',   unitPrice: 55,   description: 'Focused accent lighting' },
      { id: 'lanterns',       name: 'Paper Lanterns',       unit: 'per dozen',  unitPrice: 35,   description: 'Hanging decorative lanterns' },
      { id: 'neon_sign',      name: 'Custom Neon Sign',     unit: 'flat',       unitPrice: 220,  description: 'Personalised neon message' },
    ],
  },
  {
    category: 'Décor & Florals',
    emoji: '🌸',
    items: [
      { id: 'balloons_arch',  name: 'Balloon Arch',         unit: 'per arch',   unitPrice: 180,  description: 'Organic-style balloon arch' },
      { id: 'balloons_bunch', name: 'Balloon Bouquets',     unit: 'per bunch',  unitPrice: 35,   description: 'Bouquets of 12 helium balloons' },
      { id: 'floral_arch',    name: 'Floral Ceremony Arch', unit: 'per arch',   unitPrice: 650,  description: 'Fresh-flower wooden arch' },
      { id: 'centrepieces',   name: 'Table Centrepieces',   unit: 'per table',  unitPrice: 95,   description: 'Floral arrangement per table' },
      { id: 'petal_path',     name: 'Petal Aisle Runner',   unit: 'per 20ft',   unitPrice: 70,   description: 'Fresh petals on aisle' },
      { id: 'draping',        name: 'Ceiling Draping',      unit: 'per 10ft',   unitPrice: 85,   description: 'Sheer fabric canopy draping' },
    ],
  },
  {
    category: 'Tents & Structures',
    emoji: '⛺',
    items: [
      { id: 'tent_20x20',     name: 'Frame Tent 20×20',     unit: 'per tent',   unitPrice: 550,  description: 'White frame tent, no centre pole' },
      { id: 'tent_40x40',     name: 'Frame Tent 40×40',     unit: 'per tent',   unitPrice: 1200, description: 'Large event canopy tent' },
      { id: 'gazebo',         name: 'Decorative Gazebo',    unit: 'per unit',   unitPrice: 320,  description: 'Wrought iron garden gazebo' },
      { id: 'photo_booth',    name: 'Photo Booth Backdrop', unit: 'per setup',  unitPrice: 195,  description: 'Printed step-and-repeat or floral wall' },
    ],
  },
  {
    category: 'Audio & Entertainment',
    emoji: '🎵',
    items: [
      { id: 'speakers',       name: 'PA Speaker System',   unit: 'per pair',   unitPrice: 150,  description: 'Wireless outdoor speakers' },
      { id: 'mic',            name: 'Wireless Microphone', unit: 'per mic',    unitPrice: 55,   description: 'Handheld or lapel options' },
      { id: 'projector',      name: 'Projector + Screen',  unit: 'per unit',   unitPrice: 275,  description: '4K projector, 10ft screen' },
      { id: 'dj_setup',       name: 'DJ Equipment Setup',  unit: 'flat',       unitPrice: 380,  description: 'Controller, mixer & booth' },
    ],
  },
]

const TIER_META = {
  silver:   { icon: 'leaf',   color: '#6b7280', bg: '#f3f4f6', label: 'Silver' },
  gold:     { icon: 'flower', color: '#c9a227', bg: '#fffbeb', label: 'Gold' },
  platinum: { icon: 'crown',  color: '#0d2461', bg: '#eef2ff', label: 'Platinum' },
}

// ── Qty Stepper ───────────────────────────────────────────────────────────────
function QtyStepper({ value, onChange, min = 1, max = 500, accentColor }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: `1.5px solid ${accentColor}30`, borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        style={{ width: 30, height: 30, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}
      >
        <Icon name="minus" size={12} color={accentColor} />
      </button>
      <span style={{ width: 36, textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#1a1a2e' }}>{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        style={{ width: 30, height: 30, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="plus" size={12} color={accentColor} />
      </button>
    </div>
  )
}

// ── Amenity Row ───────────────────────────────────────────────────────────────
function AmenityRow({ item, state, onChange, accentColor }) {
  const enabled = state?.enabled ?? false
  const qty = state?.qty ?? 1
  const customPrice = state?.customPrice ?? item.unitPrice
  const lineTotal = enabled ? qty * customPrice : 0

  const toggle = () => onChange(item.id, { enabled: !enabled, qty, customPrice })
  const setQty = v => onChange(item.id, { enabled, qty: v, customPrice })
  const setPrice = v => onChange(item.id, { enabled, qty, customPrice: v })

  return (
    <div
      onClick={toggle}
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: 12,
        alignItems: 'center',
        padding: '14px 16px',
        borderRadius: 12,
        border: `1.5px solid ${enabled ? accentColor + '50' : '#e8e4dc'}`,
        background: enabled ? `${accentColor}08` : '#fafaf8',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        position: 'relative',
      }}
    >
      {/* Left: toggle + info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Custom checkbox */}
        <div style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0,
          border: `2px solid ${enabled ? accentColor : '#d1cdc5'}`,
          background: enabled ? accentColor : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.15s',
        }}>
          {enabled && <Icon name="checkSmall" size={12} color="#fff" />}
        </div>

        <div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1a1a2e', marginBottom: 2 }}>{item.name}</div>
          <div style={{ fontSize: 11.5, color: '#8b7d6b' }}>{item.description}</div>
          <div style={{ fontSize: 11, color: accentColor, fontWeight: 600, marginTop: 3 }}>
            ₹{item.unitPrice.toLocaleString()} {item.unit}
          </div>
        </div>
      </div>

      {/* Right: qty + price controls (only when enabled) */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6,
          opacity: enabled ? 1 : 0.3,
          pointerEvents: enabled ? 'auto' : 'none',
          transition: 'opacity 0.18s',
        }}
      >
        <QtyStepper value={qty} onChange={setQty} accentColor={accentColor} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: '#8b7d6b' }}>₹</span>
          <input
            type="number"
            value={customPrice}
            onChange={e => setPrice(Number(e.target.value) || 0)}
            min={0}
            style={{
              width: 72, height: 28, border: `1.5px solid ${accentColor}30`,
              borderRadius: 7, textAlign: 'right', fontSize: 12, fontWeight: 700,
              color: '#1a1a2e', padding: '0 6px', outline: 'none',
              background: '#fff',
            }}
          />
        </div>
        {enabled && (
          <div style={{ fontSize: 11.5, fontWeight: 800, color: accentColor }}>
            = ₹{lineTotal.toLocaleString()}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Category Section ──────────────────────────────────────────────────────────
function CategorySection({ cat, selections, onChange, accentColor }) {
  const selectedCount = cat.items.filter(i => selections[i.id]?.enabled).length
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <span style={{ fontSize: 22 }}>{cat.emoji}</span>
        <h3 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: '#1a1a2e', fontWeight: 700 }}>
          {cat.category}
        </h3>
        {selectedCount > 0 && (
          <span style={{
            background: accentColor, color: '#fff', fontSize: 10.5, fontWeight: 800,
            borderRadius: 20, padding: '2px 8px', letterSpacing: '0.04em',
          }}>
            {selectedCount} selected
          </span>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {cat.items.map(item => (
          <AmenityRow
            key={item.id}
            item={item}
            state={selections[item.id]}
            onChange={onChange}
            accentColor={accentColor}
          />
        ))}
      </div>
    </div>
  )
}

// ── Summary Sidebar ───────────────────────────────────────────────────────────
function SummarySidebar({ pkg, selections, onSave, onBack }) {
  const tier = TIER_META[pkg?.tier] || TIER_META.gold
  const accentColor = tier.color

  const lineItems = useMemo(() => {
    const rows = []
    for (const cat of AMENITY_CATALOGUE) {
      for (const item of cat.items) {
        const s = selections[item.id]
        if (s?.enabled) {
          rows.push({ name: item.name, qty: s.qty, price: s.customPrice, total: s.qty * s.customPrice, unit: item.unit })
        }
      }
    }
    return rows
  }, [selections])

  const grandTotal = lineItems.reduce((sum, r) => sum + r.total, 0)
  const basePrice = parseInt((pkg?.price || '0').replace(/[^0-9]/g, '')) || 0

  return (
    <div style={{
      background: '#fff',
      borderRadius: 16,
      border: '1.5px solid #ede8e0',
      boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
      position: 'sticky',
      top: 20,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${accentColor}ee, ${accentColor}bb)`, padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={tier.icon} size={18} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{tier.label} Tier</div>
            <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 16, color: '#fff', fontWeight: 700 }}>{pkg?.name || 'Package'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <Icon name="tag" size={13} color="rgba(255,255,255,0.7)" />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>Base price: <strong style={{ color: '#fff' }}>{pkg?.price}</strong></span>
        </div>
      </div>

      {/* Line items */}
      <div style={{ padding: '16px 20px', maxHeight: 320, overflowY: 'auto' }}>
        {lineItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#b0a898' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>🧺</div>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>No amenities selected yet</div>
            <div style={{ fontSize: 11.5, marginTop: 4 }}>Toggle items on the left to add them</div>
          </div>
        ) : lineItems.map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '7px 0', borderBottom: '1px solid #f3ede5' }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1a1a2e' }}>{r.name}</div>
              <div style={{ fontSize: 11, color: '#9e8e7a' }}>× {r.qty} {r.unit} @ ₹{r.price.toLocaleString()}</div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: accentColor }}>₹{r.total.toLocaleString()}</div>
          </div>
        ))}
      </div>

      {/* Totals */}
      {lineItems.length > 0 && (
        <div style={{ padding: '12px 20px', background: '#faf7f2', borderTop: '1px solid #ede8e0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: '#8b7d6b' }}>Base Package</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#5a4a38' }}>₹{basePrice.toLocaleString()}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: '#8b7d6b' }}>Add-ons ({lineItems.length})</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#5a4a38' }}>₹{grandTotal.toLocaleString()}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: `2px solid ${accentColor}30` }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: '#1a1a2e' }}>Grand Total</span>
            <span style={{ fontSize: 17, fontWeight: 900, color: accentColor }}>₹{(basePrice + grandTotal).toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          onClick={onSave}
          style={{
            width: '100%', padding: '11px 0', borderRadius: 10, border: 'none',
            background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
            color: '#fff', fontSize: 13.5, fontWeight: 800, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            boxShadow: `0 4px 14px ${accentColor}44`,
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = `0 6px 20px ${accentColor}55` }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 4px 14px ${accentColor}44` }}
        >
          <Icon name="save" size={15} color="#fff" />
          Save Customization
        </button>
        <button
          onClick={onBack}
          style={{
            width: '100%', padding: '9px 0', borderRadius: 10,
            border: '1.5px solid #ded8ce', background: 'transparent',
            color: '#8b7d6b', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#f5f0e8'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          ← Back to Packages
        </button>
      </div>
    </div>
  )
}

// ── Main CustomizePackagePage ──────────────────────────────────────────────────
export default function CustomizePackagePage({ pkg, onBack, onSave }) {
  const tier = TIER_META[pkg?.tier] || TIER_META.gold
  const accentColor = tier.color

  // { [itemId]: { enabled, qty, customPrice } }
  const [selections, setSelections] = useState({})

  const handleChange = (id, state) => setSelections(prev => ({ ...prev, [id]: state }))

  const handleSave = () => {
    const chosen = Object.entries(selections)
      .filter(([, s]) => s.enabled)
      .map(([id, s]) => {
        const item = AMENITY_CATALOGUE.flatMap(c => c.items).find(i => i.id === id)
        return { id, name: item?.name, qty: s.qty, unitPrice: s.customPrice, total: s.qty * s.customPrice }
      })
    onSave?.({ ...pkg, amenities: chosen })
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #faf7f2 0%, #f0ebe0 100%)',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      {/* ── Page Header ── */}
      <div style={{
        background: `linear-gradient(135deg, #0a1628 0%, #0d2461 60%, ${accentColor}88 100%)`,
        padding: '28px 40px 28px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* decorative blobs */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle, ${accentColor}33 0%, transparent 70%)`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -40, left: 100, width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto' }}>
          <button
            onClick={onBack}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: 'rgba(255,255,255,0.8)', fontSize: 12.5, fontWeight: 600, padding: '6px 12px', cursor: 'pointer', marginBottom: 16, transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          >
            <Icon name="arrowLeft" size={13} color="rgba(255,255,255,0.8)" />
            Back to Packages
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: `${accentColor}30`, border: `2px solid ${accentColor}60`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={tier.icon} size={26} color={accentColor} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: `${accentColor}cc`, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
                Customise · {tier.label} Tier
              </div>
              <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, color: '#fff', fontWeight: 700, lineHeight: 1.1 }}>
                {pkg?.name || 'Package'}
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
                {pkg?.desc} &nbsp;·&nbsp; Base price: <strong style={{ color: 'rgba(255,255,255,0.9)' }}>{pkg?.price}</strong>
              </div>
            </div>
          </div>

          {/* Instruction pill */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 30, padding: '7px 16px', marginTop: 18, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
            <Icon name="sparkle" size={13} color={accentColor} />
            Click any amenity to toggle it · adjust quantity &amp; price per unit · review total in the summary panel
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'start' }}>

          {/* Left: Amenity catalogue */}
          <div>
            {AMENITY_CATALOGUE.map(cat => (
              <CategorySection
                key={cat.category}
                cat={cat}
                selections={selections}
                onChange={handleChange}
                accentColor={accentColor}
              />
            ))}
          </div>

          {/* Right: Sticky summary */}
          <SummarySidebar
            pkg={pkg}
            selections={selections}
            onSave={handleSave}
            onBack={onBack}
          />
        </div>
      </div>
    </div>
  )
}