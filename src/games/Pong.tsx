import { useState, useEffect, useRef, useCallback } from 'react';

const W = 600, H = 400;
const PADDLE_H = 80, PADDLE_W = 12;
const BALL_SIZE = 12;
const PADDLE_SPEED = 5;
const WINNING_SCORE = 7;

interface GameState {
  ballX: number; ballY: number; ballVX: number; ballVY: number;
  p1Y: number; p2Y: number;
  score1: number; score2: number;
}

function initState(): GameState {
  const angle = (Math.random() * 60 - 30) * Math.PI / 180;
  const dir = Math.random() > 0.5 ? 1 : -1;
  return {
    ballX: W / 2, ballY: H / 2,
    ballVX: Math.cos(angle) * 4 * dir,
    ballVY: Math.sin(angle) * 4,
    p1Y: H / 2 - PADDLE_H / 2,
    p2Y: H / 2 - PADDLE_H / 2,
    score1: 0, score2: 0,
  };
}

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(initState());
  const keysRef = useRef<Set<string>>(new Set());
  const rafRef = useRef<number>(0);
  const [running, setRunning] = useState(false);
  const [scores, setScores] = useState({ s1: 0, s2: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState('');
  const [mode, setMode] = useState<'pvp' | 'ai'>('ai');
  const [speed, setSpeed] = useState(1);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const s = stateRef.current;

    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, W, H);

    // Center line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = 'rgba(180,31,255,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();
    ctx.setLineDash([]);

    // Paddles
    const drawPaddle = (x: number, y: number, color: string, glow: string) => {
      ctx.shadowColor = glow;
      ctx.shadowBlur = 15;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, PADDLE_W, PADDLE_H, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    drawPaddle(10, s.p1Y, '#00f0ff', '#00f0ff');
    drawPaddle(W - 10 - PADDLE_W, s.p2Y, '#ff006e', '#ff006e');

    // Ball
    ctx.shadowColor = '#ffe600';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffe600';
    ctx.beginPath();
    ctx.arc(s.ballX, s.ballY, BALL_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Scores
    ctx.font = 'bold 48px "Orbitron", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,240,255,0.7)';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 10;
    ctx.fillText(String(s.score1), W / 4, 60);
    ctx.fillStyle = 'rgba(255,0,110,0.7)';
    ctx.shadowColor = '#ff006e';
    ctx.fillText(String(s.score2), 3 * W / 4, 60);
    ctx.shadowBlur = 0;
  }, []);

  const tick = useCallback(() => {
    const s = stateRef.current;
    const spd = speed;

    // Move player 1 paddle
    if (keysRef.current.has('w') || keysRef.current.has('W') || keysRef.current.has('ArrowUp')) {
      s.p1Y = Math.max(0, s.p1Y - PADDLE_SPEED);
    }
    if (keysRef.current.has('s') || keysRef.current.has('S') || keysRef.current.has('ArrowDown')) {
      s.p1Y = Math.min(H - PADDLE_H, s.p1Y + PADDLE_SPEED);
    }

    // AI / player 2
    if (mode === 'ai') {
      const aiTarget = s.ballY - PADDLE_H / 2 + (Math.random() - 0.5) * 20 / spd;
      const diff = aiTarget - s.p2Y;
      s.p2Y += Math.sign(diff) * Math.min(Math.abs(diff), PADDLE_SPEED * 0.85);
    } else {
      if (keysRef.current.has('ArrowUp')) s.p2Y = Math.max(0, s.p2Y - PADDLE_SPEED);
      if (keysRef.current.has('ArrowDown')) s.p2Y = Math.min(H - PADDLE_H, s.p2Y + PADDLE_SPEED);
    }
    s.p1Y = Math.max(0, Math.min(H - PADDLE_H, s.p1Y));
    s.p2Y = Math.max(0, Math.min(H - PADDLE_H, s.p2Y));

    // Move ball
    s.ballX += s.ballVX * spd;
    s.ballY += s.ballVY * spd;

    // Wall bounce
    if (s.ballY - BALL_SIZE / 2 <= 0) { s.ballY = BALL_SIZE / 2; s.ballVY *= -1; }
    if (s.ballY + BALL_SIZE / 2 >= H) { s.ballY = H - BALL_SIZE / 2; s.ballVY *= -1; }

    // Paddle collision P1
    if (s.ballX - BALL_SIZE / 2 <= 10 + PADDLE_W && s.ballX - BALL_SIZE / 2 >= 10 &&
        s.ballY >= s.p1Y && s.ballY <= s.p1Y + PADDLE_H) {
      s.ballVX = Math.abs(s.ballVX) * 1.05;
      const rel = (s.ballY - (s.p1Y + PADDLE_H / 2)) / (PADDLE_H / 2);
      s.ballVY = rel * 5;
      s.ballX = 10 + PADDLE_W + BALL_SIZE / 2;
    }

    // Paddle collision P2
    if (s.ballX + BALL_SIZE / 2 >= W - 10 - PADDLE_W && s.ballX + BALL_SIZE / 2 <= W - 10 &&
        s.ballY >= s.p2Y && s.ballY <= s.p2Y + PADDLE_H) {
      s.ballVX = -Math.abs(s.ballVX) * 1.05;
      const rel = (s.ballY - (s.p2Y + PADDLE_H / 2)) / (PADDLE_H / 2);
      s.ballVY = rel * 5;
      s.ballX = W - 10 - PADDLE_W - BALL_SIZE / 2;
    }

    // Cap speed
    const spV = Math.sqrt(s.ballVX ** 2 + s.ballVY ** 2);
    if (spV > 15) { s.ballVX = s.ballVX / spV * 15; s.ballVY = s.ballVY / spV * 15; }

    // Score
    let scored = false;
    if (s.ballX < 0) { s.score2++; scored = true; }
    if (s.ballX > W) { s.score1++; scored = true; }

    if (scored) {
      setScores({ s1: s.score1, s2: s.score2 });
      if (s.score1 >= WINNING_SCORE || s.score2 >= WINNING_SCORE) {
        setGameOver(true);
        setWinner(s.score1 >= WINNING_SCORE ? (mode === 'ai' ? '🎉 You Win!' : '🔵 Player 1 Wins!') : (mode === 'ai' ? '🤖 AI Wins!' : '🔴 Player 2 Wins!'));
        setRunning(false);
        return;
      }
      const angle = (Math.random() * 60 - 30) * Math.PI / 180;
      const dir = s.ballX < 0 ? 1 : -1;
      s.ballX = W / 2; s.ballY = H / 2;
      s.ballVX = Math.cos(angle) * 4 * dir;
      s.ballVY = Math.sin(angle) * 4;
    }

    draw();
    rafRef.current = requestAnimationFrame(tick);
  }, [mode, speed, draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    if (!running) { cancelAnimationFrame(rafRef.current); return; }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running, tick]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (['ArrowUp','ArrowDown','w','s'].includes(e.key)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  const startGame = () => {
    stateRef.current = initState();
    setScores({ s1: 0, s2: 0 });
    setGameOver(false);
    setWinner('');
    setRunning(true);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Controls */}
      <div className="flex gap-4 flex-wrap justify-center">
        <div className="flex gap-2">
          {(['pvp','ai'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); if (running) startGame(); }}
              className={`px-4 py-1.5 rounded-lg font-orbitron font-bold text-xs transition-all ${
                mode === m ? 'bg-purple-600 neon-border-purple text-white' : 'bg-slate-800 text-slate-400 border border-slate-600 hover:border-purple-500'
              }`}>
              {m === 'pvp' ? '👥 PvP' : '🤖 vs AI'}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <span className="text-slate-400 text-xs font-pixel">SPEED</span>
          {[1,1.5,2].map(sp => (
            <button key={sp} onClick={() => setSpeed(sp)}
              className={`px-3 py-1.5 rounded-lg font-orbitron font-bold text-xs transition-all ${
                speed === sp ? 'bg-yellow-600 neon-border-yellow text-black' : 'bg-slate-800 text-slate-400 border border-slate-600'
              }`}>
              {sp === 1 ? 'Normal' : sp === 1.5 ? 'Fast' : 'Turbo'}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative rounded-xl overflow-hidden neon-border-purple shadow-2xl shadow-purple-900/50">
        <canvas ref={canvasRef} width={W} height={H} className="block max-w-full" style={{ maxWidth: '100%' }} />
        {!running && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 gap-4">
            <div className="font-pixel text-2xl neon-text-purple">🏓 PONG</div>
            <div className="text-slate-400 text-sm font-rajdhani text-center">
              {mode === 'ai' ? 'W/S or ↑↓ to move' : 'P1: W/S | P2: ↑↓'}
            </div>
            <button onClick={startGame}
              className="px-8 py-3 bg-purple-700 hover:bg-purple-600 text-white rounded-xl font-pixel text-sm neon-border-purple transition-all">
              START GAME
            </button>
          </div>
        )}
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 gap-4">
            <div className="font-pixel text-2xl neon-text-yellow animate-pulse">{winner}</div>
            <div className="text-slate-300 font-rajdhani text-lg">Final Score: {scores.s1} - {scores.s2}</div>
            <button onClick={startGame}
              className="px-8 py-3 bg-yellow-600 hover:bg-yellow-500 text-black rounded-xl font-pixel text-sm neon-border-yellow transition-all">
              PLAY AGAIN
            </button>
          </div>
        )}
      </div>

      {/* Score display */}
      <div className="flex gap-8 font-orbitron font-bold">
        <span className="neon-text-blue text-2xl">P1: {scores.s1}</span>
        <span className="text-slate-500">|</span>
        <span className="neon-text-pink text-2xl">{mode === 'ai' ? 'AI' : 'P2'}: {scores.s2}</span>
      </div>

      <div className="text-slate-500 text-xs font-rajdhani">First to {WINNING_SCORE} wins!</div>
    </div>
  );
}
