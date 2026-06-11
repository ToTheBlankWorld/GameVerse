import { useState, useEffect, useRef, useCallback } from 'react';

const HOLES = 9;
const MOLE_TYPES = [
  { emoji: '🐭', points: 10, speed: 1.0, label: 'Regular' },
  { emoji: '🐹', points: 20, speed: 0.7, label: 'Fast' },
  { emoji: '💣', points: -15, speed: 0.8, label: 'Bomb' },
  { emoji: '⭐', points: 50, speed: 0.5, label: 'Star' },
];

interface Mole { holeIdx: number; type: number; id: number; }

let moleIdCounter = 0;

export default function WhackAMole() {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [lives, setLives] = useState(3);
  const [moles, setMoles] = useState<Mole[]>([]);
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [splats, setSplats] = useState<{ id: number; holeIdx: number; emoji: string; color: string }[]>([]);
  const [combo, setCombo] = useState(0);
  const [comboDisplay, setComboDisplay] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const moleTimeouts = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const addSplat = (holeIdx: number, emoji: string, color: string) => {
    const id = moleIdCounter++;
    setSplats(s => [...s, { id, holeIdx, emoji, color }]);
    setTimeout(() => setSplats(s => s.filter(sp => sp.id !== id)), 800);
  };

  const removeMole = useCallback((moleId: number, missed = false) => {
    setMoles(prev => {
      const m = prev.find(mo => mo.id === moleId);
      if (!m) return prev;
      if (missed) {
        const mt = MOLE_TYPES[m.type];
        if (mt.points > 0) {
          setLives(l => {
            const nl = l - 1;
            if (nl <= 0) {
              setRunning(false);
              setScore(sc => { setBest(b => Math.max(b, sc)); return sc; });
            }
            return nl;
          });
          setMisses(ms => ms + 1);
          setCombo(0);
        }
      }
      return prev.filter(mo => mo.id !== moleId);
    });
  }, []);

  const spawnMole = useCallback(() => {
    const occupied = new Set<number>();
    setMoles(prev => {
      prev.forEach(m => occupied.add(m.holeIdx));
      return prev;
    });

    const free: number[] = [];
    for (let i = 0; i < HOLES; i++) if (!occupied.has(i)) free.push(i);
    if (free.length === 0) return;

    const holeIdx = free[Math.floor(Math.random() * free.length)];
    const rand = Math.random();
    let typeIdx = 0;
    if (rand > 0.9) typeIdx = 3;
    else if (rand > 0.75) typeIdx = 2;
    else if (rand > 0.55) typeIdx = 1;

    const id = moleIdCounter++;
    const duration = (1200 + Math.random() * 800) * MOLE_TYPES[typeIdx].speed;

    setMoles(prev => {
      if (prev.some(m => m.holeIdx === holeIdx)) return prev;
      return [...prev, { holeIdx, type: typeIdx, id }];
    });

    const timeout = setTimeout(() => {
      removeMole(id, true);
      moleTimeouts.current.delete(id);
    }, duration);
    moleTimeouts.current.set(id, timeout);
  }, [removeMole]);

  const start = () => {
    setScore(0); setLives(3); setMoles([]); setTimeLeft(60);
    setHits(0); setMisses(0); setCombo(0);
    setRunning(true);
  };

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      moleTimeouts.current.forEach(t => clearTimeout(t));
      moleTimeouts.current.clear();
      return;
    }
    intervalRef.current = setInterval(spawnMole, 800);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setRunning(false);
          setScore(sc => { setBest(b => Math.max(b, sc)); return sc; });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, spawnMole]);

  const whack = (moleId: number) => {
    const mole = moles.find(m => m.id === moleId);
    if (!mole) return;
    const mt = MOLE_TYPES[mole.type];
    const timeout = moleTimeouts.current.get(moleId);
    if (timeout) { clearTimeout(timeout); moleTimeouts.current.delete(moleId); }
    setMoles(prev => prev.filter(m => m.id !== moleId));

    const newCombo = mt.points > 0 ? combo + 1 : 0;
    setCombo(newCombo);
    const multiplier = newCombo >= 5 ? 2 : newCombo >= 3 ? 1.5 : 1;
    const pts = Math.round(mt.points * multiplier);

    setScore(s => s + pts);
    addSplat(mole.holeIdx, mt.emoji, mt.points > 0 ? '#00ff88' : '#ff006e');
    if (mt.points > 0) { setHits(h => h + 1); }
    if (newCombo >= 3) { setComboDisplay(true); setTimeout(() => setComboDisplay(false), 1000); }
  };

  const isOver = !running && timeLeft === 0;
  const accuracy = hits + misses > 0 ? Math.round(hits / (hits + misses) * 100) : 0;

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Stats bar */}
      <div className="flex gap-4 flex-wrap justify-center">
        {[
          {l:'SCORE', v:score, c:'neon-text-yellow'},
          {l:'BEST', v:best, c:'neon-text-green'},
          {l:'TIME', v:timeLeft+'s', c:timeLeft<=10?'neon-text-pink':'neon-text-blue'},
          {l:'LIVES', v:'❤️'.repeat(lives)+'🖤'.repeat(Math.max(0,3-lives)), c:'text-red-400'},
          {l:'COMBO', v:`x${combo}`, c:'neon-text-purple'},
        ].map(s => (
          <div key={s.l} className="bg-slate-900/70 rounded-xl px-3 py-2 border border-slate-700 text-center">
            <div className="text-slate-500 text-[9px] font-pixel">{s.l}</div>
            <div className={`text-lg font-pixel ${s.c}`}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Combo display */}
      {comboDisplay && (
        <div className="font-pixel text-2xl neon-text-yellow animate-bounce">
          🔥 COMBO x{combo}!
        </div>
      )}

      {/* Game board */}
      <div className="grid grid-cols-3 gap-4 p-4 bg-green-950/30 rounded-2xl border border-green-900/40"
        style={{ minWidth: 320 }}>
        {Array(HOLES).fill(null).map((_, i) => {
          const mole = moles.find(m => m.holeIdx === i);
          const splat = splats.find(s => s.holeIdx === i);
          return (
            <div key={i} className="relative flex items-center justify-center">
              <div className="mole-hole w-24 h-16 relative overflow-hidden cursor-pointer"
                onClick={() => { if (!mole || !running) return; whack(mole.id); }}>
                {/* Dirt ring */}
                <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-amber-900/60 to-transparent rounded-b-full" />
                {/* Mole */}
                {mole && running && (
                  <div className="absolute bottom-0 left-0 right-0 flex justify-center animate-slideIn text-4xl select-none cursor-pointer pb-1">
                    {MOLE_TYPES[mole.type].emoji}
                  </div>
                )}
                {/* Splat */}
                {splat && (
                  <div className="absolute inset-0 flex items-center justify-center text-3xl animate-zoomIn pointer-events-none">
                    💥
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-3 flex-wrap justify-center text-xs font-rajdhani">
        {MOLE_TYPES.map(mt => (
          <span key={mt.label} className={`px-2 py-1 rounded bg-slate-800 border border-slate-700 ${mt.points < 0 ? 'text-red-400' : mt.points > 20 ? 'text-yellow-400' : 'text-green-400'}`}>
            {mt.emoji} {mt.points > 0 ? '+' : ''}{mt.points}
          </span>
        ))}
      </div>

      {/* Start/over screen */}
      {!running && (
        <div className="text-center">
          {isOver && (
            <div className="mb-4 space-y-1">
              <div className="font-pixel text-yellow-400 text-xl neon-text-yellow">GAME OVER!</div>
              <div className="text-slate-300 font-rajdhani">Final Score: <span className="text-yellow-400">{score}</span></div>
              <div className="text-slate-300 font-rajdhani">Accuracy: <span className="text-cyan-400">{accuracy}%</span></div>
            </div>
          )}
          <button onClick={start}
            className="px-8 py-3 bg-yellow-600 hover:bg-yellow-500 text-black rounded-xl font-pixel text-sm neon-border-yellow transition-all">
            {isOver ? 'PLAY AGAIN' : '🔨 START WHACKING!'}
          </button>
        </div>
      )}
    </div>
  );
}
