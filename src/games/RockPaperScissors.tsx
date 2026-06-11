import { useState } from 'react';

type Choice = 'rock' | 'paper' | 'scissors' | 'lizard' | 'spock';

const CHOICES: { id: Choice; emoji: string; label: string; color: string }[] = [
  { id: 'rock', emoji: '🪨', label: 'Rock', color: 'from-gray-600 to-gray-800' },
  { id: 'paper', emoji: '📄', label: 'Paper', color: 'from-blue-600 to-blue-800' },
  { id: 'scissors', emoji: '✂️', label: 'Scissors', color: 'from-red-600 to-red-800' },
  { id: 'lizard', emoji: '🦎', label: 'Lizard', color: 'from-green-600 to-green-800' },
  { id: 'spock', emoji: '🖖', label: 'Spock', color: 'from-purple-600 to-purple-800' },
];

const BEATS: Record<Choice, Choice[]> = {
  rock: ['scissors', 'lizard'],
  paper: ['rock', 'spock'],
  scissors: ['paper', 'lizard'],
  lizard: ['spock', 'paper'],
  spock: ['scissors', 'rock'],
};

const WIN_MESSAGES: Record<string, string> = {
  'rock-scissors': 'Rock crushes Scissors!',
  'rock-lizard': 'Rock crushes Lizard!',
  'paper-rock': 'Paper covers Rock!',
  'paper-spock': 'Paper disproves Spock!',
  'scissors-paper': 'Scissors cuts Paper!',
  'scissors-lizard': 'Scissors decapitates Lizard!',
  'lizard-spock': 'Lizard poisons Spock!',
  'lizard-paper': 'Lizard eats Paper!',
  'spock-scissors': 'Spock smashes Scissors!',
  'spock-rock': 'Spock vaporizes Rock!',
};

type Mode = 'classic' | 'spock';
type Result = 'win' | 'lose' | 'draw' | null;

