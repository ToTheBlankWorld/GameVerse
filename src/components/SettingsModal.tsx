import Modal from './Modal';

interface Settings {
  soundEnabled: boolean;
  particlesEnabled: boolean;
  theme: 'neon' | 'retro' | 'cyber';
  playerName: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onUpdate: (s: Settings) => void;
}

export default function SettingsModal({ isOpen, onClose, settings, onUpdate }: Props) {
  const update = (key: keyof Settings, value: unknown) => {
    onUpdate({ ...settings, [key]: value });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} variant="info">
      <div className="p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">⚙️</div>
          <h2 className="font-pixel text-xl neon-text-blue">SETTINGS</h2>
        </div>

        <div className="space-y-5">
          {/* Player name */}
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
            <label className="block font-pixel text-xs text-cyan-400 mb-2">👤 PLAYER NAME</label>
            <input
              type="text"
              value={settings.playerName}
              onChange={(e) => update('playerName', e.target.value.slice(0, 16))}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white font-orbitron focus:border-cyan-500 focus:outline-none"
              placeholder="Enter your name..."
              maxLength={16}
            />
          </div>

          {/* Theme */}
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
            <label className="block font-pixel text-xs text-purple-400 mb-3">🎨 COLOR THEME</label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'neon', label: 'Neon', icon: '💜', colors: 'from-purple-600 to-blue-600' },
                { id: 'retro', label: 'Retro', icon: '🕹️', colors: 'from-green-600 to-yellow-600' },
                { id: 'cyber', label: 'Cyber', icon: '🔵', colors: 'from-cyan-600 to-teal-600' },
              ] as const).map(t => (
                <button key={t.id} onClick={() => update('theme', t.id)}
                  className={`py-3 rounded-xl font-orbitron font-bold text-xs text-white bg-gradient-to-br ${t.colors} transition-all ${
                    settings.theme === t.id ? 'ring-2 ring-white scale-105' : 'opacity-60 hover:opacity-80'
                  }`}>
                  <div className="text-xl mb-1">{t.icon}</div>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700 space-y-4">
            <label className="block font-pixel text-xs text-yellow-400 mb-2">🎛️ OPTIONS</label>
            {[
              { key: 'soundEnabled', label: '🔊 Sound Effects', desc: 'Game audio feedback' },
              { key: 'particlesEnabled', label: '✨ Particle Effects', desc: 'Visual flourishes' },
            ].map(opt => (
              <div key={opt.key} className="flex items-center justify-between">
                <div>
                  <div className="font-orbitron font-bold text-sm text-white">{opt.label}</div>
                  <div className="text-slate-500 text-xs font-rajdhani">{opt.desc}</div>
                </div>
                <button
                  onClick={() => update(opt.key as keyof Settings, !settings[opt.key as keyof Settings])}
                  className={`relative w-14 h-7 rounded-full transition-all ${
                    settings[opt.key as keyof Settings] ? 'bg-purple-600' : 'bg-slate-600'
                  }`}
                >
                  <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-all ${
                    settings[opt.key as keyof Settings] ? 'left-7' : 'left-0.5'
                  }`} />
                </button>
              </div>
            ))}
          </div>

          {/* Keyboard shortcuts */}
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
            <label className="block font-pixel text-xs text-green-400 mb-3">⌨️ CONTROLS</label>
            <div className="grid grid-cols-2 gap-2 text-sm font-rajdhani text-slate-400">
              <div>Snake: <span className="text-white">WASD / Arrows</span></div>
              <div>Pong P1: <span className="text-white">W / S</span></div>
              <div>Pong P2: <span className="text-white">↑ / ↓</span></div>
              <div>Mine Flag: <span className="text-white">Right click</span></div>
            </div>
          </div>
        </div>

        <button onClick={onClose}
          className="mt-6 w-full py-3 bg-gradient-to-r from-blue-700 to-purple-700 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-pixel text-sm neon-border-blue transition-all">
          💾 SAVE & CLOSE
        </button>
      </div>
    </Modal>
  );
}
