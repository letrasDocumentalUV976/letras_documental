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
      className="mx-auto my-5 grid w-fit gap-2"
      style={{ gridTemplateColumns: `repeat(${col}, 40px)` }}
    >
      {Array.from({ length: row }).map((_, rowIndex) =>
        Array.from({ length: col }).map((_, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            onClick={() => setSelectedCell({ col: colIndex, row: rowIndex })}
            className={`h-[20px] w-[40px] cursor-pointer border border-[#ccc] ${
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
