import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import type { Game } from "../src/game/game";
import type { Coordinates } from "./support/coordinates";
import { THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X } from "./support/the-games-of-the-request";

const openRules = async () => import("../src/game/game");
const openPositions = async () => import("../src/game/cell-position");

const aCell = (row: number, column: number): Coordinates => ({ row, column });

const aCoordinate = (): fc.Arbitrary<Coordinates> =>
  fc.record({ row: fc.nat({ max: 2 }), column: fc.nat({ max: 2 }) });

const playedFrom = async (moves: readonly Coordinates[]): Promise<Game> => {
  const { createGame, placeMark } = await openRules();
  const { cellPositionAt } = await openPositions();
  return moves.reduce<Game>((game, coordinates) => {
    const at = cellPositionAt(coordinates);
    if (at === null) {
      throw new Error(
        `WHAT: row ${String(coordinates.row)} column ${String(coordinates.column)} is no cell of the board. ` +
          "WHY: the case plays a move on a cell the board does not have. " +
          "HOW: address a row and a column between 0 and 2.",
      );
    }
    return placeMark({ game, at }).game;
  }, createGame());
};

const expectTheOpeningState = (game: Game): void => {
  expect(game.board.flat()).toHaveLength(9);
  expect(game.board.flat().filter((cell) => cell !== null)).toHaveLength(0);
  expect(game.currentPlayer).toBe("X");
  expect(game.outcome).toEqual({ kind: "in progress" });
};

describe("Starting over in the rules", () => {
  it("resetting a finished game gives an empty board with X to move and no outcome", async () => {
    const { resetGame } = await openRules();
    const finished = await playedFrom(THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
    expect(finished.outcome.kind).toBe("won");

    const fresh = resetGame({ game: finished });

    expectTheOpeningState(fresh);
    expect(fresh).not.toBe(finished);
  });

  it("resetting a game in progress gives an empty board with X to move and no outcome", async () => {
    const { resetGame } = await openRules();
    const inProgress = await playedFrom([aCell(0, 0), aCell(1, 1)]);
    expect(inProgress.outcome.kind).toBe("in progress");

    const fresh = resetGame({ game: inProgress });

    expectTheOpeningState(fresh);
  });

  it("resetting a game that has no mark yet gives the same opening state as a new game", async () => {
    const { createGame, resetGame } = await openRules();

    const fresh = resetGame({ game: createGame() });

    expect(fresh).toEqual(createGame());
  });

  it("resetting twice in a row gives the same opening state each time", async () => {
    const { createGame, resetGame } = await openRules();
    const first = resetGame({ game: createGame() });

    const second = resetGame({ game: first });

    expect(second).toEqual(first);
    expectTheOpeningState(second);
  });

  it("a game made by a reset accepts an X on the cell a finished game had taken", async () => {
    const { placeMark, resetGame } = await openRules();
    const { cellPositionAt } = await openPositions();
    const finished = await playedFrom(THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
    const at = cellPositionAt(aCell(0, 0));
    expect(at).not.toBeNull();
    if (at === null) {
      return;
    }

    const move = placeMark({ game: resetGame({ game: finished }), at });

    expect(move.outcome).toBe("placed");
    expect(move.game.board[0][0]).toBe("X");
    expect(move.game.currentPlayer).toBe("O");
  });

  it("the state a reset gives cannot be changed in place", async () => {
    const { createGame, resetGame } = await openRules();
    const fresh = resetGame({ game: createGame() });

    expect(Reflect.set(fresh, "currentPlayer", "O")).toBe(false);
    expect(fresh.currentPlayer).toBe("X");
    expect(Reflect.set(fresh.board[0], 0, "X")).toBe(false);
    expect(fresh.board[0][0]).toBeNull();
  });

  const resetting_gives_the_opening_state_however_a_game_was_played = async (): Promise<void> => {
    const { resetGame } = await openRules();

    await fc.assert(
      fc.asyncProperty(
        fc.array(aCoordinate(), { maxLength: 12 }),
        async (moves) => {
          const played = await playedFrom(moves);

          expectTheOpeningState(resetGame({ game: played }));
        },
      ),
      { numRuns: 200 },
    );
  };

  it(
    "however a game was played, resetting it gives the opening state",
    resetting_gives_the_opening_state_however_a_game_was_played,
  );

  const a_reset_game_accepts_the_first_mark_on_any_cell = async (): Promise<void> => {
    const { placeMark, resetGame } = await openRules();
    const { cellPositionAt } = await openPositions();

    await fc.assert(
      fc.asyncProperty(
        fc.array(aCoordinate(), { maxLength: 12 }),
        aCoordinate(),
        async (moves, target) => {
          const played = await playedFrom(moves);
          const at = cellPositionAt(target);
          expect(at).not.toBeNull();
          if (at === null) {
            return;
          }

          const move = placeMark({ game: resetGame({ game: played }), at });

          expect(move.outcome).toBe("placed");
          expect(move.game.board[at.row][at.column]).toBe("X");
        },
      ),
      { numRuns: 200 },
    );
  };

  it(
    "a reset game accepts the first mark on any cell",
    a_reset_game_accepts_the_first_mark_on_any_cell,
  );
});
