import { useState, useCallback } from 'react';

type Color = 'white' | 'black';
type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
interface Piece { type: PieceType; color: Color; }
type Square = Piece | null;
type Board = Square[][];

const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  white: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  black: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};

function initBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
  const backRow: PieceType[] = ['R','N','B','Q','K','B','N','R'];
  for (let c = 0; c < 8; c++) {
    board[0][c] = { type: backRow[c], color: 'black' };
    board[1][c] = { type: 'P', color: 'black' };
    board[6][c] = { type: 'P', color: 'white' };
    board[7][c] = { type: backRow[c], color: 'white' };
  }
  return board;
}

function isInBounds(r: number, c: number) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

function getValidMoves(board: Board, r: number, c: number): [number, number][] {
  const piece = board[r][c];
  if (!piece) return [];
  const moves: [number, number][] = [];
  const { type, color } = piece;
  const opp: Color = color === 'white' ? 'black' : 'white';
  const addIfValid = (nr: number, nc: number, captureOnly = false, moveOnly = false) => {
    if (!isInBounds(nr, nc)) return false;
    const target = board[nr][nc];
    if (moveOnly && target) return false;
    if (captureOnly && !target) return false;
    if (target && target.color === color) return false;
    moves.push([nr, nc]);
    return !target;
  };
  const slide = (dr: number, dc: number) => {
    let nr = r + dr, nc = c + dc;
    while (isInBounds(nr, nc)) {
      const target = board[nr][nc];
      if (target) { if (target.color === opp) moves.push([nr, nc]); break; }
      moves.push([nr, nc]);
      nr += dr; nc += dc;
    }
  };

  if (type === 'P') {
    const dir = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;
    addIfValid(r + dir, c, false, true);
    if (r === startRow && !board[r + dir][c]) addIfValid(r + 2 * dir, c, false, true);
    addIfValid(r + dir, c - 1, true);
    addIfValid(r + dir, c + 1, true);
  } else if (type === 'N') {
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]
      .forEach(([dr,dc]) => addIfValid(r+dr, c+dc));
  } else if (type === 'B') {
    [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr,dc]) => slide(dr,dc));
  } else if (type === 'R') {
    [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => slide(dr,dc));
  } else if (type === 'Q') {
    [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr,dc]) => slide(dr,dc));
  } else if (type === 'K') {
    [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
      .forEach(([dr,dc]) => addIfValid(r+dr, c+dc));
  }
  return moves;
}

