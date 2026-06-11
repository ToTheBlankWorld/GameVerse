import Modal from './Modal';

interface Props { isOpen: boolean; onClose: () => void; onSelectGame: (id: string) => void; }

const FEATURED = [
  { id: 'tictactoe', emoji: '❌', name: 'Tic-Tac-Toe', desc: 'Classic 3x3 strategy' },
  { id: 'chess', emoji: '♟️', name: 'Chess', desc: 'Battle of minds' },
  { id: 'snake', emoji: '🐍', name: 'Snake', desc: 'Grow to the max' },
  { id: 'pong', emoji: '🏓', name: 'Pong', desc: 'Legendary arcade' },
];

export default function WelcomeModal({ isOpen, onClose, onSelectGame }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} variant="info">
      <div className="p-8 text-center">
        {/* Hero */}
        <div className="text-7xl mb-4 animate-float inline-block">🎮</div>
        <h1 className="font-pixel text-2xl neon-text-purple mb-2">WELCOME TO</h1>
        <h2 className="font-orbitron text-4xl font-black neon-text-blue mb-4">GAMEVERSE</h2>
        <p className="text-slate-400 font-rajdhani text-lg mb-6">
          Your ultimate <span className="text-purple-400">arcade universe</span> with 8 incredible games,
          stunning neon visuals, and non-stop action!
        </p>

        {/* Features */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { icon: '🎯', text: '8 Unique Games' },
            { icon: '🤖', text: 'AI Opponents' },
            { icon: '🏆', text: 'Score Tracking' },
            { icon: '⚡', text: 'Instant Play' },
          ].map(f => (
            <div key={f.icon} className="bg-slate-800/60 rounded-xl p-3 border border-slate-700 flex items-center gap-3">
              <span className="text-2xl">{f.icon}</span>
              <span className="font-rajdhani font-bold text-slate-200">{f.text}</span>
            </div>
          ))}
        </div>

        {/* Quick start */}
        <div className="mb-6">
          <div className="text-slate-400 text-sm font-pixel mb-3">🚀 QUICK START</div>
          <div className="grid grid-cols-2 gap-2">
            {FEATURED.map(g => (
              <button key={g.id} onClick={() => { onSelectGame(g.id); onClose(); }}
                className="bg-slate-800/60 hover:bg-purple-900/30 rounded-xl p-3 border border-slate-700 hover:border-purple-500 transition-all text-left group">
                <span className="text-2xl">{g.emoji}</span>
                <div className="font-orbitron font-bold text-sm text-white group-hover:text-purple-300 mt-1">{g.name}</div>
                <div className="text-slate-500 text-xs">{g.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <button onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-purple-700 to-blue-700 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl font-pixel text-sm neon-border-purple transition-all">
          🎮 ENTER THE ARCADE
        </button>
      </div>
    </Modal>
  );
}
