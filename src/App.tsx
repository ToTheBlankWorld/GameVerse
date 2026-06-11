import { useState, useEffect } from 'react';
import TicTacToe from './games/TicTacToe';
import Chess from './games/Chess';
import Snake from './games/Snake';
import MemoryMatch from './games/MemoryMatch';
import WhackAMole from './games/WhackAMole';
import RockPaperScissors from './games/RockPaperScissors';
import Pong from './games/Pong';
import Minesweeper from './games/Minesweeper';
import WelcomeModal from './components/WelcomeModal';
import LeaderboardModal from './components/LeaderboardModal';
import SettingsModal from './components/SettingsModal';
import AchievementsModal from './components/AchievementsModal';

const GAMES = [
  {
    id: 'tictactoe', name: 'Tic-Tac-Toe', emoji: '❌⭕', icon: '🎯',
    desc: 'Classic 3x3 grid strategy. Play vs friend or challenge the unbeatable AI!',
    color: 'from-blue-900/60 to-purple-900/60', border: 'border-blue-600',
    tag: 'STRATEGY', tagColor: 'bg-blue-700',
    component: TicTacToe,
  },
  {
    id: 'chess', name: 'Chess', emoji: '♟️', icon: '♛',
    desc: 'Full chess board with piece movement, captures, and pawn promotion!',
    color: 'from-amber-900/60 to-orange-900/60', border: 'border-amber-600',
    tag: 'CLASSIC', tagColor: 'bg-amber-700',
    component: Chess,
  },
  {
    id: 'snake', name: 'Snake', emoji: '🐍', icon: '🍎',
    desc: 'Eat food, grow longer, collect bonus stars! Multiple speed levels.',
    color: 'from-green-900/60 to-emerald-900/60', border: 'border-green-600',
    tag: 'ARCADE', tagColor: 'bg-green-700',
    component: Snake,
  },
  {
    id: 'memory', name: 'Memory Match', emoji: '🃏', icon: '🎴',
    desc: 'Flip cards to find matching pairs! 4 difficulty levels from 6 to 16 pairs.',
    color: 'from-cyan-900/60 to-blue-900/60', border: 'border-cyan-600',
    tag: 'PUZZLE', tagColor: 'bg-cyan-700',
    component: MemoryMatch,
  },
  {
    id: 'whack', name: 'Whack-A-Mole', emoji: '🔨', icon: '🐭',
    desc: 'Smash moles, dodge bombs, grab stars! Build combos for multiplied points!',
    color: 'from-yellow-900/60 to-orange-900/60', border: 'border-yellow-600',
    tag: 'ACTION', tagColor: 'bg-yellow-700',
    component: WhackAMole,
  },
  {
    id: 'rps', name: 'Rock Paper Scissors', emoji: '✂️🪨', icon: '🖖',
    desc: 'Classic RPS or the epic RPSLS mode with Lizard and Spock! Build win streaks.',
    color: 'from-pink-900/60 to-red-900/60', border: 'border-pink-600',
    tag: 'LUCK', tagColor: 'bg-pink-700',
    component: RockPaperScissors,
  },
  {
    id: 'pong', name: 'Pong', emoji: '🏓', icon: '⚡',
    desc: 'The legendary arcade classic! Play against AI or a friend. 3 speed modes!',
    color: 'from-purple-900/60 to-violet-900/60', border: 'border-purple-600',
    tag: 'LEGEND', tagColor: 'bg-purple-700',
    component: Pong,
  },
  {
    id: 'mines', name: 'Minesweeper', emoji: '💣', icon: '🚩',
    desc: 'Clear the board without exploding! Easy, medium, and hard difficulties.',
    color: 'from-red-900/60 to-rose-900/60', border: 'border-red-600',
    tag: 'BOMBS', tagColor: 'bg-red-700',
    component: Minesweeper,
  },
];

