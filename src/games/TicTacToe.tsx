import { useState, useCallback } from 'react';

type Player = 'X' | 'O' | null;
type Board = Player[];

const WINNING_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function checkWinner(board: Board): { winner: Player; combo: number[] | null } {
  for (const combo of WINNING_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo };
    }
  }
  return { winner: null, combo: null };
}

function minimax(board: Board, isMaximizing: boolean, depth: number): number {
  const { winner } = checkWinner(board);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (board.every(Boolean)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, false, depth + 1));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X';
        best = Math.min(best, minimax(board, true, depth + 1));
        board[i] = null;
      }
    }
    return best;
  }
}

function getBestMove(board: Board): number {
  let best = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O';
      const score = minimax(board, false, 0);
      board[i] = null;
      if (score > best) { best = score; move = i; }
    }
  }
  return move;
}

type Mode = 'pvp' | 'ai';

export default function TicTacToe() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [current, setCurrent] = useState<Player>('X');
  const [mode, setMode] = useState<Mode>('pvp');
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const [thinking, setThinking] = useState(false);
  const [lastMove, setLastMove] = useState<number | null>(null);

  const { winner, combo } = checkWinner(board);
  const isDraw = !winner && board.every(Boolean);

  const handleClick = useCallback((i: number) => {
    if (board[i] || winner || isDraw || thinking) return;
    if (mode === 'ai' && current === 'O') return;

    const newBoard = [...board];
    newBoard[i] = current;
    setBoard(newBoard);
    setLastMove(i);

    const { winner: w } = checkWinner(newBoard);
    const draw = !w && newBoard.every(Boolean);

    if (w) {
      setScores(s => ({ ...s, [w]: s[w as 'X'|'O'] + 1 }));
      return;
    }
    if (draw) {
      setScores(s => ({ ...s, draw: s.draw + 1 }));
      return;
    }

    const next: Player = current === 'X' ? 'O' : 'X';
    setCurrent(next);

    if (mode === 'ai' && next === 'O') {
      setThinking(true);
      setTimeout(() => {
        const aiBoard = [...newBoard];
        const move = getBestMove(aiBoard);
        if (move !== -1) {
          aiBoard[move] = 'O';
          setBoard(aiBoard);
          setLastMove(move);
          const { winner: aiW } = checkWinner(aiBoard);
          const aiDraw = !aiW && aiBoard.every(Boolean);
          if (aiW) setScores(s => ({ ...s, O: s.O + 1 }));
          else if (aiDraw) setScores(s => ({ ...s, draw: s.draw + 1 }));
          else setCurrent('X');
        }
        setThinking(false);
      }, 400);
    }
  }, [board, current, winner, isDraw, mode, thinking]);

  const reset = () => {
    setBoard(Array(9).fill(null));
    setCurrent('X');
    setLastMove(null);
  };

  const fullReset = () => {
    reset();
    setScores({ X: 0, O: 0, draw: 0 });
  };

  const cellStyle = (i: number) => {
    const isWin = combo?.includes(i);
    const isLast = lastMove === i;
    if (isWin) return 'bg-yellow-400/20 border-yellow-400 scale-110 shadow-lg shadow-yellow-400/50';
    if (isLast) return 'bg-purple-500/20 border-purple-400';
    return 'bg-slate-900/50 border-slate-600 hover:border-purple-500 hover:bg-purple-900/20';
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      {/* Mode selector */}
      <div className="flex gap-3">
        {(['pvp','ai'] as Mode[]).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); fullReset(); }}
            className={`px-6 py-2 rounded-lg font-orbitron font-bold text-sm transition-all ${
              mode === m
                ? 'bg-purple-600 text-white neon-border-purple'
                : 'bg-slate-800 text-slate-400 border border-slate-600 hover:border-purple-500'
            }`}
          >
            {m === 'pvp' ? '👥 PvP' : '🤖 vs AI'}
          </button>
        ))}
      </div>

      {/* Scoreboard */}
      <div className="flex gap-6 text-center">
        {[
          { label: mode === 'ai' ? '🧑 You' : '❌ X', key: 'X', color: 'neon-text-blue' },
          { label: '🤝 Draw', key: 'draw', color: 'neon-text-yellow' },
          { label: mode === 'ai' ? '🤖 AI' : '⭕ O', key: 'O', color: 'neon-text-pink' },
        ].map(s => (
          <div key={s.key} className="bg-slate-900/70 rounded-xl px-5 py-3 border border-slate-700">
            <div className="text-slate-400 text-xs font-pixel mb-1">{s.label}</div>
            <div className={`text-3xl font-pixel ${s.color}`}>{scores[s.key as keyof typeof scores]}</div>
          </div>
        ))}
      </div>

      {/* Status */}
      <div className="text-center font-orbitron text-lg">
        {winner ? (
          <span className="neon-text-green animate-pulse text-xl">
            🎉 {mode === 'ai' ? (winner === 'X' ? 'You Win!' : 'AI Wins!') : `Player ${winner} Wins!`}
          </span>
        ) : isDraw ? (
          <span className="neon-text-yellow text-xl">🤝 It's a Draw!</span>
        ) : thinking ? (
          <span className="neon-text-purple">🤖 AI is thinking...</span>
        ) : (
          <span className={current === 'X' ? 'neon-text-blue' : 'neon-text-pink'}>
            {current === 'X' ? '❌' : '⭕'} {mode === 'ai' && current === 'X' ? 'Your Turn' : mode === 'ai' ? 'AI Turn' : `Player ${current}'s Turn`}
          </span>
        )}
      </div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-slate-900/40 rounded-2xl neon-border-purple">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={!!winner || isDraw || !!cell || thinking}
            className={`w-24 h-24 rounded-xl border-2 text-5xl font-bold flex items-center justify-center transition-all duration-200 ${cellStyle(i)}`}
          >
            {cell && (
              <span className={`animate-zoomIn ${cell === 'X' ? 'neon-text-blue' : 'neon-text-pink'}`}>
                {cell === 'X' ? '✕' : '◯'}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          onClick={reset}
          className="px-6 py-2 bg-purple-700 hover:bg-purple-600 text-white rounded-lg font-orbitron font-bold transition-all neon-border-purple"
        >
          🔄 New Round
        </button>
        <button
          onClick={fullReset}
          className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-orbitron font-bold transition-all border border-slate-500"
        >
          🗑 Reset All
        </button>
      </div>
    </div>
  );
}
