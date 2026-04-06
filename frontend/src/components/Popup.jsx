import React, { useEffect, useRef } from 'react';

export default function Popup({ type, winner, playerSymbol, onClose }) {
  const closedRef = useRef(false);

  useEffect(() => {
    closedRef.current = false;
    return () => { closedRef.current = true; };
  }, []);

  const handleClose = () => {
    if (closedRef.current) return;
    closedRef.current = true;
    onClose();
  };

  let emoji, title, sub;
  if (type === 'draw') {
    emoji = '🤝'; title = "It's a Draw!"; sub = 'Great match — nobody wins this round.';
  } else if (winner === playerSymbol) {
    emoji = '🎉'; title = 'You Win!'; sub = 'Excellent move! Well played.';
  } else {
    emoji = '🤖'; title = winner ? `Player ${winner} Wins!` : 'Game Over';
    sub = winner === playerSymbol ? 'Excellent!' : 'Better luck next time!';
  }

  return (
    <div className="popup-overlay" onClick={handleClose}>
      <div className="popup-card" onClick={e => e.stopPropagation()}>
        <div className="popup-emoji">{emoji}</div>
        <h2 className="popup-title">{title}</h2>
        <p className="popup-sub">{sub}</p>
        <button className="popup-btn" onClick={handleClose}>Play Again</button>
      </div>
    </div>
  );
}
