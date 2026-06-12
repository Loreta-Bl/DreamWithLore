import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDashboardPath, roleLabel } from '../utils/roles';

export default function AuthModal({ show, onClose }) {
  const { user, role, orders, login, register, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });

  if (!show) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.ok) {
      showToast(`Welcome back, ${result.user.name}!`, 'success');
      onClose();
      navigate(getDashboardPath(result.user.role));
    } else {
      showToast('Invalid email or password!', 'error');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      showToast('Passwords do not match!', 'error');
      return;
    }
    if (form.password.length < 8) {
      showToast('Password must be at least 8 characters!', 'error');
      return;
    }
    const result = await register({ name: form.name, email: form.email, password: form.password });
    if (result.ok) {
      showToast(`Welcome, ${form.name}! Account created.`, 'success');
      onClose();
      navigate(getDashboardPath(result.user.role));
    } else {
      showToast(result.error || 'Registration failed', 'error');
    }
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{user ? 'My Account' : mode === 'login' ? 'Sign In' : 'Create Account'}</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {user ? (
              <div className="text-center">
                <div className="user-avatar"><i className="fas fa-user" /></div>
                <h4>Welcome, {user.name}!</h4>
                <p className="text-muted">{roleLabel(role)} account</p>
                <Link to={getDashboardPath(role)} className="btn btn-primary-custom mt-3" onClick={onClose}>
                  <i className="fas fa-gauge-high" /> Go to Dashboard
                </Link>
                {orders.length > 0 && (
                  <div>
                    <h6 className="mt-4">My Orders</h6>
                    {orders.slice(-5).reverse().map((o) => (
                      <div key={o.id} className="order-history-item">
                        <span>#{o.id}</span>
                        <span>{new Date(o.date).toLocaleDateString('en-US')}</span>
                        <span>${o.total?.toFixed(2)}</span>
                        <span className="badge bg-success">{o.status}</span>
                      </div>
                    ))}
                  </div>
                )}
                <button type="button" className="btn btn-outline-custom mt-3" onClick={() => { logout(); showToast('Logged out!', 'info'); }}>
                  <i className="fas fa-sign-out-alt" /> Logout
                </button>
              </div>
            ) : mode === 'login' ? (
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-primary-custom w-100">Sign In</button>
                <p className="text-center mt-3">
                  Don&apos;t have an account? <a href="#" onClick={(e) => { e.preventDefault(); setMode('register'); }}>Create Account</a>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-control" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-primary-custom w-100">Create Account</button>
                <p className="text-center mt-3">
                  Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setMode('login'); }}>Sign In</a>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
