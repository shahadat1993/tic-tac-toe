import React, { useState, useEffect, useRef, useCallback } from 'react';
import Cell from '../components/Cell';
import Popup from '../components/Popup';
import { calculateWinner, getBestMove } from '../utils/gameLogic';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

// ── Setup step ────────────────────────────────────────────────────────────────
function Setup({ onStart }) {
  const [mode,   setMode]   = useState(null);
  const [symbol, setSymbol] = useState(null);
  const [size,   setSize]   = useState(3);

  const canStart = mode && (mode === 'pvp' || symbol);

  return (
    <div className="setup-page">
      <div className="setup-card">
        <div className="setup-header">
          <span className="setup-icon">✦</span>
          <h2 className="setup-title">New Game</h2>
          <p className="setup-sub">Configure your match</p>
        </div>

        {/* Mode */}
        <div className="setup-section">
          <label className="setup-label">Game Mode</label>
          <div className="mode-grid">
            <button
              className={`mode-btn ${mode === 'pvp' ? 'mode-btn--active' : ''}`}
              onClick={() => { setMode('pvp'); setSymbol(null); }}
            >
              <span className="mode-icon">👥</span>
              <span className="mode-name">Player vs Player</span>
              <span className="mode-desc">Two players, one board</span>
            </button>
            <button
              className={`mode-btn ${mode === 'pvc' ? 'mode-btn--active' : ''}`}
              onClick={() => setMode('pvc')}
            >
              <span className="mode-icon">🤖</span>
              <span className="mode-name">Player vs AI</span>
              <span className="mode-desc">Challenge the computer</span>
            </button>
          </div>
        </div>

        {/* Symbol (PvC only) */}
        {mode === 'pvc' && (
          <div className="setup-section setup-section--anim">
            <label className="setup-label">Your Symbol</label>
            <div className="symbol-grid">
              <button
                className={`symbol-btn symbol-btn--x ${symbol === 'X' ? 'symbol-btn--active' : ''}`}
                onClick={() => setSymbol('X')}
              >X</button>
              <button
                className={`symbol-btn symbol-btn--o ${symbol === 'O' ? 'symbol-btn--active' : ''}`}
                onClick={() => setSymbol('O')}
              >O</button>
            </div>
            {symbol && (
              <p className="symbol-note">
                You play as <strong>{symbol}</strong>, AI plays as <strong>{symbol === 'X' ? 'O' : 'X'}</strong>
              </p>
            )}
          </div>
        )}

        {/* Grid size */}
        {mode && (
          <div className="setup-section setup-section--anim">
            <label className="setup-label">Grid Size — <strong>{size}×{size}</strong></label>
            <div className="size-grid">
              {[3,4,5,6,7,8,9,10].map(n => (
                <button
                  key={n}
                  className={`size-btn ${size === n ? 'size-btn--active' : ''}`}
                  onClick={() => setSize(n)}
                >{n}</button>
              ))}
            </div>
          </div>
        )}

        <button
          className="setup-start-btn"
          disabled={!canStart}
          onClick={() => onStart({ mode, playerSymbol: mode === 'pvp' ? 'X' : symbol, size })}
        >
          Start Game ➜
        </button>
      </div>
    </div>
  );
}

// ── Sidebar panel ─────────────────────────────────────────────────────────────
function ScorePanel({ scores, mode, playerSymbol, xIsNext, gameOver, gridSize }) {
  const aiSymbol = playerSymbol === 'X' ? 'O' : 'X';
  return (
    <div className="score-panel">
      <h3 className="panel-title">Score Board</h3>

      <div className={`score-row score-row--x ${!gameOver && xIsNext ? 'score-row--active' : ''}`}>
        <div className="score-who">
          <span className="score-sym score-sym--x">X</span>
          <span className="score-name">{mode === 'pvc' && playerSymbol === 'X' ? 'You' : 'Player X'}</span>
        </div>
        <span className="score-val">{scores.X}</span>
      </div>

      <div className={`score-row score-row--o ${!gameOver && !xIsNext ? 'score-row--active' : ''}`}>
        <div className="score-who">
          <span className="score-sym score-sym--o">O</span>
          <span className="score-name">
            {mode === 'pvc'
              ? (playerSymbol === 'O' ? 'You' : '🤖 AI')
              : 'Player O'}
          </span>
        </div>
        <span className="score-val">{scores.O}</span>
      </div>

      <div className="score-row score-row--draw">
        <div className="score-who">
          <span className="score-sym score-sym--d">—</span>
          <span className="score-name">Draw</span>
        </div>
        <span className="score-val">{scores.Draw}</span>
      </div>

      <div className="grid-info-block">
        <div className="gi-row"><span>Grid</span><strong>{gridSize}×{gridSize}</strong></div>
        <div className="gi-row"><span>Cells</span><strong>{gridSize * gridSize}</strong></div>
        <div className="gi-row"><span>Win</span><strong>{gridSize} in a row</strong></div>
      </div>
    </div>
  );
}

