import type { CellIndex, CellPosition } from "./cell-position";
import type { WinningLine } from "./winning-lines";
import { everyWinningLine } from "./winning-lines";

export type Player = "X" | "O";

export type Cell = Player | null;

export type Row = readonly [Cell, Cell, Cell];

export type Board = readonly [Row, Row, Row];

export type Outcome =
  | { readonly kind: "in progress" }
  | {
      readonly kind: "won";
      readonly player: Player;
      readonly line: WinningLine;
    }
  | { readonly kind: "draw" };

export type Game = {
  readonly board: Board;
  readonly currentPlayer: Player;
  readonly outcome: Outcome;
};

export type Move =
  | {
      readonly outcome: "placed";
      readonly game: Game;
      readonly mark: Player;
      readonly at: CellPosition;
    }
  | {
      readonly outcome: "refused";
      readonly game: Game;
      readonly reason:
        | "the cell already holds a mark"
        | "the game has already ended";
    };

const FIRST_PLAYER: Player = "X";

const emptyRow = (): Row => Object.freeze<Row>([null, null, null]);

const emptyBoard = (): Board =>
  Object.freeze<Board>([emptyRow(), emptyRow(), emptyRow()]);

const replacedAt = <T>(
  three: readonly [T, T, T],
  index: CellIndex,
  value: T,
): readonly [T, T, T] =>
  Object.freeze<readonly [T, T, T]>([
    index === 0 ? value : three[0],
    index === 1 ? value : three[1],
    index === 2 ? value : three[2],
  ]);

const otherPlayer = (player: Player): Player => (player === "X" ? "O" : "X");

const markAt = (board: Board, at: CellPosition): Cell =>
  board[at.row][at.column];

const theLineCompletedBy = (board: Board, player: Player): WinningLine | null =>
  everyWinningLine().find((line) =>
    line.every((at) => markAt(board, at) === player),
  ) ?? null;

const everyCellHoldsAMark = (board: Board): boolean =>
  board.flat().every((cell) => cell !== null);

const theOutcomeOf = (board: Board, lastMark: Player): Outcome => {
  const line = theLineCompletedBy(board, lastMark);
  if (line !== null) {
    return Object.freeze<Outcome>({ kind: "won", player: lastMark, line });
  }
  return Object.freeze<Outcome>(
    everyCellHoldsAMark(board) ? { kind: "draw" } : { kind: "in progress" },
  );
};

export const createGame = (): Game =>
  Object.freeze<Game>({
    board: emptyBoard(),
    currentPlayer: FIRST_PLAYER,
    outcome: Object.freeze<Outcome>({ kind: "in progress" }),
  });

export const resetGame = (_options: { readonly game: Game }): Game =>
  createGame();

export const placeMark = (options: {
  readonly game: Game;
  readonly at: CellPosition;
}): Move => {
  const { game, at } = options;
  if (game.outcome.kind !== "in progress") {
    return Object.freeze<Move>({
      outcome: "refused",
      game,
      reason: "the game has already ended",
    });
  }
  if (markAt(game.board, at) !== null) {
    return Object.freeze<Move>({
      outcome: "refused",
      game,
      reason: "the cell already holds a mark",
    });
  }
  const mark = game.currentPlayer;
  const row = replacedAt(game.board[at.row], at.column, mark);
  const board = replacedAt(game.board, at.row, row);
  return Object.freeze<Move>({
    outcome: "placed",
    game: Object.freeze<Game>({
      board,
      currentPlayer: otherPlayer(mark),
      outcome: theOutcomeOf(board, mark),
    }),
    mark,
    at,
  });
};