export default function RockPaperScissors() {
  const [mode, setMode] = useState<Mode>('classic');
  const [player, setPlayer] = useState<Choice | null>(null);
  const [cpu, setCpu] = useState<Choice | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [message, setMessage] = useState('');
  const [scores, setScores] = useState({ wins: 0, losses: 0, draws: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [cpuThinking, setCpuThinking] = useState(false);
  const [roundNum, setRoundNum] = useState(0);

  const choices = mode === 'classic' ? CHOICES.slice(0, 3) : CHOICES;

  const play = (choice: Choice) => {
    if (animating) return;
    setAnimating(true);
    setCpuThinking(true);
    setPlayer(choice);
    setCpu(null);
    setResult(null);
    setMessage('');
    setRoundNum(r => r + 1);

    setTimeout(() => {
      const cpuOptions = choices.map(c => c.id);
      const cpuChoice = cpuOptions[Math.floor(Math.random() * cpuOptions.length)];
      setCpu(cpuChoice);
      setCpuThinking(false);

      let res: Result;
      let msg = '';
      if (choice === cpuChoice) {
        res = 'draw';
        msg = "It's a tie! 🤝";
        setScores(s => ({ ...s, draws: s.draws + 1 }));
        setStreak(0);
      } else if (BEATS[choice].includes(cpuChoice)) {
        res = 'win';
        msg = WIN_MESSAGES[`${choice}-${cpuChoice}`] || 'You win!';
        setScores(s => ({ ...s, wins: s.wins + 1 }));
        setStreak(st => {
          const ns = st + 1;
          setBestStreak(b => Math.max(b, ns));
          return ns;
        });
      } else {
        res = 'lose';
        msg = WIN_MESSAGES[`${cpuChoice}-${choice}`] || 'CPU wins!';
        setScores(s => ({ ...s, losses: s.losses + 1 }));
        setStreak(0);
      }

      setResult(res);
      setMessage(msg);
      setAnimating(false);
    }, 800);
  };

  const reset = () => {
    setPlayer(null); setCpu(null); setResult(null); setMessage('');
    setScores({ wins: 0, losses: 0, draws: 0 });
    setStreak(0); setBestStreak(0); setRoundNum(0);
  };

  const resultColor = result === 'win' ? 'neon-text-green' : result === 'lose' ? 'neon-text-pink' : 'neon-text-yellow';
  const resultBg = result === 'win' ? 'bg-green-900/30 border-green-500' : result === 'lose' ? 'bg-red-900/30 border-red-500' : 'bg-yellow-900/30 border-yellow-500';

  return (
    <div className="flex flex-col items-center gap-5 p-4">
      {/* Mode toggle */}
      <div className="flex gap-3">
        {(['classic', 'spock'] as Mode[]).map(m => (
          <button key={m} onClick={() => { setMode(m); reset(); }}
            className={`px-5 py-2 rounded-lg font-orbitron font-bold text-sm transition-all ${
              mode === m ? 'bg-pink-700 neon-border-pink text-white' : 'bg-slate-800 text-slate-400 border border-slate-600 hover:border-pink-500'
            }`}>
            {m === 'classic' ? '✂️ Classic' : '🖖 RPSLS'}
          </button>
        ))}
      </div>

      {/* Scoreboard */}
      <div className="flex gap-4">
        {[
          {l:'WINS', v:scores.wins, c:'neon-text-green'},
          {l:'DRAWS', v:scores.draws, c:'neon-text-yellow'},
          {l:'LOSSES', v:scores.losses, c:'neon-text-pink'},
          {l:'STREAK 🔥', v:streak, c:'neon-text-purple'},
          {l:'BEST', v:bestStreak, c:'neon-text-blue'},
        ].map(s => (
          <div key={s.l} className="bg-slate-900/70 rounded-xl px-3 py-2 border border-slate-700 text-center">
            <div className="text-slate-500 text-[9px] font-pixel">{s.l}</div>
            <div className={`text-xl font-pixel ${s.c}`}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Battle arena */}
      <div className="flex items-center gap-8 w-full max-w-md">
        {/* Player */}
        <div className="flex-1 text-center">
          <div className="text-slate-400 font-orbitron text-sm mb-3 neon-text-blue">YOU</div>
          <div className={`w-24 h-24 mx-auto rounded-2xl text-5xl flex items-center justify-center transition-all duration-300 ${
            player ? 'bg-blue-900/40 border-2 border-blue-500 shadow-lg shadow-blue-500/30 animate-zoomIn' : 'bg-slate-800/50 border-2 border-slate-600'
          }`}>
            {player ? CHOICES.find(c => c.id === player)?.emoji : '❓'}
          </div>
          {player && <div className="mt-2 text-blue-300 font-rajdhani font-bold capitalize">{player}</div>}
        </div>

        {/* VS */}
        <div className="text-2xl font-pixel neon-text-purple">VS</div>

        {/* CPU */}
        <div className="flex-1 text-center">
          <div className="text-slate-400 font-orbitron text-sm mb-3 neon-text-pink">CPU</div>
          <div className={`w-24 h-24 mx-auto rounded-2xl text-5xl flex items-center justify-center transition-all duration-300 ${
            cpu ? 'bg-red-900/40 border-2 border-red-500 shadow-lg shadow-red-500/30 animate-zoomIn' : 'bg-slate-800/50 border-2 border-slate-600'
          }`}>
            {cpuThinking ? <span className="animate-spin text-3xl">🤔</span> : cpu ? CHOICES.find(c => c.id === cpu)?.emoji : '❓'}
          </div>
          {cpu && <div className="mt-2 text-red-300 font-rajdhani font-bold capitalize">{cpu}</div>}
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className={`px-8 py-3 rounded-2xl border text-center animate-zoomIn ${resultBg}`}>
          <div className={`font-pixel text-lg ${resultColor}`}>
            {result === 'win' ? '🎉 YOU WIN!' : result === 'lose' ? '💀 YOU LOSE!' : '🤝 DRAW!'}
          </div>
          <div className="text-slate-300 font-rajdhani mt-1">{message}</div>
          {streak >= 3 && <div className="text-yellow-400 font-pixel text-xs mt-1">🔥 {streak} STREAK!</div>}
        </div>
      )}

      {/* Choice buttons */}
      <div className="flex gap-3 flex-wrap justify-center">
        {choices.map(c => (
          <button
            key={c.id}
            onClick={() => play(c.id)}
            disabled={animating}
            className={`rps-btn w-20 h-20 rounded-2xl bg-gradient-to-br ${c.color} border-2 border-slate-500 hover:border-white text-4xl flex flex-col items-center justify-center gap-1 disabled:opacity-50 ${
              player === c.id ? 'ring-2 ring-white scale-110' : ''
            }`}
          >
            <span>{c.emoji}</span>
            <span className="text-[8px] font-pixel text-white/70">{c.label}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-4 text-slate-500 text-xs font-rajdhani text-center">
        <span>Round #{roundNum} | Win rate: {scores.wins + scores.losses + scores.draws > 0 ? Math.round(scores.wins / (scores.wins + scores.losses + scores.draws) * 100) : 0}%</span>
      </div>

      <button onClick={reset} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-orbitron font-bold text-sm transition-all border border-slate-500">
        🗑 Reset Stats
      </button>
    </div>
  );
}
