import Modal from './Modal';

interface Achievement { id: string; icon: string; name: string; desc: string; unlocked: boolean; color: string; }

interface Props { isOpen: boolean; onClose: () => void; achievements: Achievement[]; }

export default function AchievementsModal({ isOpen, onClose, achievements }: Props) {
  const unlocked = achievements.filter(a => a.unlocked).length;
  const total = achievements.length;
  const pct = Math.round(unlocked / total * 100);

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant="default">
      <div className="p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3 animate-float inline-block">🎖️</div>
          <h2 className="font-pixel text-xl neon-text-purple">ACHIEVEMENTS</h2>
          <p className="text-slate-400 font-rajdhani mt-1">{unlocked} / {total} Unlocked</p>
          {/* Progress bar */}
          <div className="mt-3 bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-xs text-slate-400 mt-1 font-pixel">{pct}% COMPLETE</div>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {achievements.map(a => (
            <div key={a.id}
              className={`flex items-center gap-4 rounded-xl p-4 border transition-all ${
                a.unlocked
                  ? `bg-slate-800/80 border-${a.color}-500/50 shadow-lg`
                  : 'bg-slate-900/40 border-slate-700/40 opacity-50'
              }`}>
              <div className={`text-3xl ${a.unlocked ? '' : 'grayscale opacity-40'}`}>{a.icon}</div>
              <div className="flex-1">
                <div className={`font-orbitron font-bold text-sm ${a.unlocked ? 'text-white' : 'text-slate-500'}`}>
                  {a.name}
                </div>
                <div className="text-slate-400 text-xs font-rajdhani mt-0.5">{a.desc}</div>
              </div>
              {a.unlocked ? (
                <span className="text-green-400 font-pixel text-xs">✓ GOT IT</span>
              ) : (
                <span className="text-slate-600 font-pixel text-xs">LOCKED</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 bg-slate-800/40 rounded-xl p-4 border border-slate-700 text-center">
          <div className="font-pixel text-xs text-yellow-400 mb-2">🎯 HOW TO UNLOCK</div>
          <div className="text-slate-400 text-xs font-rajdhani">
            Play games and win to unlock achievements. Each game has unique challenges!
          </div>
        </div>
      </div>
    </Modal>
  );
}
