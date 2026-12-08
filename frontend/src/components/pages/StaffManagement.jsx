import { useCallback, useContext, useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { AuthContext } from '../../context/AuthContext'

const emptyForm = { name: '', email: '', password: '', role: 'Staff' }

export default function StaffManagement() {
  const { user } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const isSuperAdmin = user?.role === 'SuperAdmin'
  const availableRoles = isSuperAdmin
    ? ['Staff', 'Manager', 'Admin']
    : user?.role === 'Admin'
      ? ['Staff', 'Manager']
      : ['Staff']

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/users')
      setUsers(data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load accounts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.post('/users', form)
      setUsers(current => [...current, data].sort((a, b) => a.name.localeCompare(b.name)))
      setForm(emptyForm)
      toast.success(`${data.role} account created. Share the temporary password with the user securely.`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create account')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-wrap">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ color: '#0d2461', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Staff & Accounts</h1>
        <p style={{ color: '#64748b', margin: 0 }}>
          {user?.role === 'Manager'
            ? 'Create Staff sign-in accounts, then assign them to bookings from your bookings page.'
            : 'Create sign-in accounts. Assign Staff members to bookings from Booking Details.'}
        </p>
      </div>

      <section className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ color: '#0d2461', fontSize: 17, fontWeight: 800, marginBottom: 16 }}>Create account</h2>
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-12 col-md-3">
            <label className="form-label">Full name</label>
            <input className="form-control" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} required />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label">Temporary password</label>
            <input type="password" className="form-control" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} minLength={8} required />
          </div>
          {availableRoles.length > 1 && (
            <div className="col-12 col-md-2">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={event => setForm({ ...form, role: event.target.value })}>
                {availableRoles.map(role => <option key={role} value={role}>{role}</option>)}
              </select>
            </div>
          )}
          <div className="col-12 col-md-auto d-flex align-items-end">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating…' : 'Create account'}
            </button>
          </div>
        </form>
        <small className="d-block mt-3 text-muted">Use a unique password of at least 8 characters and share it with the new user privately.</small>
      </section>

      <section className="card">
        <h2 style={{ color: '#0d2461', fontSize: 17, fontWeight: 800, marginBottom: 16 }}>Accounts</h2>
        {loading ? <div>Loading accounts…</div> : users.length === 0 ? <div className="text-muted">No accounts to show.</div> : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Created</th></tr></thead>
              <tbody>
                {users.map(account => (
                  <tr key={account._id}>
                    <td>{account.name}</td>
                    <td>{account.email}</td>
                    <td><span className="badge bg-primary">{account.role}</span></td>
                    <td>{account.createdAt ? new Date(account.createdAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
