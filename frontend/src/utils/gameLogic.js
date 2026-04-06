// ── Win checker ───────────────────────────────────────────────────────────────
export function calculateWinner(squares, size) {
  const lines = [];
  for (let r = 0; r < size; r++)
    lines.push(Array.from({ length: size }, (_, c) => r * size + c));
  for (let c = 0; c < size; c++)
    lines.push(Array.from({ length: size }, (_, r) => r * size + c));
  lines.push(Array.from({ length: size }, (_, i) => i * size + i));
  lines.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));

  for (const line of lines) {
    const [first, ...rest] = line;
    if (squares[first] && rest.every((idx) => squares[idx] === squares[first]))
      return { winner: squares[first], line };
  }
  return null;
}

// ── Score a board state ───────────────────────────────────────────────────────
function score(squares, size, aiSymbol, humanSymbol, depth) {
  const result = calculateWinner(squares, size);
  if (result?.winner === aiSymbol)    return 100 - depth;
  if (result?.winner === humanSymbol) return depth - 100;
  return 0;
}

// ── Minimax with alpha-beta (capped depth for large grids) ────────────────────
function minimax(squares, size, depth, isMax, alpha, beta, aiSymbol, humanSymbol, maxDepth) {
  const s = score(squares, size, aiSymbol, humanSymbol, depth);
  if (s !== 0 || depth === maxDepth || squares.every(Boolean)) return s;

  const empty = squares.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);

  if (isMax) {
    let best = -Infinity;
    for (const idx of empty) {
      squares[idx] = aiSymbol;
      best = Math.max(best, minimax(squares, size, depth + 1, false, alpha, beta, aiSymbol, humanSymbol, maxDepth));
      squares[idx] = null;
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const idx of empty) {
      squares[idx] = humanSymbol;
      best = Math.min(best, minimax(squares, size, depth + 1, true, alpha, beta, aiSymbol, humanSymbol, maxDepth));
      squares[idx] = null;
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

// ── Public: get best AI move ──────────────────────────────────────────────────
export function getBestMove(squares, size, aiSymbol) {
  const humanSymbol = aiSymbol === 'X' ? 'O' : 'X';
  // Limit depth so large grids stay fast
  const maxDepth = size <= 3 ? 9 : size <= 4 ? 4 : 2;

  const board = [...squares];
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return -1;

  // On first move for large grids, just pick center or random
  if (empty.length === size * size) {
    const center = Math.floor((size * size) / 2);
    return center;
  }

  let bestVal = -Infinity;
  let bestMove = empty[0];

  for (const idx of empty) {
    board[idx] = aiSymbol;
    const val = minimax(board, size, 0, false, -Infinity, Infinity, aiSymbol, humanSymbol, maxDepth);
    board[idx] = null;
    if (val > bestVal) { bestVal = val; bestMove = idx; }
  }
  return bestMove;
}
