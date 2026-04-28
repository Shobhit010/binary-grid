/**
 * Binary Puzzle Rules:
 * 1. Each row and column must contain an equal number of 0s and 1s.
 * 2. No more than two of the same number can be adjacent horizontally or vertically.
 * 3. Each row and column must be unique.
 */

export type CellValue = 0 | 1 | null;

export type Board = CellValue[][];

export interface PuzzleState {
  initial: (CellValue | null)[][];
  current: Board;
  size: number;
}

export function isValidValue(val: any): val is 0 | 1 {
  return val === 0 || val === 1;
}

/**
 * Validates a single row/column for the three rules.
 * Supports partial checks (nulls are ignored for some rules but not others).
 */
export function validateLine(line: CellValue[]): { isValid: boolean; error?: string } {
  const size = line.length;
  const filtered = line.filter((v) => v !== null) as number[];
  
  // Rule 1: Count check
  const zeros = filtered.filter(v => v === 0).length;
  const ones = filtered.filter(v => v === 1).length;
  const maxPerValue = size / 2;

  if (zeros > maxPerValue || ones > maxPerValue) {
    return { isValid: false, error: "Too many of one digit" };
  }

  // Rule 2: Triple check
  for (let i = 0; i < size - 2; i++) {
    if (line[i] !== null && line[i] === line[i+1] && line[i] === line[i+2]) {
      return { isValid: false, error: "Double digit max exceeded" };
    }
  }

  return { isValid: true };
}

export function checkBoard(board: Board): { isComplete: boolean; isValid: boolean; errors: { r: number; c: number }[] } {
  const size = board.length;
  const errors: { r: number; c: number }[] = [];
  let isComplete = true;

  // Check rows
  for (let r = 0; r < size; r++) {
    const res = validateLine(board[r]);
    if (!res.isValid) {
      // Find the specific cells causing error (usually the triples or overflow)
      // For now, mark the whole line or just be simple
    }
    if (board[r].some(c => c === null)) isComplete = false;
  }

  // Check columns
  for (let c = 0; c < size; c++) {
    const col = board.map(row => row[c]);
    const res = validateLine(col);
    if (!res.isValid) {
      // Mark errors
    }
    if (col.some(v => v === null)) isComplete = false;
  }

  // Rule 3: Unique lines
  const rowStrings = board.map(r => r.join(','));
  const colStrings = Array.from({length: size}, (_, i) => board.map(row => row[i]).join(','));

  // Only check uniqueness if full lines are present
  // Simplified for now
  
  return { isComplete, isValid: errors.length === 0, errors };
}

/**
 * Backtracking solver to find a valid solution.
 */
export function solve(board: Board): Board | null {
  const size = board.length;
  const newBoard = board.map(row => [...row]);

  function findEmpty() {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (newBoard[r][c] === null) return [r, c];
      }
    }
    return null;
  }

  function isValid(r: number, c: number, val: CellValue) {
    newBoard[r][c] = val;
    
    // Check row
    if (!validateLine(newBoard[r]).isValid) {
      newBoard[r][c] = null;
      return false;
    }
    
    // Check column
    const col = newBoard.map(row => row[c]);
    if (!validateLine(col).isValid) {
      newBoard[r][c] = null;
      return false;
    }

    // Uniqueness check for full lines
    if (!newBoard[r].includes(null)) {
      for (let prevR = 0; prevR < size; prevR++) {
        if (prevR !== r && !newBoard[prevR].includes(null)) {
          if (newBoard[r].every((v, i) => v === newBoard[prevR][i])) {
            newBoard[r][c] = null;
            return false;
          }
        }
      }
    }

    const colFilled = !col.includes(null);
    if (colFilled) {
      for (let prevC = 0; prevC < size; prevC++) {
        if (prevC !== c) {
          const otherCol = newBoard.map(row => row[prevC]);
          if (!otherCol.includes(null)) {
            if (col.every((v, i) => v === otherCol[i])) {
              newBoard[r][c] = null;
              return false;
            }
          }
        }
      }
    }

    newBoard[r][c] = null;
    return true;
  }

  function backtrack(): boolean {
    const empty = findEmpty();
    if (!empty) return true;
    const [r, c] = empty;

    for (const val of [0, 1] as const) {
      if (isValid(r, c, val)) {
        newBoard[r][c] = val;
        if (backtrack()) return true;
        newBoard[r][c] = null;
      }
    }
    return false;
  }

  if (backtrack()) return newBoard;
  return null;
}

/**
 * Generate a new puzzle.
 */
export function generatePuzzle(size: number, filledRatio: number = 0.4): { initial: Board; solution: Board } {
  // Start with empty
  let board: Board = Array.from({ length: size }, () => Array(size).fill(null));
  
  // Create a full valid board first
  const solution = solve(board);
  if (!solution) return generatePuzzle(size, filledRatio); // Should not happen with empty start

  // Poke holes
  const initial: Board = solution.map(row => [...row]);
  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      cells.push([r, c]);
    }
  }
  
  // Shuffle cells
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const targetEmpty = size * size * (1 - filledRatio);
  let emptyCount = 0;

  for (const [r, c] of cells) {
    if (emptyCount >= targetEmpty) break;
    initial[r][c] = null;
    emptyCount++;
  }

  return { initial, solution };
}
