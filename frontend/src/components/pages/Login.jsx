import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            toast.success('Logged in successfully');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="d-flex flex-column justify-content-center align-items-center px-3" style={{ minHeight: '100vh', background: 'linear-gradient(90deg, #071641, #1d3a89)', position: 'relative', overflow: 'hidden' }}>

            {/* Decorative circles */}
            <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: 300, height: 300, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.07)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '80px', left: '40px', width: 200, height: 200, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '60px', right: '-60px', width: 260, height: 260, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.07)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '160px', right: '80px', width: 160, height: 160, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', pointerEvents: 'none' }} />

            {/* Logo + Brand row */}
<div className="d-flex flex-column align-items-center text-center mb-4">
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10 }}>
        <img
            src="/Logo1.png"
            alt="Utopia Lawn Management"
            style={{
                width: 120,
                height: 120,
                borderRadius: 16,
                objectFit: 'contain',
            }}
        />
    </div>

    {/* Golden divider */}
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '6px 0' }}>
        <div style={{ width: 28, height: 1, background: 'rgba(201,162,39,0.5)' }} />
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(201,162,39,0.7)' }} />
        <div style={{ width: 28, height: 1, background: 'rgba(201,162,39,0.5)' }} />
    </div>

    <h1 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '8px 0 0' }}>Utopia Lawn Management</h1>
</div>

            {/* Card */}
            <div className="card shadow-sm w-100" style={{ maxWidth: '460px', borderRadius: '16px', border: 'none', background: '#f0f3fa', padding: '36px 40px' }}>
                <h5 className="fw-bold mb-4" style={{ color: '#0d2461', fontSize: 20 }}>Sign In to your account</h5>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label fw-bold" style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280' }}>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="form-control" placeholder="you@example.com" required style={{ border: '2px solid #3b5fcc', borderRadius: 8, padding: '11px 14px' }} />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-bold" style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280' }}>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="form-control" placeholder="Enter password" required style={{ border: '1.5px solid #d1d9ef', borderRadius: 8, padding: '11px 14px' }} />
                    </div>
                    <button type="submit" className="btn w-100 d-flex align-items-center justify-content-center gap-2" style={{ background: 'linear-gradient(90deg, #1a3a8f, #2a52c9)', color: 'white', fontWeight: 'bold', borderRadius: 8, padding: '12px', fontSize: 15, boxShadow: '0 4px 16px rgba(26,58,143,0.4)' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        Sign In
                    </button>
                </form>
            </div>

            {/* Footer */}
            <div style={{ marginTop: 24, fontSize: 12, color: 'rgba(180,200,255,0.45)' }}>
                © Utopia Lawn Management
            </div>
        </div>
    );
}