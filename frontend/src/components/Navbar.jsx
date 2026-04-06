import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (p) => location.pathname === p;

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <span className="nav-logo-icon">✦</span>
        <span className="nav-logo-text">TicTacToe</span>
      </Link>

      {user && (
        <div className="nav-links">
          <Link to="/"        className={`nav-link ${isActive('/')        ? 'nav-link--active' : ''}`}>🎮 Play</Link>
          <Link to="/history" className={`nav-link ${isActive('/history') ? 'nav-link--active' : ''}`}>📜 History</Link>
          <Link to="/settings"className={`nav-link ${isActive('/settings')? 'nav-link--active' : ''}`}>⚙️ Settings</Link>
        </div>
      )}

      <div className="nav-right">
        <button className="theme-toggle" onClick={toggle} aria-label="Toggle theme">
          <span className={`toggle-track ${dark ? 'toggle-track--on' : ''}`}>
            <span className="toggle-thumb">{dark ? '🌙' : '☀️'}</span>
          </span>
        </button>

        {user ? (
          <div className="nav-user">
            <button className="nav-avatar-btn" onClick={() => setMenuOpen(o => !o)}>
              <span className="nav-avatar">{user.username[0].toUpperCase()}</span>
              <span className="nav-username">{user.username}</span>
              <span className="nav-caret">{menuOpen ? '▴' : '▾'}</span>
            </button>
            {menuOpen && (
              <div className="nav-dropdown">
                <div className="nav-dropdown-user">
                  <span className="nd-avatar">{user.username[0].toUpperCase()}</span>
                  <div>
                    <div className="nd-name">{user.username}</div>
                    <div className="nd-email">{user.email}</div>
                  </div>
                </div>
                <div className="nd-divider" />
                <Link to="/settings" className="nd-item" onClick={() => setMenuOpen(false)}>⚙️ Settings</Link>
                <Link to="/history"  className="nd-item" onClick={() => setMenuOpen(false)}>📜 History</Link>
                <div className="nd-divider" />
                <button className="nd-item nd-item--danger" onClick={handleLogout}>🚪 Logout</button>
              </div>
            )}
          </div>
        ) : (
          <div className="nav-auth-btns">
            <Link to="/login"    className="btn-ghost">Login</Link>
            <Link to="/register" className="btn-primary">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
