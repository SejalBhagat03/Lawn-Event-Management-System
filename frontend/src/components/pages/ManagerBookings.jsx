import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const staffIds = booking => (booking.assignedStaff || []).filter(Boolean).map(account =>
  typeof account === 'string' ? account : account._id
)

export default function ManagerBookings() {
  const [bookings, setBookings] = useState([])
  const [staff, setStaff] = useState([])
  const [editingBooking, setEditingBooking] = useState(null)
  const [selectedStaff, setSelectedStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [bookingResponse, staffResponse] = await Promise.all([
        api.get('/bookings'),
        api.get('/users'),
      ])
      setBookings(bookingResponse.data)
      setStaff(staffResponse.data.filter(account => account.role === 'Staff'))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load bookings or staff')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openAssignment = booking => {
    setEditingBooking(booking._id)
    setSelectedStaff(staffIds(booking))
  }

  const saveAssignment = async booking => {
    setSaving(true)
    try {
      const { data } = await api.put(`/bookings/${booking._id}`, { assignedStaff: selectedStaff })
      setBookings(current => current.map(item => item._id === data._id ? data : item))
      setEditingBooking(null)
      toast.success('Staff assignment updated')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update staff assignment')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-wrap">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ color: '#0d2461', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Bookings & Staff Assignments</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Review operational booking details and assign Staff. Financial and owner settings are not shown here.</p>
      </div>

      {loading ? <div className="card">Loading bookings…</div> : bookings.length === 0 ? (
        <div className="card text-muted">No bookings are available.</div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {bookings.map(booking => {
            const assigned = booking.assignedStaff || []
            return (
              <article key={booking._id} className="card" style={{ borderLeft: '4px solid #c9a227' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ color: '#0d2461', fontWeight: 800, fontSize: 16 }}>{booking.bookingId} · {booking.client}</div>
                    <div style={{ color: '#475569', marginTop: 5 }}>{booking.pkg}{booking.etype ? ` · ${booking.etype}` : ''}</div>
                  </div>
                  <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', alignSelf: 'flex-start' }}>{booking.status}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginTop: 14, fontSize: 13 }}>
                  <div><strong>Date:</strong> {booking.date || booking.eventDateFrom || 'Not set'}</div>
                  <div><strong>Time:</strong> {booking.time || 'Not set'}</div>
                  <div><strong>Venue:</strong> {booking.venue || 'Not set'}</div>
                  {booking.address && <div><strong>Address:</strong> {booking.address}</div>}
                  {booking.phone && <div><strong>Client phone:</strong> {booking.phone}</div>}
                  {booking.email && <div><strong>Client email:</strong> {booking.email}</div>}
                  {booking.lawns?.length > 0 && <div><strong>Areas:</strong> {booking.lawns.join(', ')}</div>}
                </div>
                {booking.notes && <div style={{ marginTop: 12, color: '#475569', fontSize: 13 }}><strong>Work notes:</strong> {booking.notes}</div>}

                <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <strong>Assigned:</strong>{' '}
                      {assigned.filter(Boolean).length ? assigned.filter(Boolean).map(account => account.name || account.email).join(', ') : 'No Staff assigned'}
                    </div>
                    <button className="btn btn-outline-primary btn-sm" onClick={() => openAssignment(booking)}>
                      Assign Staff
                    </button>
                  </div>

                  {editingBooking === booking._id && (
                    <div style={{ marginTop: 12, padding: 10, border: '1px solid #cbd5e1', borderRadius: 8, display: 'grid', gap: 8 }}>
                      {staff.length === 0 ? <span className="text-muted">Create a Staff account before assigning work.</span> : staff.map(member => (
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
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                        <button className="btn btn-light btn-sm" onClick={() => setEditingBooking(null)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={() => saveAssignment(booking)} disabled={saving}>
                          {saving ? 'Saving…' : 'Save assignment'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
