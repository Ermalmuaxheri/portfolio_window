import { useEffect, useState } from "react";

const ROWS = 9, COLS = 9, MINES = 10;

type Cell = { mine: boolean; revealed: boolean; flagged: boolean; adj: number };
type Board = Cell[][];
type Phase = "idle" | "playing" | "won" | "lost";

const NUM_COLOR = ["", "#1565c0", "#2e7d32", "#c62828", "#1a237e", "#880e4f", "#006064", "#212121", "#616161"];

function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 })),
  );
}

function buildBoard(safeR: number, safeC: number): Board {
  const b = emptyBoard();
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (b[r][c].mine) continue;
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    b[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (b[r][c].mine) continue;
      let adj = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc].mine) adj++;
        }
      b[r][c].adj = adj;
    }
  }
  return b;
}

function flood(board: Board, r: number, c: number): Board {
  const b: Board = board.map((row) => row.map((cell) => ({ ...cell })));
  const stack: [number, number][] = [[r, c]];
  while (stack.length) {
    const [cr, cc] = stack.pop()!;
    if (cr < 0 || cr >= ROWS || cc < 0 || cc >= COLS) continue;
    if (b[cr][cc].revealed || b[cr][cc].flagged || b[cr][cc].mine) continue;
    b[cr][cc].revealed = true;
    if (b[cr][cc].adj === 0)
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if (dr !== 0 || dc !== 0) stack.push([cr + dr, cc + dc]);
  }
  return b;
}

export default function Minesweeper() {
  const [board,  setBoard]  = useState<Board>(emptyBoard);
  const [phase,  setPhase]  = useState<Phase>("idle");
  const [flags,  setFlags]  = useState(0);
  const [time,   setTime]   = useState(0);

  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setTime((t) => Math.min(t + 1, 999)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  function restart() {
    setBoard(emptyBoard());
    setPhase("idle");
    setFlags(0);
    setTime(0);
  }

  function handleClick(r: number, c: number) {
    if (phase === "won" || phase === "lost") return;
    if (board[r][c].flagged || board[r][c].revealed) return;

    let b = board;
    let next: Phase = phase;

    if (phase === "idle") {
      b = buildBoard(r, c);
      next = "playing";
    }

    if (b[r][c].mine) {
      setBoard(b.map((row) => row.map((cell) => (cell.mine ? { ...cell, revealed: true } : cell))));
      setPhase("lost");
      return;
    }

    const after = flood(b, r, c);
    const won   = after.flat().every((cell) => cell.mine || cell.revealed);
    setBoard(after);
    setPhase(won ? "won" : next);
  }

  function handleFlag(e: React.MouseEvent, r: number, c: number) {
    e.preventDefault();
    if (phase === "won" || phase === "lost" || board[r][c].revealed) return;
    const wasFlagged = board[r][c].flagged;
    setBoard((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? { ...cell, flagged: !cell.flagged } : cell)),
      ),
    );
    setFlags((f) => (wasFlagged ? f - 1 : f + 1));
  }

  const face     = phase === "lost" ? "😵" : phase === "won" ? "😎" : "🙂";
  const minesLeft = Math.max(0, MINES - flags);

  // Classic raised-border cell (unrevealed)
  const raised = "bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-[#7b7b7b] border-r-[#7b7b7b]";
  // Sunken (revealed)
  const sunken = "bg-[#c0c0c0] border border-[#7b7b7b]";

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-start gap-2 bg-[#c0c0c0] select-none p-3 overflow-auto">
      {/* Header bar */}
      <div className="w-full flex items-center justify-between border-2 border-t-white border-l-white border-b-[#7b7b7b] border-r-[#7b7b7b] bg-[#c0c0c0] px-3 py-1.5">
        <span className="font-mono font-bold text-xl text-[#ff0000] bg-black px-1 min-w-[3ch] text-right leading-none">
          {String(minesLeft).padStart(3, "0")}
        </span>

        <button
          className={[
            "w-9 h-9 text-2xl flex items-center justify-center",
            "border-2 border-t-white border-l-white border-b-[#7b7b7b] border-r-[#7b7b7b]",
            "active:border-t-[#7b7b7b] active:border-l-[#7b7b7b] active:border-b-white active:border-r-white",
          ].join(" ")}
          onClick={restart}
          title="New game"
        >
          {face}
        </button>

        <span className="font-mono font-bold text-xl text-[#ff0000] bg-black px-1 min-w-[3ch] text-right leading-none">
          {String(time).padStart(3, "0")}
        </span>
      </div>

      {/* Mine grid */}
      <div className="border-2 border-t-[#7b7b7b] border-l-[#7b7b7b] border-b-white border-r-white">
        {board.map((row, r) => (
          <div key={r} className="flex">
            {row.map((cell, c) => {
              const hidden = !cell.revealed;
              return (
                <button
                  key={c}
                  className={["w-7 h-7 flex items-center justify-center text-sm font-bold leading-none", hidden ? raised : cell.mine ? `${sunken} bg-red-500` : sunken].join(" ")}
                  onClick={() => handleClick(r, c)}
                  onContextMenu={(e) => handleFlag(e, r, c)}
                >
                  {hidden
                    ? cell.flagged ? "🚩" : null
                    : cell.mine
                    ? "💣"
                    : cell.adj > 0
                    ? <span style={{ color: NUM_COLOR[cell.adj] }}>{cell.adj}</span>
                    : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {phase === "won"  && <p className="text-sm font-bold text-green-800 mt-1">You Win! 🎉</p>}
      {phase === "lost" && <p className="text-sm font-bold text-red-700  mt-1">Game Over — click 🙂 to retry</p>}
    </div>
  );
}
