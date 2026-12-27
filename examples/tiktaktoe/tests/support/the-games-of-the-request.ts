import type { Coordinates } from "./coordinates";

const cell = (row: number, column: number): Coordinates => ({ row, column });

export const THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X: readonly Coordinates[] = [
  cell(0, 0),
  cell(1, 0),
  cell(0, 1),
  cell(1, 1),
  cell(0, 2),
];

export const THE_CELLS_STILL_OPEN_AFTER_THAT_WIN: readonly Coordinates[] = [
  cell(1, 2),
  cell(2, 0),
  cell(2, 1),
  cell(2, 2),
];

export const THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE: readonly Coordinates[] =
  [
    cell(0, 0),
    cell(1, 1),
    cell(0, 2),
    cell(0, 1),
    cell(1, 0),
    cell(1, 2),
    cell(2, 1),
    cell(2, 0),
    cell(2, 2),
  ];