const ACHIEVEMENTS = [
  { id: 'first_game', icon: '🎮', name: 'First Steps', desc: 'Play your first game', unlocked: false, color: 'blue' },
  { id: 'ttt_win', icon: '❌', name: 'Tic-Tac-Master', desc: 'Win a Tic-Tac-Toe game', unlocked: false, color: 'blue' },
  { id: 'chess_win', icon: '♟️', name: 'Grandmaster', desc: 'Win a game of Chess', unlocked: false, color: 'amber' },
  { id: 'snake_100', icon: '🐍', name: 'Hungry Snake', desc: 'Score 100 points in Snake', unlocked: false, color: 'green' },
  { id: 'memory_easy', icon: '🃏', name: 'Sharp Mind', desc: 'Complete Easy Memory Match', unlocked: false, color: 'cyan' },
  { id: 'memory_expert', icon: '🧠', name: 'Photographic Memory', desc: 'Complete Expert Memory Match', unlocked: false, color: 'purple' },
  { id: 'whack_200', icon: '🔨', name: 'Mole Slayer', desc: 'Score 200 points in Whack-A-Mole', unlocked: false, color: 'yellow' },
  { id: 'rps_streak5', icon: '🔥', name: 'On Fire!', desc: 'Get a 5-win streak in RPS', unlocked: false, color: 'red' },
  { id: 'pong_win', icon: '🏓', name: 'Pong Legend', desc: 'Win a game of Pong', unlocked: false, color: 'purple' },
  { id: 'all_games', icon: '🌟', name: 'Game Explorer', desc: 'Play all 8 games', unlocked: false, color: 'yellow' },
  { id: 'rpsls', icon: '🖖', name: 'Live Long & Play', desc: 'Try Rock Paper Scissors Lizard Spock', unlocked: false, color: 'green' },
  { id: 'mine_hard', icon: '💣', name: 'Bomb Defuser', desc: 'Clear a Hard Minesweeper board', unlocked: false, color: 'orange' },
];

interface Settings {
  soundEnabled: boolean;
  particlesEnabled: boolean;
  theme: 'neon' | 'retro' | 'cyber';
  playerName: string;
}

interface LeaderScore { game: string; score: number | string; icon: string; color: string; }

