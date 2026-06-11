import { useState, useCallback } from 'react';

interface Cell {
  mine: boolean; revealed: boolean; flagged: boolean; neighbors: number;
}

type Difficulty = 'easy' | 'medium' | 'hard';
const CONFIGS: Record<Difficulty, { rows: number; cols: number; mines: number }> = {
  easy:   { rows: 9,  cols: 9,  mines: 10 },
  medium: { rows: 12, cols: 12, mines: 25 },
  hard:   { rows: 14, cols: 14, mines: 40 },
};

function buildGrid(rows: number, cols: number, mines: number, firstR: number, firstC: number): Cell[][] {
  const grid: Cell[][] = Array(rows).fill(null).map(() =>
    Array(cols).fill(null).map(() => ({ mine: false, revealed: false, flagged: false, neighbors: 0 }))
  );

  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (grid[r][c].mine) continue;
    if (Math.abs(r - firstR) <= 1 && Math.abs(c - firstC) <= 1) continue;
    grid[r][c].mine = true;
    placed++;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].mine) count++;
        }
      }
      grid[r][c].neighbors = count;
    }
  }
  return grid;
}

function revealFlood(grid: Cell[][], r: number, c: number, rows: number, cols: number) {
  const stack = [[r, c]];
  const visited = new Set<string>();
  while (stack.length) {
    const [cr, cc] = stack.pop()!;
    const key = `${cr},${cc}`;
    if (visited.has(key)) continue;
    visited.add(key);
    const cell = grid[cr][cc];
    if (cell.flagged) continue;
    cell.revealed = true;
    if (cell.neighbors === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = cr + dr, nc = cc + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].revealed) {
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
}

const NUM_COLORS: Record<number, string> = {
  1: 'text-blue-400', 2: 'text-green-400', 3: 'text-red-400',
  4: 'text-purple-400', 5: 'text-red-700', 6: 'text-cyan-400', 7: 'text-pink-400', 8: 'text-gray-400'
};

export default function Minesweeper() {
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [grid, setGrid] = useState<Cell[][] | null>(null);
  const [, setStarted] = useState(false);
  const [dead, setDead] = useState(false);
  const [won, setWon] = useState(false);
  const [time, setTime] = useState(0);
  const [timerRef] = useState<{id: ReturnType<typeof setInterval> | null}>({ id: null });
  const [flags, setFlags] = useState(0);
  const [firstClick, setFirstClick] = useState(true);
  const [explodedCell, setExplodedCell] = useState<string | null>(null);

  const cfg = CONFIGS[diff];

  const startTimer = () => {
    if (timerRef.id) clearInterval(timerRef.id);
    timerRef.id = setInterval(() => setTime(t => t + 1), 1000);
  };

  const stopTimer = useCallback(() => {
    if (timerRef.id) { clearInterval(timerRef.id); timerRef.id = null; }
  }, [timerRef]);

  const reset = useCallback((_d: Difficulty = diff) => {
    stopTimer();
    setGrid(null);
    setStarted(false);
    setDead(false);
    setWon(false);
    setTime(0);
    setFlags(0);
    setFirstClick(true);
    setExplodedCell(null);
  }, [diff, stopTimer]);

  const handleClick = (r: number, c: number) => {
    if (dead || won) return;
    let g = grid;
    let isFirst = firstClick;

    if (!g) {
      const newG = buildGrid(cfg.rows, cfg.cols, cfg.mines, r, c);
      g = newG;
      setGrid(newG);
    }

    if (isFirst) {
      setFirstClick(false);
      isFirst = false;
      startTimer();
      setStarted(true);
    }

    const cell = g[r][c];
    if (cell.revealed || cell.flagged) return;

    const newGrid = g.map(row => row.map(c2 => ({ ...c2 })));

    if (newGrid[r][c].mine) {
      // Reveal all mines
      newGrid.forEach(row => row.forEach(c2 => { if (c2.mine) c2.revealed = true; }));
      newGrid[r][c].revealed = true;
      setGrid(newGrid);
      setDead(true);
      setExplodedCell(`${r},${c}`);
      stopTimer();
      return;
    }

    revealFlood(newGrid, r, c, cfg.rows, cfg.cols);
    setGrid(newGrid);

    // Check win
    const unrevealed = newGrid.flat().filter(c2 => !c2.revealed && !c2.mine);
    if (unrevealed.length === 0) {
      setWon(true);
      stopTimer();
    }
  };

  const handleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (dead || won) return;
    const g = grid || buildGrid(cfg.rows, cfg.cols, cfg.mines, r, c);
    if (!grid) setGrid(g);
    const cell = g[r][c];
    if (cell.revealed) return;
    const newGrid = g.map(row => row.map(c2 => ({ ...c2 })));
    newGrid[r][c].flagged = !newGrid[r][c].flagged;
    setFlags(f => newGrid[r][c].flagged ? f + 1 : f - 1);
    setGrid(newGrid);
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
  const minesLeft = cfg.mines - flags;

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Difficulty */}
      <div className="flex gap-3">
        {(['easy','medium','hard'] as Difficulty[]).map(d => (
          <button key={d} onClick={() => { setDiff(d); reset(d); }}
            className={`px-5 py-2 rounded-lg font-orbitron font-bold text-sm transition-all capitalize ${
              diff === d ? 'bg-orange-700 neon-border-pink text-white' : 'bg-slate-800 text-slate-400 border border-slate-600 hover:border-orange-500'
            }`}>{d}
          </button>
        ))}
      </div>

      {/* Stats bar */}
      <div className="flex gap-4 items-center bg-slate-900 rounded-xl px-6 py-3 border border-slate-700">
        <span className="font-pixel text-red-400 text-sm">💣 {minesLeft}</span>
        <span className={`font-pixel text-lg ${dead ? 'text-5xl' : won ? 'text-4xl' : 'cursor-pointer hover:scale-110 transition-all text-3xl'}`}
          onClick={() => reset()}>
          {dead ? '💀' : won ? '😎' : '🙂'}
        </span>
        <span className="font-pixel text-blue-400 text-sm">⏱ {fmt(time)}</span>
      </div>

      {/* Grid */}
      <div className="overflow-auto max-h-[420px]">
        <div className="inline-block border-2 border-slate-600 bg-slate-800 p-0.5">
          {(grid || Array(cfg.rows).fill(null).map(() => Array(cfg.cols).fill({ mine: false, revealed: false, flagged: false, neighbors: 0 }))).map((row, r) => (
            <div key={r} className="flex">
              {row.map((cell: Cell, c: number) => {
                const isExploded = explodedCell === `${r},${c}`;
                return (
                  <button
                    key={c}
                    onClick={() => handleClick(r, c)}
                    onContextMenu={(e) => handleFlag(e, r, c)}
                    className={`w-7 h-7 text-xs font-bold border border-slate-600/40 flex items-center justify-center select-none transition-all ${
                      cell.revealed
                        ? isExploded
                          ? 'bg-red-600 shadow-[0_0_10px_red]'
                          : cell.mine ? 'bg-red-900/60' : 'bg-slate-700'
                        : 'bg-slate-600 hover:bg-slate-500 cursor-pointer active:bg-slate-700 border-t-slate-400 border-l-slate-400 border-b-slate-800 border-r-slate-800'
                    }`}
                  >
                    {cell.revealed
                      ? cell.mine ? '💣' : cell.neighbors > 0 ? <span className={NUM_COLORS[cell.neighbors]}>{cell.neighbors}</span> : ''
                      : cell.flagged ? '🚩' : ''}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Overlays */}
      {(dead || won) && (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50">
          <div className={`bg-slate-900 rounded-2xl p-8 text-center animate-zoomIn ${dead ? 'neon-border-pink' : 'neon-border-green'}`}>
            <div className="text-6xl mb-4">{dead ? '💀' : '🏆'}</div>
            <div className={`font-pixel text-xl mb-2 ${dead ? 'neon-text-pink' : 'neon-text-green'}`}>
              {dead ? 'BOOM! GAME OVER!' : 'YOU WIN!'}
            </div>
            <div className="text-slate-300 font-rajdhani mb-4">Time: {fmt(time)}</div>
            <button onClick={() => reset()}
              className={`px-8 py-3 rounded-xl font-pixel text-sm transition-all text-white ${dead ? 'bg-red-700 hover:bg-red-600' : 'bg-green-700 hover:bg-green-600'}`}>
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}

      <div className="text-slate-500 text-xs font-rajdhani">Left click = reveal | Right click = flag 🚩</div>
    </div>
  );
}
