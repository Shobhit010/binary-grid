import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RefreshCcw, Trophy, Settings, ChevronLeft, ChevronRight, Info, AlertCircle } from "lucide-react";
import { 
  Board, 
  CellValue, 
  generatePuzzle, 
  validateLine, 
  checkBoard 
} from "../lib/logic";
import { Cell } from "./Cell";
import { soundEffects } from "../lib/sounds";

const SIZES = [4, 6, 8, 10];

export function Game() {
  const [size, setSize] = useState(6);
  const [board, setBoard] = useState<Board>([]);
  const [initialBoard, setInitialBoard] = useState<Board>([]);
  const [solution, setSolution] = useState<Board>([]);
  const [history, setHistory] = useState<Board[]>([]);
  const [isSolved, setIsSolved] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const initGame = useCallback((newSize: number) => {
    const { initial, solution: sol } = generatePuzzle(newSize, 0.4);
    setBoard(initial.map(row => [...row]));
    setInitialBoard(initial.map(row => [...row]));
    setSolution(sol);
    setHistory([]);
    setIsSolved(false);
  }, []);

  useEffect(() => {
    initGame(size);
  }, [size, initGame]);

  const handleCellClick = (r: number, c: number) => {
    if (initialBoard[r][c] !== null || isSolved) return;

    const newBoard = board.map(row => [...row]);
    const current = newBoard[r][c];
    
    // Cycle: null -> 0 -> 1 -> null
    if (current === null) newBoard[r][c] = 0;
    else if (current === 0) newBoard[r][c] = 1;
    else newBoard[r][c] = null;

    setBoard(newBoard);
    
    // Check if solved
    const allFilled = newBoard.every(row => row.every(cell => cell !== null));
    if (allFilled) {
      const isCorrect = newBoard.every((row, ri) => 
        row.every((cell, ci) => cell === solution[ri][ci])
      );
      if (isCorrect) {
        setIsSolved(true);
        soundEffects.success();
      } else {
        soundEffects.error();
      }
    }
  };

  const isCellValid = (r: number, c: number) => {
    const val = board[r][c];
    if (val === null) return true;

    // Check row for triples
    const row = board[r];
    if (c >= 2 && row[c-1] === val && row[c-2] === val) return false;
    if (c >= 1 && c < size - 1 && row[c-1] === val && row[c+1] === val) return false;
    if (c < size - 2 && row[c+1] === val && row[c+2] === val) return false;

    // Check column for triples
    const col = board.map(row => row[c]);
    if (r >= 2 && col[r-1] === val && col[r-2] === val) return false;
    if (r >= 1 && r < size - 1 && col[r-1] === val && col[r+1] === val) return false;
    if (r < size - 2 && col[r+1] === val && col[r+2] === val) return false;

    // Check count
    const rowCounts = { 0: row.filter(v => v === 0).length, 1: row.filter(v => v === 1).length };
    const colCounts = { 0: col.filter(v => v === 0).length, 1: col.filter(v => v === 1).length };
    
    if (rowCounts[val as 0 | 1] > size / 2) return false;
    if (colCounts[val as 0 | 1] > size / 2) return false;

    return true;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 max-w-2xl mx-auto">
      {/* Header */}
      <header className="w-full flex justify-between items-center mb-12">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold tracking-tighter text-[var(--ink)]">BINARY GRID</h1>
          <p className="text-[11px] font-mono tracking-widest text-[var(--gray-mid)] uppercase">Logic Protocol v1.0</p>
        </div>
        <div className="flex gap-2">
           <button 
            onClick={() => setShowRules(!showRules)}
            className="p-2 rounded-full hover:bg-[var(--gray-subtle)] transition-colors"
            title="Rules"
          >
            <Info size={20} className="text-[var(--gray-mid)]" />
          </button>
          <button 
            onClick={() => setBoard(initialBoard.map(row => [...row]))}
            className="p-2 rounded-full hover:bg-[var(--gray-subtle)] transition-colors"
            title="Clear Board"
          >
            <RefreshCcw size={20} className="text-[var(--gray-mid)]" />
          </button>
          <button 
            onClick={() => initGame(size)}
            className="p-2 rounded-full hover:bg-[var(--gray-subtle)] transition-colors"
            title="New Puzzle"
          >
            <Settings size={20} className="text-[var(--gray-mid)]" />
          </button>
        </div>
      </header>

      {/* Difficulty Selector */}
      <div className="flex gap-1 mb-8 p-1 bg-[var(--gray-subtle)] rounded-full">
        {SIZES.map(s => (
          <button
            key={s}
            onClick={() => setSize(s)}
            className={`
              px-6 py-2 rounded-full text-xs font-bold transition-all
              ${size === s ? "bg-white text-[var(--ink)] shadow-sm" : "text-[var(--gray-mid)] hover:text-[var(--ink)]"}
            `}
          >
            {s}x{s}
          </button>
        ))}
      </div>

      {/* Grid Container */}
      <div className="relative group">
        <div 
          className="border-l border-t border-[var(--gray-subtle)] bg-[var(--gray-subtle)] overflow-hidden shadow-2xl shadow-black/5"
          style={{ width: "400px", height: "400px", display: 'grid', gridTemplateColumns: `repeat(${size}, 1fr)` }}
        >
          {board.map((row, r) => 
            row.map((val, c) => (
              <Cell 
                key={`${r}-${c}`}
                value={val}
                isInitial={initialBoard[r][c] !== null}
                isValid={isCellValid(r, c)}
                onClick={() => handleCellClick(r, c)}
                size={size}
              />
            ))
          )}
        </div>

        {/* Solved Overlay */}
        <AnimatePresence>
          {isSolved && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10"
            >
              <Trophy size={64} className="text-yellow-500 mb-4 animate-bounce" />
              <h2 className="text-2xl font-bold tracking-tight mb-6">PROTOCOL COMPLETE</h2>
              <button 
                onClick={() => initGame(size)}
                className="px-8 py-3 bg-[var(--ink)] text-white rounded-full font-bold hover:scale-105 active:scale-95 transition-all"
              >
                Next Puzzle
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Info */}
      <footer className="mt-12 w-full">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl border border-[var(--gray-subtle)] bg-white/50">
            <span className="block text-[10px] font-mono text-[var(--gray-mid)] uppercase mb-1">Constraints</span>
            <div className="flex gap-2">
               <div className="w-1 h-1 rounded-full bg-blue-500 mt-2" />
               <p className="text-[13px] leading-relaxed">No 3 matching digits in sequence.</p>
            </div>
          </div>
          <div className="p-4 rounded-2xl border border-[var(--gray-subtle)] bg-white/50">
            <span className="block text-[10px] font-mono text-[var(--gray-mid)] uppercase mb-1">Balance</span>
             <div className="flex gap-2">
               <div className="w-1 h-1 rounded-full bg-blue-500 mt-2" />
               <p className="text-[13px] leading-relaxed">Equal zeros & ones per line.</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              className="bg-white p-8 rounded-3xl max-w-sm w-full shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-6">Logic Guidelines</h3>
              <ul className="space-y-4 mb-8">
                <li className="flex gap-3">
                  <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full bg-black text-white text-[10px] font-bold">1</div>
                  <p className="text-sm">Each row and column must have equal numbers of 0s and 1s.</p>
                </li>
                <li className="flex gap-3">
                  <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full bg-black text-white text-[10px] font-bold">2</div>
                  <p className="text-sm">No more than two identical numbers can be adjacent (no "000" or "111").</p>
                </li>
                <li className="flex gap-3">
                  <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full bg-black text-white text-[10px] font-bold">3</div>
                  <p className="text-sm">No two rows or columns can be exactly the same.</p>
                </li>
              </ul>
              <button 
                onClick={() => setShowRules(false)}
                className="w-full py-4 bg-[var(--gray-subtle)] rounded-2xl font-bold hover:bg-neutral-200"
              >
                Understood
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
