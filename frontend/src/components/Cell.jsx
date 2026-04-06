import React from 'react';

export default function Cell({ value, onClick, isWinning, disabled, size }) {
  return (
    <button
      className={[
        'cell',
        value       ? 'cell--filled'  : '',
        isWinning   ? 'cell--winning' : '',
        value === 'X' ? 'cell--x'    : '',
        value === 'O' ? 'cell--o'    : '',
      ].join(' ')}
      onClick={onClick}
      disabled={disabled || !!value}
      style={{ '--fs': `clamp(10px, ${44 / size}vw, 52px)` }}
    >
      {value && <span className="cell-symbol">{value}</span>}
    </button>
  );
}