export default function Chess() {
  const [board, setBoard] = useState<Board>(initBoard());
  const [selected, setSelected] = useState<[number,number] | null>(null);
  const [validMoves, setValidMoves] = useState<[number,number][]>([]);
  const [turn, setTurn] = useState<Color>('white');
  const [captured, setCaptured] = useState<{ white: Piece[]; black: Piece[] }>({ white: [], black: [] });
  const [status, setStatus] = useState<string>('White to move');
  const [gameOver, setGameOver] = useState(false);
  const [promotionPawn, setPromotionPawn] = useState<{ r: number; c: number } | null>(null);

  const handleClick = useCallback((r: number, c: number) => {
    if (gameOver || promotionPawn) return;
    const piece = board[r][c];

    if (selected) {
      const [sr, sc] = selected;
      const isValid = validMoves.some(([vr, vc]) => vr === r && vc === c);
      if (isValid) {
        const newBoard = board.map(row => [...row]);
        const newCaptured = { white: [...captured.white], black: [...captured.black] };
        if (newBoard[r][c]) {
          const cap = newBoard[r][c]!;
          if (cap.color === 'white') newCaptured.black.push(cap);
          else newCaptured.white.push(cap);
          if (cap.type === 'K') {
            setGameOver(true);
            setStatus(`🏆 ${turn === 'white' ? 'White' : 'Black'} Wins!`);
          }
        }
        newBoard[r][c] = newBoard[sr][sc];
        newBoard[sr][sc] = null;

        // Pawn promotion
        if (newBoard[r][c]?.type === 'P' && (r === 0 || r === 7)) {
          setBoard(newBoard);
          setCaptured(newCaptured);
          setSelected(null);
          setValidMoves([]);
          setPromotionPawn({ r, c });
          return;
        }

        setBoard(newBoard);
        setCaptured(newCaptured);
        setSelected(null);
        setValidMoves([]);
        if (!gameOver) {
          const next: Color = turn === 'white' ? 'black' : 'white';
          setTurn(next);
          setStatus(`${next === 'white' ? 'White' : 'Black'} to move`);
        }
      } else {
        if (piece && piece.color === turn) {
          setSelected([r, c]);
          setValidMoves(getValidMoves(board, r, c));
        } else {
          setSelected(null);
          setValidMoves([]);
        }
      }
    } else {
      if (piece && piece.color === turn) {
        setSelected([r, c]);
        setValidMoves(getValidMoves(board, r, c));
      }
    }
  }, [board, selected, validMoves, turn, gameOver, captured, promotionPawn]);

  const promote = (type: PieceType) => {
    if (!promotionPawn) return;
    const { r, c } = promotionPawn;
    const newBoard = board.map(row => [...row]);
    newBoard[r][c] = { type, color: turn };
    setBoard(newBoard);
    setPromotionPawn(null);
    const next: Color = turn === 'white' ? 'black' : 'white';
    setTurn(next);
    setStatus(`${next === 'white' ? 'White' : 'Black'} to move`);
  };

  const reset = () => {
    setBoard(initBoard());
    setSelected(null);
    setValidMoves([]);
    setTurn('white');
    setCaptured({ white: [], black: [] });
    setStatus('White to move');
    setGameOver(false);
    setPromotionPawn(null);
  };

  const isSelected = (r: number, c: number) => selected?.[0] === r && selected?.[1] === c;
  const isValidMove = (r: number, c: number) => validMoves.some(([vr,vc]) => vr === r && vc === c);

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Status */}
      <div className={`font-orbitron font-bold text-lg px-6 py-2 rounded-xl ${
        gameOver ? 'neon-text-green bg-green-900/20 border border-green-500' : 
        turn === 'white' ? 'neon-text-blue bg-blue-900/20 border border-blue-500' : 'text-slate-200 bg-slate-800 border border-slate-600'
      }`}>
        {status}
      </div>

      {/* Captured by white */}
      <div className="flex gap-1 flex-wrap justify-center min-h-6">
        {captured.white.map((p, i) => (
          <span key={i} className="text-xl opacity-70">{PIECE_UNICODE[p.color][p.type]}</span>
        ))}
      </div>

      {/* Board */}
      <div className="border-2 border-amber-700 shadow-2xl shadow-amber-900/50 rounded-lg overflow-hidden">
        {board.map((row, r) => (
          <div key={r} className="flex">
            <div className="w-6 flex items-center justify-center text-amber-600 text-xs font-bold bg-amber-950">
              {8 - r}
            </div>
            {row.map((piece, c) => {
              const light = (r + c) % 2 === 0;
              let bg = light ? 'chess-light' : 'chess-dark';
              if (isSelected(r, c)) bg = 'chess-selected';
              return (
                <button
                  key={c}
                  onClick={() => handleClick(r, c)}
                  className={`w-12 h-12 relative flex items-center justify-center text-3xl transition-all ${bg} hover:brightness-110`}
                >
                  {isValidMove(r, c) && (
                    <span className={`absolute inset-0 flex items-center justify-center ${piece ? 'ring-4 ring-green-400 ring-inset opacity-70' : ''}`}>
                      {!piece && <span className="w-3 h-3 rounded-full bg-green-400 opacity-50"></span>}
                    </span>
                  )}
                  {piece && (
                    <span className={`z-10 drop-shadow-lg select-none ${piece.color === 'white' ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]' : 'text-gray-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.3)]'}`}>
                      {PIECE_UNICODE[piece.color][piece.type]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex ml-6">
          {['a','b','c','d','e','f','g','h'].map(l => (
            <div key={l} className="w-12 text-center text-amber-600 text-xs font-bold bg-amber-950 py-1">{l}</div>
          ))}
        </div>
      </div>

      {/* Captured by black */}
      <div className="flex gap-1 flex-wrap justify-center min-h-6">
        {captured.black.map((p, i) => (
          <span key={i} className="text-xl opacity-70">{PIECE_UNICODE[p.color][p.type]}</span>
        ))}
      </div>

      {/* Promotion modal */}
      {promotionPawn && (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl p-6 neon-border-yellow text-center animate-zoomIn">
            <div className="font-pixel text-yellow-400 text-sm mb-4">♟ PROMOTE PAWN</div>
            <div className="flex gap-4">
              {(['Q','R','B','N'] as PieceType[]).map(t => (
                <button key={t} onClick={() => promote(t)}
                  className="w-16 h-16 text-4xl rounded-xl bg-slate-800 hover:bg-yellow-900/30 border-2 border-yellow-700 hover:border-yellow-400 transition-all">
                  {PIECE_UNICODE[turn][t]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <button onClick={reset}
        className="px-8 py-2 bg-amber-700 hover:bg-amber-600 text-white rounded-lg font-orbitron font-bold transition-all border border-amber-500">
        🔄 New Game
      </button>
    </div>
  );
}
