export type CellIndex = 0 | 1 | 2;

export type CellIndexes = readonly [CellIndex, CellIndex, CellIndex];

export type CellPosition = {
  readonly row: CellIndex;
  readonly column: CellIndex;
};

const CELL_INDEXES: CellIndexes = [0, 1, 2];

const isCellIndex = (value: number): value is CellIndex =>
  CELL_INDEXES.some((index) => index === value);

export const gridSize = (): number => CELL_INDEXES.length;

export const everyCellIndex = (): CellIndexes => CELL_INDEXES;

export const cellPosition = (options: {
  readonly row: CellIndex;
  readonly column: CellIndex;
}): CellPosition =>
  Object.freeze<CellPosition>({ row: options.row, column: options.column });

export const everyCellPosition = (): readonly CellPosition[] =>
  CELL_INDEXES.flatMap((row) =>
    CELL_INDEXES.map((column) => cellPosition({ row, column })),
  );

export const cellPositionAt = (options: {
  readonly row: number;
  readonly column: number;
}): CellPosition | null => {
  const { row, column } = options;
  return isCellIndex(row) && isCellIndex(column)
    ? cellPosition({ row, column })
    : null;
};
