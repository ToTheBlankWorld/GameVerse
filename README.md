# 🎮 GameVerse Arcade

> A neon-powered, retro-futuristic arcade packed into a single React app. 8 classic games, AI opponents, achievements, leaderboard, and a CRT-inspired UI — all in your browser.

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/TailwindCSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

---

## ✨ Features

- 🎯 **8 fully-playable games** — Tic-Tac-Toe, Chess, Snake, Memory Match, Whack-A-Mole, Rock-Paper-Scissors (with RPSLS mode), Pong, and Minesweeper
- 🤖 **AI opponents** — Minimax-based unbeatable Tic-Tac-Toe AI, classic Chess, smart Pong AI
- 🏆 **Achievement system** — 12 unlockable awards tracking progress across the arcade
- ⚙️ **Customization** — Player name, 3 color themes, sound & particle toggles
- 🌟 **Neon visual effects** — Custom CSS animations, particle system, animated grid, glitching title
- 💾 **Single-file build** — `vite-plugin-singlefile` packages the entire app into one HTML file
- 📱 **Responsive** — Works on desktop, tablet, and mobile
- ⌨️ **Keyboard controls** — Snake (WASD/Arrows), Pong (W/S, ↑/↓), Minesweeper right-click flag

---

## 🕹️ The Games

| Game | Description | Modes |
|------|-------------|-------|
| **Tic-Tac-Toe** | Classic 3x3 grid strategy | PvP or vs AI (Minimax) |
| **Chess** | Full chess with piece movement, captures, and pawn promotion | 2-Player |
| **Snake** | Eat food, grow longer, collect bonus stars | 5 speed levels |
| **Memory Match** | Flip cards to find matching pairs | 4 difficulty levels (6–16 pairs) |
| **Whack-A-Mole** | Smash moles, dodge bombs, grab stars | Combo system with multipliers |
| **Rock-Paper-Scissors** | Classic RPS or the epic RPSLS mode | Lizard & Spock variant |
| **Pong** | The legendary arcade classic | Vs AI or 2-Player, 3 speed modes |
| **Minesweeper** | Clear the board without exploding | Easy / Medium / Hard |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9 (or pnpm / yarn)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/interactive-react-game-collection.git
cd interactive-react-game-collection

# Install dependencies
npm install

# Start the dev server
npm run dev
```

## 📁 Project Structure

```
interactive-react-game-collection/
├── index.html                  # HTML entry point with Google Fonts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── LICENSE
├── README.md
└── src/
    ├── main.tsx                # React root
    ├── App.tsx                 # Arcade hub, state, modals orchestration
    ├── index.css               # Tailwind + custom neon styles
    ├── components/
    │   ├── Modal.tsx
    │   ├── WelcomeModal.tsx
    │   ├── LeaderboardModal.tsx
    │   ├── SettingsModal.tsx
    │   └── AchievementsModal.tsx
    ├── games/
    │   ├── TicTacToe.tsx
    │   ├── Chess.tsx
    │   ├── Snake.tsx
    │   ├── MemoryMatch.tsx
    │   ├── WhackAMole.tsx
    │   ├── RockPaperScissors.tsx
    │   ├── Pong.tsx
    │   └── Minesweeper.tsx
    └── utils/
        └── cn.ts               # clsx + tailwind-merge helper
```

---

## 🛠️ Tech Stack

- **[React 19](https://react.dev/)** — UI framework
- **[Vite 7](https://vite.dev/)** — Build tool & dev server
- **[TypeScript 5](https://www.typescriptlang.org/)** — Type safety
- **[Tailwind CSS 4](https://tailwindcss.com/)** — Utility-first styling via `@tailwindcss/vite`
- **[vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile)** — Bundles everything into a single HTML file
- **[clsx](https://github.com/lukeed/clsx) + [tailwind-merge](https://github.com/dcastil/tailwind-merge)** — Class name composition

Zero runtime state-management libraries — just React hooks.

---

## 🎨 Design Highlights

- **Custom CSS animations** — float, glitch, pulse-glow, scanline, rainbow, zoomIn, slideIn, fadeIn
- **Neon text/border utilities** — `.neon-text-purple`, `.neon-border-blue`, etc.
- **Animated cyber-grid + stars background** — pure CSS, no images
- **Custom fonts** — Press Start 2P (pixel), Orbitron (futuristic), Rajdhani (body)
- **Particle system** — Burst of glowing dots on every game-card click

---

## ⌨️ Keyboard Shortcuts

| Game | Keys |
|------|------|
| Snake | `WASD` or `Arrow Keys` |
| Pong P1 | `W` / `S` |
| Pong P2 | `↑` / `↓` |
| Minesweeper | Right-click to flag 🚩 |

---

## 🏆 Achievements

12 achievements are scattered across the games:

- 🎮 **First Steps** — Play your first game
- ❌ **Tic-Tac-Master** — Win a Tic-Tac-Toe game
- ♟️ **Grandmaster** — Win a game of Chess
- 🐍 **Hungry Snake** — Score 100 points in Snake
- 🃏 **Sharp Mind** — Complete Easy Memory Match
- 🧠 **Photographic Memory** — Complete Expert Memory Match
- 🔨 **Mole Slayer** — Score 200 points in Whack-A-Mole
- 🔥 **On Fire!** — Get a 5-win streak in RPS
- 🏓 **Pong Legend** — Win a game of Pong
- 🌟 **Game Explorer** — Play all 8 games
- 🖖 **Live Long & Play** — Try RPSLS mode
- 💣 **Bomb Defuser** — Clear a Hard Minesweeper board

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.

---

## 🙏 Acknowledgments

- Inspired by classic arcade games and 80s neon aesthetics
- Built with modern React, Vite, and Tailwind CSS
- Fonts: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), [Orbitron](https://fonts.google.com/specimen/Orbitron), [Rajdhani](https://fonts.google.com/specimen/Rajdhani)

<p align="center">Made with ⚡ React + 🎨 Tailwind</p>


Then open <http://localhost:5173> in your browser. 🎮

### Build for production

```bash
npm run build
npm run preview
```

The production build is a **single self-contained HTML file** (thanks to `vite-plugin-singlefile`) you can drop on any static host, GitHub Pages, or even open directly from disk.

---
