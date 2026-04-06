import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';

export default function Settings() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleClearHistory = async () => {
    if (!window.confirm('Clear all game history?')) return;
    try {
      await api.delete('/games');
      alert('History cleared!');
    } catch {
      alert('Failed to clear history');
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="page settings-page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Manage your preferences</p>
      </div>

      <div className="settings-grid">
        {/* Profile */}
        <div className="settings-card">
          <h3 className="settings-card-title">👤 Profile</h3>
          <div className="profile-row">
            <div className="profile-avatar-lg">{user?.username[0].toUpperCase()}</div>
            <div>
              <div className="profile-name">{user?.username}</div>
              <div className="profile-email">{user?.email}</div>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="settings-card">
          <h3 className="settings-card-title">🎨 Appearance</h3>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Dark Mode</div>
              <div className="settings-row-desc">Toggle between dark and light theme</div>
            </div>
            <button className="theme-toggle" onClick={toggle}>
              <span className={`toggle-track ${dark ? 'toggle-track--on' : ''}`}>
                <span className="toggle-thumb">{dark ? '🌙' : '☀️'}</span>
              </span>
            </button>
          </div>
        </div>

        {/* Data */}
        <div className="settings-card">
          <h3 className="settings-card-title">🗄️ Data</h3>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Game History</div>
              <div className="settings-row-desc">Permanently delete all your game records</div>
            </div>
            <button className="btn-danger-sm" onClick={handleClearHistory}>Clear All</button>
          </div>
        </div>

        {/* Account */}
        <div className="settings-card">
          <h3 className="settings-card-title">🔐 Account</h3>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Sign Out</div>
              <div className="settings-row-desc">Log out of your account</div>
            </div>
            <button className="btn-danger-sm" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </div>
  );
}
