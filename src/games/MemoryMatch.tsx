import { useState, useEffect, useCallback } from 'react';

const EMOJIS = ['🎮','🕹️','🎯','🎲','🃏','♟️','🎰','🏆','💎','🚀','⚡','🔥','🌟','👾','🤖','🎸'];

interface Card { id: number; emoji: string; flipped: boolean; matched: boolean; }

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function createCards(pairs: number): Card[] {
  const selected = EMOJIS.slice(0, pairs);
  return shuffle([...selected, ...selected].map((emoji, id) => ({
    id, emoji, flipped: false, matched: false,
  })));
}

export default function MemoryMatch() {
  const [pairs, setPairs] = useState(8);
  const [cards, setCards] = useState<Card[]>(() => createCards(8));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [disabled, setDisabled] = useState(false);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [best, setBest] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const reset = useCallback((p = pairs) => {
    setCards(createCards(p));
    setFlipped([]);
    setMoves(0);
    setMatches(0);
    setDisabled(false);
    setTime(0);
    setRunning(false);
    setWon(false);
  }, [pairs]);

  const handleCard = (id: number) => {
    if (disabled || won) return;
    const card = cards[id];
    if (card.flipped || card.matched) return;

    if (!running) setRunning(true);

    const newFlipped = [...flipped, id];
    setCards(prev => prev.map(c => c.id === id ? { ...c, flipped: true } : c));
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setDisabled(true);
      const [a, b] = newFlipped;
      const ca = cards[a], cb = cards[b];

      if (ca.emoji === cb.emoji) {
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === a || c.id === b ? { ...c, matched: true, flipped: true } : c
          ));
          setFlipped([]);
          setDisabled(false);
          const newMatches = matches + 1;
          setMatches(newMatches);
          if (newMatches === pairs) {
            setRunning(false);
            setWon(true);
            setBest(b2 => ({ ...b2, [pairs]: Math.min(b2[pairs] ?? Infinity, moves + 1) }));
          }
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === a || c.id === b ? { ...c, flipped: false } : c
          ));
          setFlipped([]);
          setDisabled(false);
        }, 1000);
      }
    }
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
  const cols = pairs <= 6 ? 3 : pairs <= 8 ? 4 : 4;

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Difficulty */}
      <div className="flex gap-2">
        {[{l:'Easy',p:6},{l:'Medium',p:8},{l:'Hard',p:12},{l:'Expert',p:16}].map(d => (
          <button key={d.l} onClick={() => { setPairs(d.p); reset(d.p); }}
            className={`px-4 py-1.5 rounded-lg font-orbitron text-xs font-bold transition-all ${
              pairs === d.p ? 'bg-cyan-600 neon-border-blue text-white' : 'bg-slate-800 text-slate-400 border border-slate-600 hover:border-cyan-500'
            }`}>
            {d.l}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        {[
          {l:'MOVES', v:moves, c:'neon-text-blue'},
          {l:'TIME', v:fmt(time), c:'neon-text-purple'},
          {l:'PAIRS', v:`${matches}/${pairs}`, c:'neon-text-green'},
          ...(best[pairs] ? [{l:'BEST', v:best[pairs], c:'neon-text-yellow'}] : []),
        ].map(s => (
          <div key={s.l} className="bg-slate-900/70 rounded-xl px-3 py-2 border border-slate-700 text-center">
            <div className="text-slate-500 text-[9px] font-pixel">{s.l}</div>
            <div className={`text-lg font-pixel ${s.c}`}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Cards grid */}
      <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {cards.map(card => (
          <div
            key={card.id}
            className="memory-card"
            style={{ width: pairs <= 8 ? 72 : 60, height: pairs <= 8 ? 72 : 60 }}
            onClick={() => handleCard(card.id)}
          >
            <div className={`memory-card-inner ${card.flipped || card.matched ? 'flipped' : ''}`}>
              {/* Front (back of card) */}
              <div className="memory-card-front bg-gradient-to-br from-purple-900 to-indigo-900 border-2 border-purple-600 hover:border-cyan-400 cursor-pointer transition-colors">
                <span className="text-purple-400 text-2xl">?</span>
              </div>
              {/* Back (front of card) */}
              <div className={`memory-card-back border-2 ${card.matched ? 'bg-green-900/40 border-green-500' : 'bg-slate-800 border-cyan-500'}`}>
                <span style={{ fontSize: pairs <= 8 ? '2rem' : '1.5rem' }}>{card.emoji}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Win overlay */}
      {won && (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl p-8 neon-border-green text-center animate-zoomIn">
            <div className="text-5xl mb-4 animate-bounce">🏆</div>
            <div className="font-pixel text-green-400 text-lg neon-text-green mb-2">YOU WIN!</div>
            <div className="text-slate-300 font-rajdhani text-lg mb-1">Moves: <span className="text-cyan-400">{moves}</span></div>
            <div className="text-slate-300 font-rajdhani text-lg mb-4">Time: <span className="text-purple-400">{fmt(time)}</span></div>
            <button onClick={() => reset()} className="px-8 py-3 bg-green-700 hover:bg-green-600 text-white rounded-xl font-pixel text-sm neon-border-green transition-all">
              PLAY AGAIN
            </button>
          </div>
        </div>
      )}

      <button onClick={() => reset()} className="px-6 py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg font-orbitron font-bold transition-all neon-border-blue">
        🔄 Restart
      </button>
    </div>
  );
}