export default function App() {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    soundEnabled: true, particlesEnabled: true, theme: 'neon', playerName: 'Player 1'
  });
  const [achievements, setAchievements] = useState(ACHIEVEMENTS);
  const [gamesPlayed, setGamesPlayed] = useState<Set<string>>(new Set());
  const [scores] = useState<LeaderScore[]>([]);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const [time, setTime] = useState(new Date());
  const [glitchTitle, setGlitchTitle] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setGlitchTitle(true);
      setTimeout(() => setGlitchTitle(false), 200);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const spawnParticles = (x: number, y: number) => {
    if (!settings.particlesEnabled) return;
    const colors = ['#b41fff', '#00f0ff', '#00ff88', '#ff006e', '#ffe600'];
    const newPs = Array(8).fill(null).map((_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 60,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    setParticles(p => [...p, ...newPs]);
    setTimeout(() => setParticles(p => p.filter(pt => !newPs.some(np => np.id === pt.id))), 800);
  };

  const selectGame = (id: string, e?: React.MouseEvent) => {
    if (e) spawnParticles(e.clientX, e.clientY);
    setActiveGame(id);
    const newPlayed = new Set(gamesPlayed).add(id);
    setGamesPlayed(newPlayed);
    // Achievements
    setAchievements(prev => prev.map(a => {
      if (a.id === 'first_game' && !a.unlocked) return { ...a, unlocked: true };
      if (a.id === 'all_games' && newPlayed.size >= 8) return { ...a, unlocked: true };
      return a;
    }));
  };



  const activeGameData = GAMES.find(g => g.id === activeGame);
  const ActiveComponent = activeGameData?.component;

  return (
    <div className="min-h-screen cyber-grid stars-bg relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #050510 0%, #0a0520 50%, #050510 100%)' }}>
      {/* Animated background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full opacity-10 animate-pulse"
          style={{ background: 'radial-gradient(circle, #b41fff, transparent)', top: '-10%', left: '-5%', filter: 'blur(60px)' }} />
        <div className="absolute w-96 h-96 rounded-full opacity-10 animate-pulse"
          style={{ background: 'radial-gradient(circle, #00f0ff, transparent)', bottom: '-10%', right: '-5%', filter: 'blur(60px)', animationDelay: '1s' }} />
        <div className="absolute w-64 h-64 rounded-full opacity-8 animate-pulse"
          style={{ background: 'radial-gradient(circle, #00ff88, transparent)', top: '50%', left: '50%', filter: 'blur(80px)', animationDelay: '2s' }} />
      </div>

      {/* Particles */}
      {particles.map(p => (
        <div key={p.id} className="fixed w-3 h-3 rounded-full pointer-events-none z-50 animate-ping"
          style={{ left: p.x, top: p.y, background: p.color, boxShadow: `0 0 10px ${p.color}` }} />
      ))}

      {/* Header */}
      <header className="relative z-10 border-b border-purple-900/50 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="text-3xl animate-float">🎮</div>
            <div>
              <h1 className={`font-pixel text-xl neon-text-purple ${glitchTitle ? 'animate-glitch' : ''}`}>
                GAMEVERSE
              </h1>
              <div className="text-xs text-slate-500 font-rajdhani">ARCADE UNIVERSE</div>
            </div>
          </div>

          {/* Center: Live clock & stats */}
          <div className="hidden md:flex items-center gap-6">
            <div className="text-center">
              <div className="font-pixel text-xs neon-text-blue">{time.toLocaleTimeString()}</div>
              <div className="text-slate-600 text-[10px] font-pixel">SYSTEM TIME</div>
            </div>
            <div className="text-center">
              <div className="font-pixel text-xs neon-text-green">{gamesPlayed.size}/8</div>
              <div className="text-slate-600 text-[10px] font-pixel">GAMES PLAYED</div>
            </div>
            <div className="text-center">
              <div className="font-pixel text-xs neon-text-yellow">{achievements.filter(a=>a.unlocked).length}/{achievements.length}</div>
              <div className="text-slate-600 text-[10px] font-pixel">ACHIEVEMENTS</div>
            </div>
          </div>

          {/* Nav buttons */}
          <div className="flex items-center gap-2">
            <button onClick={() => setShowLeaderboard(true)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-green-900/30 border border-slate-700 hover:border-green-500 text-green-400 transition-all text-sm font-orbitron font-bold"
              title="Leaderboard">
              🏆 <span className="hidden sm:inline">Scores</span>
            </button>
            <button onClick={() => setShowAchievements(true)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-purple-900/30 border border-slate-700 hover:border-purple-500 text-purple-400 transition-all text-sm font-orbitron font-bold"
              title="Achievements">
              🎖️ <span className="hidden sm:inline">Awards</span>
            </button>
            <button onClick={() => setShowSettings(true)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-blue-900/30 border border-slate-700 hover:border-blue-500 text-blue-400 transition-all text-sm font-orbitron font-bold"
              title="Settings">
              ⚙️ <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>

        {/* Player name bar */}
        <div className="text-center pb-2">
          <span className="text-slate-600 text-xs font-pixel">PLAYER: </span>
          <span className="text-purple-400 text-xs font-pixel">{settings.playerName}</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        {/* Back button when game active */}
        {activeGame && (
          <button onClick={() => setActiveGame(null)}
            className="mb-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/70 hover:bg-slate-700 border border-slate-600 hover:border-purple-500 text-slate-300 hover:text-white transition-all font-orbitron font-bold text-sm group">
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span>BACK TO ARCADE</span>
          </button>
        )}

        {/* Game View */}
        {activeGame && activeGameData && ActiveComponent ? (
          <div className="animate-fadeIn">
            {/* Game header */}
            <div className={`mb-6 p-6 rounded-2xl bg-gradient-to-r ${activeGameData.color} border ${activeGameData.border} flex items-center gap-4`}>
              <div className="text-5xl">{activeGameData.emoji}</div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-pixel text-xl text-white">{activeGameData.name}</h2>
                  <span className={`text-xs font-pixel ${activeGameData.tagColor} text-white px-2 py-1 rounded`}>
                    {activeGameData.tag}
                  </span>
                </div>
                <p className="text-slate-400 font-rajdhani mt-1">{activeGameData.desc}</p>
              </div>
            </div>

            {/* Game container */}
            <div className="bg-slate-900/70 backdrop-blur-sm rounded-2xl border border-slate-700 shadow-2xl overflow-hidden">
              <ActiveComponent />
            </div>
          </div>
        ) : (
          /* Arcade Hub */
          <div className="animate-fadeIn">
            {/* Hero section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-purple-900/30 border border-purple-700 rounded-full px-4 py-1 text-purple-300 text-xs font-pixel mb-4">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                8 GAMES ONLINE
              </div>
              <h2 className="font-pixel text-4xl md:text-5xl neon-text-purple mb-4 leading-tight">
                CHOOSE YOUR<br />
                <span className="neon-text-blue">GAME</span>
              </h2>
              <p className="text-slate-400 font-rajdhani text-xl max-w-2xl mx-auto">
                From timeless classics to addictive arcade hits — all packed in one 
                <span className="text-purple-400"> neon-powered</span> universe.
              </p>
            </div>

            {/* Games grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {GAMES.map((game, idx) => {
                const played = gamesPlayed.has(game.id);
                return (
                  <div
                    key={game.id}
                    onClick={(e) => selectGame(game.id, e)}
                    className={`game-card border ${game.border} group cursor-pointer`}
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    {/* Card gradient bg */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${game.color} rounded-2xl opacity-70`} />
                    
                    <div className="relative p-6">
                      {/* Tag */}
                      <div className="flex items-center justify-between mb-4">
                        <span className={`text-[10px] font-pixel ${game.tagColor} text-white px-2 py-1 rounded`}>
                          {game.tag}
                        </span>
                        {played && (
                          <span className="text-[10px] font-pixel text-green-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block"></span>
                            PLAYED
                          </span>
                        )}
                      </div>

                      {/* Icon */}
                      <div className="text-6xl mb-4 group-hover:animate-float transition-all">
                        {game.emoji}
                      </div>

                      {/* Name */}
                      <h3 className="font-pixel text-base text-white mb-2 group-hover:neon-text-purple transition-all">
                        {game.name}
                      </h3>

                      {/* Description */}
                      <p className="text-slate-400 font-rajdhani text-sm leading-relaxed mb-4">
                        {game.desc}
                      </p>

                      {/* Play button */}
                      <div className={`w-full py-2.5 rounded-xl font-pixel text-xs text-white text-center transition-all ${game.tagColor} group-hover:brightness-125 group-hover:shadow-lg`}>
                        {played ? '▶ PLAY AGAIN' : '▶ PLAY NOW'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom section: stats + tips */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Quick stats */}
              <div className="bg-slate-900/60 rounded-2xl border border-slate-700 p-6">
                <h3 className="font-pixel text-sm neon-text-yellow mb-4">📊 SESSION STATS</h3>
                <div className="space-y-3">
                  {[
                    { l: 'Games Explored', v: `${gamesPlayed.size} / 8`, c: 'text-cyan-400' },
                    { l: 'Achievements', v: `${achievements.filter(a=>a.unlocked).length} / ${achievements.length}`, c: 'text-purple-400' },
                    { l: 'Player', v: settings.playerName, c: 'text-green-400' },
                  ].map(s => (
                    <div key={s.l} className="flex justify-between items-center py-1 border-b border-slate-800">
                      <span className="text-slate-400 font-rajdhani text-sm">{s.l}</span>
                      <span className={`font-orbitron font-bold text-sm ${s.c}`}>{s.v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div className="bg-slate-900/60 rounded-2xl border border-slate-700 p-6 md:col-span-2">
                <h3 className="font-pixel text-sm neon-text-purple mb-4">⚡ ARCADE TIPS</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: '🤖', tip: 'TicTacToe AI uses Minimax — try to beat it!' },
                    { icon: '⭐', tip: 'Catch bonus stars in Snake for 50 points!' },
                    { icon: '🔥', tip: 'Build win streaks in RPS for score multipliers' },
                    { icon: '🏓', tip: 'Hit ball with paddle edges for tricky angles in Pong' },
                    { icon: '💣', tip: 'Avoid bombs in Whack-A-Mole — they cost -15 pts!' },
                    { icon: '🚩', tip: 'Right-click to flag mines in Minesweeper' },
                  ].map((t, i) => (
                    <div key={i} className="flex items-start gap-2 bg-slate-800/40 rounded-lg p-3">
                      <span className="text-xl shrink-0">{t.icon}</span>
                      <span className="text-slate-400 text-xs font-rajdhani leading-relaxed">{t.tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center text-slate-600 font-pixel text-[10px]">
              🎮 GAMEVERSE ARCADE v1.0 • 8 GAMES • BUILT WITH REACT ⚡
            </div>
          </div>
        )}
      </main>

      {/* 4 Modals */}
      <WelcomeModal
        isOpen={showWelcome}
        onClose={() => setShowWelcome(false)}
        onSelectGame={(id) => selectGame(id)}
      />

      <LeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        scores={scores}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdate={setSettings}
      />

      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
        achievements={achievements}
      />
    </div>
  );
}
