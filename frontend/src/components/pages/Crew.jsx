import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { SectionHead, StatusBadge, Modal, ProgressBar } from '../ui'

const Icon = ({ name, size = 16, color = '#374151' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    personPlus: (
      <svg viewBox="0 0 24 24" style={s} width={size} height={size}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <line x1="19" y1="8" x2="19" y2="14"/>
        <line x1="16" y1="11" x2="22" y2="11"/>
      </svg>
    ),
    star: (
      <svg viewBox="0 0 24 24" style={{ fill: color, stroke: 'none' }} width={size} height={size}>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
  }
  return icons[name] || null
}

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: 'On Duty', label: 'On Duty',  bg: '#dcfce7', color: '#16a34a', activeBg: '#16a34a', activeColor: '#fff' },
  { value: 'Off Duty', label: 'Off Duty', bg: '#fef9c3', color: '#a16207', activeBg: '#ca8a04', activeColor: '#fff' },
  { value: 'Leave',   label: 'On Leave', bg: '#e0e7ff', color: '#4338ca', activeBg: '#4338ca', activeColor: '#fff' },
]

export default function Crew() {
  const [crew,        setCrew]        = useState([])
  const [loading,     setLoading]     = useState(true)
  const [selected,    setSelected]    = useState(null)
  const [addModal,    setAddModal]    = useState(false)
  const [saving,      setSaving]      = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)
  const [form,        setForm]        = useState({ name: '', email: '', phone: '', role: '', joined: '' })

  const fetchCrew = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/crew')
      setCrew(data)
    } catch {
      toast.error('Could not load crew')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCrew() }, [fetchCrew])

  const total   = loading ? '…' : crew.length
  const onDuty  = loading ? '…' : crew.filter(c => c.status === 'On Duty').length
  const offDuty = loading ? '…' : crew.filter(c => c.status === 'Off Duty').length
  const onLeave = loading ? '…' : crew.filter(c => c.status === 'Leave').length

  // ── Change status ───────────────────────────────────────────────────────────
  const handleStatusChange = async (member, newStatus) => {
    if (member.status === newStatus) return
    setStatusSaving(true)
    try {
      const { data: updated } = await api.patch(`/crew/${member._id}`, { status: newStatus })
      setCrew(prev => prev.map(c => c._id === updated._id ? updated : c))
      setSelected(updated)
      toast.success(`${member.name} marked as ${newStatus}`)
    } catch {
      toast.error('Failed to update status')
    } finally {
      setStatusSaving(false)
    }
  }

  // ── Add member ──────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!form.name.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      const crewId   = `E${String(crew.length + 1).padStart(3, '0')}`
      const initials = form.name.split(' ').map(n => n[0]).join('').toUpperCase()
      const gradients = [
        'linear-gradient(135deg,#1A4A2E,#2D6B46)',
        'linear-gradient(135deg,#b83a60,#e06090)',
        'linear-gradient(135deg,#a67c00,#C9A84C)',
        'linear-gradient(135deg,#1a3a6b,#2d5aa0)',
        'linear-gradient(135deg,#4a1a6b,#7a2db8)',
        'linear-gradient(135deg,#0d6e6e,#1aabab)',
      ]
      const gradient = gradients[crew.length % gradients.length]
      const joined   = form.joined
        ? new Date(form.joined).toLocaleString('default', { month: 'short', year: 'numeric' })
        : new Date().toLocaleString('default', { month: 'short', year: 'numeric' })

      const { data: newMember } = await api.post('/crew', {
        ...form, crewId, initials, gradient, joined, status: 'On Duty', jobs: 0, rating: 0
      })
      setCrew(prev => [newMember, ...prev])
      setAddModal(false)
      setForm({ name: '', email: '', phone: '', role: '', joined: '' })
      toast.success('Team member added!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-wrap">

      {/* ── Stats ── */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Staff', value: total,   color: '#c9a227'       },
          { label: 'On Duty',     value: onDuty,  color: '#16a34a'       },
          { label: 'Off Duty',    value: offDuty, color: 'var(--amber)'  },
          { label: 'On Leave',    value: onLeave, color: 'var(--indigo)' },
        ].map((s, i) => (
          <div key={i} className="col-12 col-sm-6 col-xl-3">
            <div className="card fade-up" style={{ borderLeft: `4px solid ${s.color}`, animationDelay: `${i * .05}s` }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: .6, color: 'var(--muted)' }}>{s.label}</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 30, color: s.color, marginTop: 4 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Section Head ── */}
      <SectionHead
        title="Crew & Staff"
        subtitle={loading ? 'Loading…' : `${crew.length} members`}
        action={
          <button className="btn-primary d-inline-flex align-items-center gap-2" onClick={() => setAddModal(true)}>
            <Icon name="personPlus" size={15} color="#fff" />
            Add Member
          </button>
        }
      />

      {/* ── Crew Cards ── */}
      <div className="row g-3">
        {loading
          ? <div className="col-12" style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Loading crew…</div>
          : crew.map((member, i) => (
            <div key={member._id} className="col-12 col-md-6 col-xl-4 fade-up" style={{ animationDelay: `${i * .06}s` }}>
              <div className="card card-hover" style={{ cursor: 'pointer' }} onClick={() => setSelected(member)}>

                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{
                      width: 54, height: 54,
                      background: member.gradient,
                      fontSize: 18, color: '#fff', fontWeight: 800,
                      boxShadow: '0 4px 14px rgba(0,0,0,.15)',
                    }}
                  >
                    {member.initials}
                  </div>
                  <div className="flex-grow-1 overflow-hidden">
                    <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, lineHeight: 1.2 }}>{member.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{member.role}</div>
                  </div>
                  {StatusBadge(member.status)}
                </div>

                <div className="row g-2 mb-3">
                  {[
                    ['Jobs Today', member.jobs],
                    ['Rating',     member.rating],
                    ['Joined',     member.joined],
                  ].map(([k, v]) => (
                    <div key={k} className="col-6">
                      <div style={{ fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: .5, color: 'var(--muted)', marginBottom: 2 }}>{k}</div>
                      {k === 'Rating' ? (
                        <div className="d-flex align-items-center gap-1" style={{ fontWeight: 700, fontSize: 13 }}>
                          <Icon name="star" size={13} color="#c9a227" />{v}
                        </div>
                      ) : (
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{v}</div>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <div className="d-flex justify-content-between mb-1">
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>Today's progress</span>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{member.jobs} jobs</span>
                  </div>
                  <ProgressBar value={member.status === 'On Duty' ? member.jobs * 25 : 0} height={5} />
                </div>
              </div>
            </div>
          ))
        }
      </div>

      {/* ── View Member Modal ── */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Team Member Profile">
        {selected && (
          <div>
            {/* Header */}
            <div className="d-flex align-items-center gap-4 mb-4 p-3" style={{ background: '#f5f0e0', borderRadius: 12 }}>
              <div
                className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                style={{ width: 64, height: 64, background: selected.gradient, fontSize: 22, color: '#fff', fontWeight: 800 }}
              >
                {selected.initials}
              </div>
              <div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20 }}>{selected.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{selected.role}</div>
                <div className="mt-1">{StatusBadge(selected.status)}</div>
              </div>
            </div>

            {/* Details */}
            <div className="row g-3 mb-4">
              {[
                ['Email',  selected.email],
                ['Phone',  selected.phone],
                ['Rating', selected.rating],
                ['Joined', selected.joined],
              ].map(([k, v]) => (
                <div key={k} className="col-6">
                  <div className="form-label">{k}</div>
                  {k === 'Rating' ? (
                    <div className="d-flex align-items-center gap-1" style={{ fontWeight: 700, fontSize: 13.5 }}>
                      <Icon name="star" size={14} color="#c9a227" />{v}
                    </div>
                  ) : (
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{v}</div>
                  )}
                </div>
              ))}
            </div>

            {/* ── Status changer ── */}
            <div style={{
              background: '#f8f9fa',
              border: '1px solid #e9ecef',
              borderRadius: 10,
              padding: '14px 16px',
            }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--muted)', marginBottom: 10 }}>
                Update Status
              </div>
              <div className="d-flex gap-2 flex-wrap">
                {STATUS_OPTIONS.map(opt => {
                  const isActive = selected.status === opt.value
                  return (
                    <button
                      key={opt.value}
                      onClick={() => handleStatusChange(selected, opt.value)}
                      disabled={statusSaving}
                      style={{
                        padding: '7px 16px',
                        borderRadius: 20,
                        border: `1.5px solid ${isActive ? opt.activeBg : '#dee2e6'}`,
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: isActive ? 'default' : 'pointer',
                        background: isActive ? opt.activeBg : '#fff',
                        color: isActive ? opt.activeColor : '#6b7280',
                        transition: 'all .15s',
                        opacity: statusSaving && !isActive ? 0.6 : 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      {/* Active dot indicator */}
                      <span style={{
                        width: 7, height: 7, borderRadius: '50%',
                        background: isActive ? '#fff' : opt.activeBg,
                        flexShrink: 0,
                        display: 'inline-block',
                      }} />
                      {opt.label}
                      {isActive && (
                        <span style={{ fontSize: 10, opacity: 0.8, marginLeft: 2 }}>✓</span>
                      )}
                    </button>
                  )
                })}
              </div>
              {statusSaving && (
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>Updating…</div>
              )}
            </div>

          </div>
        )}
      </Modal>

      {/* ── Add Member Modal ── */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add Team Member">
        <div className="row g-3">
          {[
            ['Full Name', 'name',  'text',  6],
            ['Email',     'email', 'email', 6],
            ['Phone',     'phone', 'text',  6],
            ['Role',      'role',  'text',  6],
          ].map(([l, field, t, c]) => (
            <div key={l} className={`col-12 col-md-${c}`}>
              <label className="form-label">{l}</label>
              <input
                type={t}
                className="form-control form-input"
                placeholder={l}
                value={form[field]}
                onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
              />
            </div>
          ))}
          <div className="col-12 col-md-6">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-control form-input"
              value={form.joined}
              onChange={e => setForm(prev => ({ ...prev, joined: e.target.value }))}
            />
          </div>
          <div className="col-12 d-flex gap-2 mt-1">
            <button className="btn-primary d-inline-flex align-items-center gap-1" onClick={handleAdd} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button className="btn-secondary" onClick={() => setAddModal(false)} disabled={saving}>Cancel</button>
          </div>
        </div>
      </Modal>

    </div>
  )
}