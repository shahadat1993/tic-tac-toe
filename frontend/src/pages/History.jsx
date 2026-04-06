import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const RESULT_LABEL = { win: '🏆 Win', loss: '💀 Loss', draw: '🤝 Draw' };
const RESULT_CLASS  = { win: 'badge--win', loss: 'badge--loss', draw: 'badge--draw' };
const MODE_LABEL    = { pvp: '👥 PvP', pvc: '🤖 vs AI' };

export default function History() {
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);

  const fetchHistory = async (p = 1) => {
    setLoading(true);
    try {
      const r = await api.get(`/games/history?page=${p}&limit=15`);
      setData(r.data);
      setPage(p);
    } catch { /* silently fail */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHistory(1); }, []);

  const deleteOne = async (id) => {
    if (!window.confirm('Delete this game record?')) return;
    try {
      await api.delete(`/games/${id}`);
      fetchHistory(page);
    } catch { alert('Delete failed'); }
  };

  const clearAll = async () => {
    if (!window.confirm('Delete ALL game history? This cannot be undone.')) return;
    try {
      await api.delete('/games');
      fetchHistory(1);
    } catch { alert('Clear failed'); }
  };

  const fmt = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
      + ' ' + d.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' });
  };

  if (loading && !data) return <div className="page"><div className="loading-spinner">⟳</div></div>;

  const { games = [], stats = {}, pages = 1 } = data || {};

  return (
    <div className="page history-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Game History</h1>
          <p className="page-sub">{stats.total || 0} total games played</p>
        </div>
        {games.length > 0 && (
          <button className="btn-danger-sm" onClick={clearAll}>🗑 Clear All</button>
        )}
      </div>

      {/* Stats bar */}
      <div className="stats-row">
        <div className="stat-chip stat-chip--win">🏆 {stats.wins || 0} Wins</div>
        <div className="stat-chip stat-chip--loss">💀 {stats.losses || 0} Losses</div>
        <div className="stat-chip stat-chip--draw">🤝 {stats.draws || 0} Draws</div>
        {stats.total > 0 && (
          <div className="stat-chip stat-chip--rate">
            📈 {Math.round((stats.wins / stats.total) * 100)}% WR
          </div>
        )}
      </div>

      {games.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎮</div>
          <h3>No games yet</h3>
          <p>Play some games to see your history here</p>
          <button className="btn-primary" onClick={() => navigate('/')}>Play Now</button>
        </div>
      ) : (
        <>
          <div className="history-table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Result</th>
                  <th>Mode</th>
                  <th>Grid</th>
                  <th>Symbol</th>
                  <th>Moves</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {games.map((g, i) => (
                  <tr key={g._id} className="history-row">
                    <td className="td-num">{(page - 1) * 15 + i + 1}</td>
                    <td><span className={`badge ${RESULT_CLASS[g.result]}`}>{RESULT_LABEL[g.result]}</span></td>
                    <td>{MODE_LABEL[g.mode]}</td>
                    <td><span className="grid-tag">{g.gridSize}×{g.gridSize}</span></td>
                    <td><span className={`sym sym--${g.playerSymbol?.toLowerCase()}`}>{g.playerSymbol || '—'}</span></td>
                    <td>{g.moves}</td>
                    <td className="td-date">{fmt(g.createdAt)}</td>
                    <td>
                      <button className="del-btn" onClick={() => deleteOne(g._id)} title="Delete">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page === 1}     onClick={() => fetchHistory(page - 1)}>‹ Prev</button>
              <span className="page-info">Page {page} / {pages}</span>
              <button className="page-btn" disabled={page === pages} onClick={() => fetchHistory(page + 1)}>Next ›</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
