import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form,    setForm]    = useState({ username: '', email: '', password: '', confirm: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.password.length < 6)       return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo-icon">✦</span>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-sub">Join and start playing today</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form className="auth-form" onSubmit={submit}>
          <div className="field">
            <label className="field-label">Username</label>
            <input className="field-input" type="text" name="username"
              placeholder="coolplayer" value={form.username} onChange={handle}
              minLength={3} maxLength={20} required />
          </div>
          <div className="field">
            <label className="field-label">Email</label>
            <input className="field-input" type="email" name="email"
              placeholder="you@example.com" value={form.email} onChange={handle} required />
          </div>
          <div className="field">
            <label className="field-label">Password</label>
            <input className="field-input" type="password" name="password"
              placeholder="••••••••" value={form.password} onChange={handle} required />
          </div>
          <div className="field">
            <label className="field-label">Confirm Password</label>
            <input className="field-input" type="password" name="confirm"
              placeholder="••••••••" value={form.confirm} onChange={handle} required />
          </div>
          <button className="auth-btn" disabled={loading}>
            {loading ? <span className="spin">⟳</span> : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
