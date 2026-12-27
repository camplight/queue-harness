import type { CellIndex, CellIndexes, CellPosition } from "./cell-position";
import { cellPosition, everyCellIndex } from "./cell-position";

export type WinningLine = readonly [CellPosition, CellPosition, CellPosition];

const theLineThrough = (
  rows: CellIndexes,
  columns: CellIndexes,
): WinningLine =>
  Object.freeze<WinningLine>([
    cellPosition({ row: rows[0], column: columns[0] }),
    cellPosition({ row: rows[1], column: columns[1] }),
    cellPosition({ row: rows[2], column: columns[2] }),
  ]);

const theSameThreeTimes = (index: CellIndex): CellIndexes => [
  index,
  index,
  index,
];

const inOrder = (): CellIndexes => everyCellIndex();

const inReverse = (): CellIndexes => {
  const [first, second, third] = everyCellIndex();
  return [third, second, first];
};

const acrossTheRows = (): readonly WinningLine[] =>
  everyCellIndex().map((row) =>
    theLineThrough(theSameThreeTimes(row), inOrder()),
  );

const downTheColumns = (): readonly WinningLine[] =>
  everyCellIndex().map((column) =>
    theLineThrough(inOrder(), theSameThreeTimes(column)),
  );

const alongTheDiagonals = (): readonly WinningLine[] => [
  theLineThrough(inOrder(), inOrder()),
  theLineThrough(inOrder(), inReverse()),
];

export const everyWinningLine = (): readonly WinningLine[] =>
  Object.freeze([
    ...acrossTheRows(),
    ...downTheColumns(),
    ...alongTheDiagonals(),
  ]);
