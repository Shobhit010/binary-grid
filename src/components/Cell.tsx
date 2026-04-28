import { motion } from "motion/react";
import { CellValue } from "../lib/logic";
import { soundEffects } from "../lib/sounds";

interface CellProps {
  value: CellValue;
  isInitial: boolean;
  isValid: boolean;
  onClick: () => void;
  size: number;
}

export function Cell({ value, isInitial, isValid, onClick, size }: CellProps) {
  const handleClick = () => {
    if (isInitial) return;
    soundEffects.click();
    onClick();
  };

  return (
    <motion.button
      whileHover={!isInitial ? { backgroundColor: "rgba(0,0,0,0.03)" } : {}}
      whileTap={!isInitial ? { scale: 0.95 } : {}}
      onClick={handleClick}
      className={`
        relative flex items-center justify-center
        border-r border-b border-[var(--gray-subtle)]
        transition-colors duration-200
        ${isInitial ? "bg-white cursor-default" : "bg-white cursor-pointer"}
        ${!isValid && !isInitial ? "bg-red-50" : ""}
      `}
      style={{
        width: `${400 / size}px`,
        height: `${400 / size}px`,
      }}
    >
      <motion.span
        key={value === null ? "empty" : value}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`
          font-mono font-bold select-none
          ${isInitial ? "text-[var(--ink)]" : "text-blue-600"}
          ${!isValid ? "text-red-500" : ""}
        `}
        style={{ fontSize: `${200 / size}px` }}
      >
        {value === null ? "" : value}
      </motion.span>

      {/* Error indicator */}
      {!isValid && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 border-2 border-red-200 pointer-events-none"
        />
      )}
    </motion.button>
  );
}
