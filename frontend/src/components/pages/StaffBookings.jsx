import { useCallback, useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function StaffBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const loadBookings = useCallback(async () => {
    try {
      const { data } = await api.get('/bookings')
      setBookings(data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load your assigned bookings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  return (
    <div className="page-wrap">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ color: '#0d2461', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>My Assigned Work</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Only bookings assigned to your account are shown here.</p>
      </div>

      {loading ? (
        <div className="card">Loading your bookings…</div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ color: '#64748b' }}>No bookings have been assigned to you yet.</div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {bookings.map(booking => (
            <article key={booking._id} className="card" style={{ borderLeft: '4px solid #c9a227' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ color: '#0d2461', fontWeight: 800, fontSize: 16 }}>
                    {booking.bookingId} · {booking.client}
                  </div>
                  <div style={{ marginTop: 6, color: '#475569' }}>{booking.pkg}{booking.etype ? ` · ${booking.etype}` : ''}</div>
                </div>
                <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', alignSelf: 'flex-start' }}>
                  {booking.status}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginTop: 14, fontSize: 13 }}>
                <div><strong>Date:</strong> {booking.date || booking.eventDateFrom || 'Not set'}</div>
                <div><strong>Time:</strong> {booking.time || 'Not set'}</div>
                <div><strong>Venue:</strong> {booking.venue || 'Not set'}</div>
                {booking.address && <div><strong>Address:</strong> {booking.address}</div>}
                {booking.lawns?.length > 0 && <div><strong>Areas:</strong> {booking.lawns.join(', ')}</div>}
                {booking.phone && <div><strong>Client phone:</strong> {booking.phone}</div>}
              </div>
              {booking.notes && <div style={{ marginTop: 12, color: '#475569', fontSize: 13 }}><strong>Work notes:</strong> {booking.notes}</div>}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