// ── Main Game component ───────────────────────────────────────────────────────
export default function Game() {
  const { user } = useAuth();
  const [config, setConfig] = useState(null); // null = show setup

  // Board state
  const [squares,  setSquares]  = useState([]);
  const [xIsNext,  setXIsNext]  = useState(true);
  const [popup,    setPopup]    = useState(null);
  const [scores,   setScores]   = useState({ X: 0, O: 0, Draw: 0 });
  const [moveCount,setMoveCount]= useState(0);
  const [aiThinking,setAiThinking] = useState(false);

  // Popup lock — prevents double-fire
  const popupFiredRef = useRef(false);
  const startTimeRef  = useRef(null);

  const initBoard = useCallback((size) => {
    setSquares(Array(size * size).fill(null));
    setXIsNext(true);
    setMoveCount(0);
    setPopup(null);
    popupFiredRef.current = false;
    startTimeRef.current  = Date.now();
  }, []);

  const handleStart = (cfg) => {
    setConfig(cfg);
    setScores({ X: 0, O: 0, Draw: 0 });
    initBoard(cfg.size);
  };

  // Save game to backend
  const saveGame = useCallback(async (result, winnerSymbol, moves) => {
    if (!config) return;
    const duration = Math.floor((Date.now() - (startTimeRef.current || Date.now())) / 1000);
    try {
      await api.post('/games', {
        mode: config.mode,
        playerSymbol: config.playerSymbol,
        gridSize: config.size,
        result,
        winnerSymbol: winnerSymbol || null,
        moves,
        duration,
      });
    } catch { /* non-critical */ }
  }, [config]);

  // Check win / draw
  const result    = config ? calculateWinner(squares, config.size) : null;
  const isDraw    = !!config && !result && squares.length > 0 && squares.every(Boolean);
  const gameOver  = !!(result || isDraw);

  // Fire popup exactly once per game-end
  useEffect(() => {
    if (!config || popupFiredRef.current) return;
    if (result) {
      popupFiredRef.current = true;
      const r = result.winner === config.playerSymbol ? 'win'
              : config.mode === 'pvc'                  ? 'loss'
              : 'win'; // pvp second player wins
      setScores(s => ({ ...s, [result.winner]: s[result.winner] + 1 }));
      saveGame(r, result.winner, moveCount);
      setTimeout(() => setPopup({ type: 'win', winner: result.winner }), 350);
    } else if (isDraw) {
      popupFiredRef.current = true;
      setScores(s => ({ ...s, Draw: s.Draw + 1 }));
      saveGame('draw', null, moveCount);
      setTimeout(() => setPopup({ type: 'draw' }), 350);
    }
  }, [result, isDraw]); // eslint-disable-line

  // AI move
  useEffect(() => {
    if (!config || config.mode !== 'pvc' || gameOver) return;
    const aiSymbol = config.playerSymbol === 'X' ? 'O' : 'X';
    if ((xIsNext && aiSymbol === 'X') || (!xIsNext && aiSymbol === 'O')) {
      setAiThinking(true);
      const delay = 400 + Math.random() * 300;
      const timer = setTimeout(() => {
        const move = getBestMove(squares, config.size, aiSymbol);
        if (move >= 0) {
          const next = [...squares];
          next[move] = aiSymbol;
          setSquares(next);
          setXIsNext(x => !x);
          setMoveCount(m => m + 1);
        }
        setAiThinking(false);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [xIsNext, squares, config, gameOver]);

  const handleCellClick = (idx) => {
    if (!config || squares[idx] || gameOver) return;
    if (config.mode === 'pvc' && aiThinking) return;
    // In pvc, only allow player's turn
    if (config.mode === 'pvc') {
      const mySymbol = config.playerSymbol;
      const myTurn   = (mySymbol === 'X') === xIsNext;
      if (!myTurn) return;
    }
    const next = [...squares];
    next[idx] = xIsNext ? 'X' : 'O';
    setSquares(next);
    setXIsNext(x => !x);
    setMoveCount(m => m + 1);
  };

  const handlePlayAgain = () => {
    setPopup(null);
    popupFiredRef.current = false;
    if (config) initBoard(config.size);
  };

  const handleNewSetup = () => {
    setPopup(null);
    setConfig(null);
  };

  if (!config) return <Setup onStart={handleStart} />;

  const winLine    = result ? result.line : [];
  const aiSymbol   = config.playerSymbol === 'X' ? 'O' : 'X';
  const myTurn     = config.mode === 'pvc'
    ? (config.playerSymbol === 'X') === xIsNext
    : true;

  const statusText = gameOver
    ? (isDraw ? "It's a Draw!" : `Player ${result.winner} Wins!`)
    : aiThinking ? '🤖 AI is thinking…'
    : config.mode === 'pvc'
      ? (myTurn ? '🎯 Your turn' : '🤖 AI thinking…')
      : `Player ${xIsNext ? 'X' : 'O'}'s turn`;

  const statusCls = result ? (result.winner === 'X' ? 'status--x' : 'status--o')
                  : isDraw ? 'status--draw' : '';

  return (
    <div className="game-page">
      {/* Left sidebar */}
      <ScorePanel
        scores={scores}
        mode={config.mode}
        playerSymbol={config.playerSymbol}
        xIsNext={xIsNext}
        gameOver={gameOver}
        gridSize={config.size}
      />

      {/* Center board */}
      <div className="board-section">
        <div className={`status-bar ${statusCls}`}>
          <span className="status-dot" />
          <span className="status-text">{statusText}</span>
        </div>

        <div
          className={`board ${aiThinking ? 'board--thinking' : ''}`}
          style={{ gridTemplateColumns: `repeat(${config.size}, 1fr)`, '--gs': config.size }}
        >
          {squares.map((sq, i) => (
            <Cell
              key={i}
              value={sq}
              onClick={() => handleCellClick(i)}
              isWinning={winLine.includes(i)}
              disabled={gameOver || aiThinking || (!myTurn && config.mode === 'pvc')}
              size={config.size}
            />
          ))}
        </div>

        <div className="board-actions">
          <button className="reset-btn" onClick={handlePlayAgain}>↺ New Game</button>
          <button className="setup-btn"  onClick={handleNewSetup}>⚙ Change Setup</button>
        </div>
      </div>

      {/* Right panel */}
      <div className="right-panel">
        <div className="turn-card">
          <h3 className="panel-title">Current Turn</h3>
          <div className={`big-sym big-sym--${xIsNext ? 'x' : 'o'}`}>
            {xIsNext ? 'X' : 'O'}
          </div>
          <p className="turn-who">
            {config.mode === 'pvc'
              ? (myTurn ? `You (${config.playerSymbol})` : `AI (${aiSymbol})`)
              : `Player ${xIsNext ? 'X' : 'O'}`}
          </p>
        </div>

        {config.mode === 'pvc' && (
          <div className="info-card">
            <h3 className="panel-title">Match Info</h3>
            <div className="info-row"><span>You</span><strong className="sym-x">{config.playerSymbol}</strong></div>
            <div className="info-row"><span>AI</span><strong className="sym-o">{aiSymbol}</strong></div>
            <div className="info-row"><span>Mode</span><strong>vs AI</strong></div>
          </div>
        )}

        <div className="info-card">
          <h3 className="panel-title">This Game</h3>
          <div className="info-row"><span>Moves</span><strong>{moveCount}</strong></div>
          <div className="info-row"><span>Grid</span><strong>{config.size}×{config.size}</strong></div>
        </div>
      </div>

      {popup && (
        <Popup
          type={popup.type}
          winner={popup.winner}
          playerSymbol={config.mode === 'pvc' ? config.playerSymbol : popup.winner}
          onClose={handlePlayAgain}
        />
      )}
    </div>
  );
}
