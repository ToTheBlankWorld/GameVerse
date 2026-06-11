import Modal from './Modal';

interface Score { game: string; score: number | string; icon: string; color: string; }

interface Props { isOpen: boolean; onClose: () => void; scores: Score[]; }

const TIPS: Record<string, string[]> = {
  'Tic-Tac-Toe': ['Always take the center first', 'Block opponent corners', 'AI uses minimax — nearly unbeatable!'],
  'Chess': ['Control the center with pawns', 'Develop knights before bishops', 'Castle early for king safety'],
  'Snake': ['Plan your path to avoid traps', 'Stars give 50 bonus points!', 'Higher levels = faster speed'],
  'Memory Match': ['Scan all cards first', 'Remember positions carefully', 'Expert mode has 16 pairs!'],
  'Whack-A-Mole': ['Avoid bombs (-15 pts)', 'Stars are worth 50 pts!', 'Combos multiply your score'],
  'Minesweeper': ['Start from corners', 'Flag suspected mines first', 'Numbers show adjacent mines'],
  'Rock Paper Scissors': ['Try RPSLS mode for more depth', 'Build combos for multipliers', 'Streak x3 = 1.5x score!'],
  'Pong': ['Hit with paddle edges for angles', 'Turbo mode for extra challenge', 'First to 7 wins!'],
};

export default function LeaderboardModal({ isOpen, onClose, scores }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} variant="success">
      <div className="p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🏆</div>
          <h2 className="font-pixel text-xl neon-text-green">LEADERBOARD</h2>
          <p className="text-slate-400 font-rajdhani mt-1">Your session stats</p>
        </div>

        {scores.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🎮</div>
            <div className="text-slate-400 font-rajdhani">Play some games to see your scores here!</div>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {scores.map((s, i) => (
              <div key={i} className={`flex items-center gap-4 bg-slate-800/60 rounded-xl p-4 border ${i === 0 ? 'border-yellow-500' : i === 1 ? 'border-slate-400' : i === 2 ? 'border-orange-600' : 'border-slate-700'}`}>
                <span className="text-2xl font-pixel">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}</span>
                <span className="text-2xl">{s.icon}</span>
                <div className="flex-1">
                  <div className="font-orbitron font-bold text-white text-sm">{s.game}</div>
                </div>
                <div className={`font-pixel text-lg ${s.color}`}>{s.score}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tips section */}
        <div className="border-t border-slate-700 pt-4">
          <div className="font-pixel text-yellow-400 text-xs mb-3">💡 PRO TIPS</div>
          <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
            {Object.entries(TIPS).map(([game, tips]) => (
              <div key={game} className="bg-slate-800/40 rounded-lg p-3">
                <div className="font-orbitron font-bold text-sm text-purple-300 mb-1">{game}</div>
                {tips.map((tip, i) => (
                  <div key={i} className="text-slate-400 text-xs font-rajdhani">• {tip}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
