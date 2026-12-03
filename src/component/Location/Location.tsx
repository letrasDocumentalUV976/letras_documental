import React from "react";

const Location = ({
  row,
  col,
  setSelectedCell,
  selectedCell,
}: {
  row: number;
  col: number;
  setSelectedCell: (cell: { col: number; row: number }) => void;
  selectedCell: { col: number; row: number } | null;
}) => {
  return (
    <div
      className="mx-auto my-5 grid w-fit gap-2 [--cell-h:28px] [--cell-w:44px] sm:gap-3 sm:[--cell-h:40px] sm:[--cell-w:72px] lg:[--cell-h:48px] lg:[--cell-w:88px]"
      style={{ gridTemplateColumns: `repeat(${col}, var(--cell-w))` }}
    >
      {Array.from({ length: row }).map((_, rowIndex) =>
        Array.from({ length: col }).map((_, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            onClick={() => setSelectedCell({ col: colIndex, row: rowIndex })}
            className={`h-[var(--cell-h)] w-[var(--cell-w)] cursor-pointer rounded border border-[#ccc] ${
              selectedCell?.row === rowIndex && selectedCell?.col === colIndex
                ? "bg-primary"
                : "bg-[#c2c2c2]"
            }`}
          />
        ))
      )}
    </div>
  );
};

export default Location;
