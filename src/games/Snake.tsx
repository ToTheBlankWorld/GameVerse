import { useState, useEffect, useCallback, useRef } from 'react';

type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Pos = { x: number; y: number };

const GRID = 20;
const SPEED_LEVELS = [200, 150, 100, 75, 50];

function rnd() {
  return { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
}

function eqPos(a: Pos, b: Pos) { return a.x === b.x && a.y === b.y; }

export default function Snake() {
  const [snake, setSnake] = useState<Pos[]>([{ x: 10, y: 10 }]);
  const [, setDir] = useState<Dir>('RIGHT');
  const [food, setFood] = useState<Pos>({ x: 15, y: 10 });
  const [bonus, setBonus] = useState<Pos | null>(null);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [level, setLevel] = useState(0);
  const [dead, setDead] = useState(false);
  const dirRef = useRef<Dir>('RIGHT');
  const bonusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [bonusVisible, setBonusVisible] = useState(false);

  const spawnBonus = useCallback(() => {
    if (bonusTimer.current) clearTimeout(bonusTimer.current);
    const b = rnd();
    setBonus(b);
    setBonusVisible(true);
    bonusTimer.current = setTimeout(() => { setBonus(null); setBonusVisible(false); }, 5000);
  }, []);

  const reset = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setDir('RIGHT');
    dirRef.current = 'RIGHT';
    setFood({ x: 15, y: 10 });
    setBonus(null);
    setBonusVisible(false);
    setScore(0);
    setLevel(0);
    setDead(false);
    setRunning(false);
  }, []);

  const start = () => { setRunning(true); setDead(false); };

  useEffect(() => {
    if (!running || dead) return;

    const tick = () => {
      setSnake(prev => {
        const head = prev[0];
        const d = dirRef.current;
        const next: Pos = {
          x: (head.x + (d === 'RIGHT' ? 1 : d === 'LEFT' ? -1 : 0) + GRID) % GRID,
          y: (head.y + (d === 'DOWN' ? 1 : d === 'UP' ? -1 : 0) + GRID) % GRID,
        };

        if (prev.slice(1).some(s => eqPos(s, next))) {
          setDead(true);
          setRunning(false);
          setScore(sc => { setBest(b => Math.max(b, sc)); return sc; });
          return prev;
        }

        const newSnake = [next, ...prev];
        let ate = false;

        setFood(f => {
          if (eqPos(next, f)) {
            ate = true;
            setScore(s => {
              const ns = s + 10;
              setLevel(Math.min(4, Math.floor(ns / 50)));
              if (ns % 30 === 0) spawnBonus();
              return ns;
            });
            return rnd();
          }
          return f;
        });

        setBonus(b => {
          if (b && eqPos(next, b)) {
            ate = true;
            setBonusVisible(false);
            setScore(s => s + 50);
            return null;
          }
          return b;
        });

        if (!ate) newSnake.pop();
        return newSnake;
      });
    };

    const id = setInterval(tick, SPEED_LEVELS[level]);
    return () => clearInterval(id);
  }, [running, dead, level, spawnBonus]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT',
        w: 'UP', s: 'DOWN', a: 'LEFT', d: 'RIGHT',
      };
      const next = map[e.key];
      if (!next) return;
      e.preventDefault();
      const opposites: Record<Dir, Dir> = { UP:'DOWN', DOWN:'UP', LEFT:'RIGHT', RIGHT:'LEFT' };
      if (opposites[next] !== dirRef.current) {
        dirRef.current = next;
        setDir(next);
      }
      if (!running && !dead) start();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [running, dead]);

  const cells = Array(GRID * GRID).fill(null);

  const getCell = (idx: number) => {
    const x = idx % GRID, y = Math.floor(idx / GRID);
    const isHead = snake[0] && eqPos(snake[0], { x, y });
    const isBody = snake.slice(1).some(s => eqPos(s, { x, y }));
    const isFood = eqPos(food, { x, y });
    const isBonus = bonus && eqPos(bonus, { x, y }) && bonusVisible;
    const segIdx = snake.findIndex(s => eqPos(s, { x, y }));
    const fade = segIdx > 0 ? Math.max(0.3, 1 - segIdx / snake.length) : 1;

    if (isHead) return <div className="w-full h-full rounded-sm bg-green-400 shadow-[0_0_6px_#00ff88] z-10 flex items-center justify-center text-[8px]">👀</div>;
    if (isBody) return <div className="w-full h-full rounded-sm" style={{ background: `rgba(0,255,136,${fade})`, boxShadow: `0 0 4px rgba(0,255,136,${fade * 0.5})` }} />;
    if (isFood) return <div className="w-full h-full flex items-center justify-center text-sm animate-pulse">🍎</div>;
    if (isBonus) return <div className="w-full h-full flex items-center justify-center text-sm animate-bounce">⭐</div>;
    return null;
  };

  const dBtn = (d: Dir, label: string) => (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        const opposites: Record<Dir, Dir> = { UP:'DOWN', DOWN:'UP', LEFT:'RIGHT', RIGHT:'LEFT' };
        if (opposites[d] !== dirRef.current) { dirRef.current = d; setDir(d); }
        if (!running && !dead) start();
      }}
      className="w-12 h-12 bg-slate-800 border border-green-700 rounded-xl text-green-400 text-xl font-bold hover:bg-green-900/30 active:scale-90 transition-all select-none"
    >{label}</button>
  );

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Stats */}
      <div className="flex gap-6">
        {[{l:'SCORE', v:score, c:'neon-text-green'},{l:'BEST', v:best, c:'neon-text-yellow'},{l:'LEVEL', v:level+1, c:'neon-text-purple'}].map(s => (
          <div key={s.l} className="bg-slate-900/70 rounded-xl px-4 py-2 border border-slate-700 text-center">
            <div className="text-slate-500 text-[10px] font-pixel">{s.l}</div>
            <div className={`text-2xl font-pixel ${s.c}`}>{s.v}</div>
          </div>
        ))}
        <div className="bg-slate-900/70 rounded-xl px-4 py-2 border border-slate-700 text-center">
          <div className="text-slate-500 text-[10px] font-pixel">LENGTH</div>
          <div className="text-2xl font-pixel neon-text-blue">{snake.length}</div>
        </div>
      </div>

      {/* Grid */}
      <div className="relative" style={{ width: GRID * 20, height: GRID * 20 }}>
        <div
          className="grid border border-green-900/40 rounded-lg overflow-hidden bg-slate-950"
          style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)`, width: GRID * 20, height: GRID * 20 }}
        >
          {cells.map((_, i) => (
            <div key={i} className="snake-cell relative" style={{ width: 20, height: 20 }}>
              {getCell(i)}
            </div>
          ))}
        </div>
        {!running && !dead && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 rounded-lg gap-4">
            <div className="font-pixel text-green-400 text-lg neon-text-green">🐍 SNAKE</div>
            <div className="text-slate-400 text-sm font-rajdhani">Arrow keys / WASD to move</div>
            <button onClick={start} className="px-6 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg font-pixel text-sm neon-border-green transition-all">
              START
            </button>
          </div>
        )}
        {dead && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 rounded-lg gap-4">
            <div className="font-pixel text-red-400 text-lg animate-glitch">💀 GAME OVER</div>
            <div className="font-pixel text-yellow-400 text-sm">Score: {score}</div>
            <button onClick={reset} className="px-6 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg font-pixel text-sm transition-all">
              RETRY
            </button>
          </div>
        )}
      </div>

      {/* Mobile controls */}
      <div className="flex flex-col items-center gap-1 mt-2">
        <div>{dBtn('UP', '▲')}</div>
        <div className="flex gap-2">{dBtn('LEFT', '◄')}{dBtn('DOWN', '▼')}{dBtn('RIGHT', '►')}</div>
      </div>

      <div className="text-slate-500 text-xs font-rajdhani">⭐ Bonus star = 50 pts | Appears every 30 pts</div>
    </div>
  );
}
