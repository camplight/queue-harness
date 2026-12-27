import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import type { CellPosition } from "../src/game/cell-position";
import type { Game } from "../src/game/game";
import type { Coordinates } from "./support/coordinates";
import {
  everyCoordinate,
  named,
  theRulesByHand,
} from "./support/the-rules-by-hand";
import {
  THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE,
  THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X,
} from "./support/the-games-of-the-request";

const openRules = async () => import("../src/game/game");
const openPositions = async () => import("../src/game/cell-position");

const aCell = (overrides?: Partial<Coordinates>): Coordinates => ({
  row: 0,
  column: 0,
  ...overrides,
});

const THE_MIDDLE_COLUMN_WON_BY_O: readonly Coordinates[] = [
  aCell({ row: 0, column: 0 }),
  aCell({ row: 0, column: 1 }),
  aCell({ row: 1, column: 0 }),
  aCell({ row: 1, column: 1 }),
  aCell({ row: 2, column: 2 }),
  aCell({ row: 2, column: 1 }),
];

const THE_DIAGONAL_FROM_THE_TOP_LEFT_WON_BY_X: readonly Coordinates[] = [
  aCell({ row: 0, column: 0 }),
  aCell({ row: 0, column: 1 }),
  aCell({ row: 1, column: 1 }),
  aCell({ row: 0, column: 2 }),
  aCell({ row: 2, column: 2 }),
];

const THE_DIAGONAL_FROM_THE_TOP_RIGHT_WON_BY_X: readonly Coordinates[] = [
  aCell({ row: 0, column: 2 }),
  aCell({ row: 0, column: 0 }),
  aCell({ row: 1, column: 1 }),
  aCell({ row: 1, column: 0 }),
  aCell({ row: 2, column: 0 }),
];

const theCellAt = async (coordinates: Coordinates): Promise<CellPosition> => {
  const { cellPositionAt } = await openPositions();
  const position = cellPositionAt(coordinates);
  if (position === null) {
    throw new Error(
      `WHAT: row ${String(coordinates.row)} column ${String(coordinates.column)} is no cell of the board. ` +
        "WHY: the case asks for a cell the board does not have. " +
        "HOW: address a row and a column between 0 and 2.",
    );
  }
  return position;
};

const aGameAfter = async (asked: readonly Coordinates[]): Promise<Game> => {
  const { createGame, placeMark } = await openRules();
  const addressed = await Promise.all(asked.map(theCellAt));
  return addressed.reduce(
    (game, at) => placeMark({ game, at }).game,
    createGame(),
  );
};

const marksOn = (game: Game): readonly string[] =>
  game.board.flatMap((cells, row) =>
    cells.flatMap((cell, column) =>
      cell === null ? [] : [named(aCell({ row, column }))],
    ),
  );

const aPlayOrder = (): fc.Arbitrary<readonly Coordinates[]> =>
  fc.shuffledSubarray([...everyCoordinate()], { minLength: 9, maxLength: 9 });

const aCoordinate = (): fc.Arbitrary<Coordinates> =>
  fc.record({ row: fc.nat({ max: 2 }), column: fc.nat({ max: 2 }) });

describe("The end of a game", () => {
  it("three marks across a row end the game and name the player who made them", async () => {
    const game = await aGameAfter(THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);

    const outcome = game.outcome;

    expect(outcome.kind).toBe("won");
    if (outcome.kind !== "won") {
      return;
    }
    expect(outcome.player).toBe("X");
    expect([...outcome.line].map(named).sort()).toEqual([
      "0,0",
      "0,1",
      "0,2",
    ]);
    expect(marksOn(game)).toHaveLength(5);
  });

  it("three marks down a column end the game and name the player who made them", async () => {
    const game = await aGameAfter(THE_MIDDLE_COLUMN_WON_BY_O);

    const outcome = game.outcome;

    expect(outcome.kind).toBe("won");
    if (outcome.kind !== "won") {
      return;
    }
    expect(outcome.player).toBe("O");
    expect([...outcome.line].map(named).sort()).toEqual([
      "0,1",
      "1,1",
      "2,1",
    ]);
    expect(marksOn(game)).toHaveLength(6);
  });

  it("three marks along the diagonal from the top left corner end the game", async () => {
    const game = await aGameAfter(THE_DIAGONAL_FROM_THE_TOP_LEFT_WON_BY_X);

    const outcome = game.outcome;

    expect(outcome.kind).toBe("won");
    if (outcome.kind !== "won") {
      return;
    }
    expect(outcome.player).toBe("X");
    expect([...outcome.line].map(named).sort()).toEqual([
      "0,0",
      "1,1",
      "2,2",
    ]);
  });

  it("three marks along the diagonal from the top right corner end the game", async () => {
    const game = await aGameAfter(THE_DIAGONAL_FROM_THE_TOP_RIGHT_WON_BY_X);

    const outcome = game.outcome;

    expect(outcome.kind).toBe("won");
    if (outcome.kind !== "won") {
      return;
    }
    expect(outcome.player).toBe("X");
    expect([...outcome.line].map(named).sort()).toEqual([
      "0,2",
      "1,1",
      "2,0",
    ]);
  });

  it("nine marks with no line of three end the game in a draw", async () => {
    const game = await aGameAfter(THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE);

    const outcome = game.outcome;

    expect(outcome.kind).toBe("draw");
    expect("player" in outcome).toBe(false);
    expect("line" in outcome).toBe(false);
    expect(marksOn(game)).toHaveLength(9);
  });

  it("a board with cells still open and no line of three has ended in neither", async () => {
    const game = await aGameAfter([
      aCell({ row: 0, column: 0 }),
      aCell({ row: 1, column: 1 }),
    ]);

    const outcome = game.outcome;

    expect(outcome.kind).toBe("in progress");
    expect("player" in outcome).toBe(false);
    expect("line" in outcome).toBe(false);
    expect(game.board.flat().filter((cell) => cell === null)).toHaveLength(7);
  });

  const a_move_after_the_end_leaves_the_game_as_it_was =
    async (): Promise<void> => {
      const { placeMark } = await openRules();
      const finished = await aGameAfter(THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
      const asItStood = JSON.stringify(finished);

      const refused = placeMark({
        game: finished,
        at: await theCellAt(aCell({ row: 2, column: 2 })),
      });

      expect(refused.outcome).toBe("refused");
      if (refused.outcome !== "refused") {
        return;
      }
      expect(refused.reason).toBe("the game has already ended");
      expect(JSON.stringify(refused.game)).toBe(asItStood);
      expect(marksOn(refused.game)).toHaveLength(5);
      expect(refused.game.currentPlayer).toBe("O");
    };

  it(
    "a move asked of a game that has ended leaves the board and the turn as they were",
    a_move_after_the_end_leaves_the_game_as_it_was,
  );

  it("the outcome of a game that has ended refuses every attempt to overwrite it", async () => {
    const finished = await aGameAfter(THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);

    const written = Reflect.set(finished.outcome, "kind", "draw");

    expect(written).toBe(false);
    expect(Reflect.set(finished, "outcome", { kind: "in progress" })).toBe(
      false,
    );
    expect(finished.outcome.kind).toBe("won");
  });

  const a_finished_game_never_changes_again = async (): Promise<void> => {
    const { placeMark } = await openRules();

    await fc.assert(
      fc.asyncProperty(
        aPlayOrder(),
        fc.array(aCoordinate(), { minLength: 1, maxLength: 5 }),
        async (order, later) => {
          const finished = await aGameAfter(order);
          expect(finished.outcome.kind).not.toBe("in progress");
          const asItStood = JSON.stringify(finished);

          const attempts = await Promise.all(
            later.map(async (coordinates) =>
              placeMark({
                game: finished,
                at: await theCellAt(coordinates),
              }),
            ),
          );

          expect(
            attempts.filter((move) => move.outcome === "refused"),
          ).toHaveLength(attempts.length);
          expect(
            attempts.filter(
              (move) => JSON.stringify(move.game) === asItStood,
            ),
          ).toHaveLength(attempts.length);
          expect(JSON.stringify(finished)).toBe(asItStood);
        },
      ),
      { numRuns: 30 },
    );
  };

  it(
    "a game that has ended is unchanged by every further move asked of it",
    a_finished_game_never_changes_again,
  );

  const the_outcome_is_the_one_the_eight_lines_say =
    async (): Promise<void> => {
      await fc.assert(
        fc.asyncProperty(
          aPlayOrder(),
          fc.nat({ max: 9 }),
          async (order, howMany) => {
            const asked = order.slice(0, howMany);

            const game = await aGameAfter(asked);

            const byHand = theRulesByHand(asked);
            expect(game.outcome.kind).toBe(byHand.outcome.kind);
            if (
              byHand.outcome.kind === "won" &&
              game.outcome.kind === "won"
            ) {
              expect(game.outcome.player).toBe(byHand.outcome.player);
              expect([...game.outcome.line].map(named).sort()).toEqual(
                [...byHand.outcome.line].map(named).sort(),
              );
            }
            expect(game.currentPlayer).toBe(byHand.toMove);
            expect([...marksOn(game)].sort()).toEqual(
              byHand.taken.map(named).sort(),
            );
          },
        ),
        { numRuns: 40 },
      );
    };

  it(
    "the end a game reports is the one the eight lines of the board say it is",
    the_outcome_is_the_one_the_eight_lines_say,
  );

  const a_game_still_in_progress_accepts_any_open_cell =
    async (): Promise<void> => {
      const { placeMark } = await openRules();

      await fc.assert(
        fc.asyncProperty(
          aPlayOrder(),
          fc.nat({ max: 4 }),
          async (order, howMany) => {
            const game = await aGameAfter(order.slice(0, howMany));
            expect(game.outcome.kind).toBe("in progress");
            const stillOpen = everyCoordinate().filter(
              (cell) => !marksOn(game).includes(named(cell)),
            );

            const played = await Promise.all(
              stillOpen.map(async (cell) =>
                placeMark({ game, at: await theCellAt(cell) }),
              ),
            );

            expect(stillOpen).toHaveLength(9 - howMany);
            expect(
              played.filter((move) => move.outcome === "placed"),
            ).toHaveLength(stillOpen.length);
            expect(
              played.filter(
                (move) => marksOn(move.game).length === howMany + 1,
              ),
            ).toHaveLength(stillOpen.length);
          },
        ),
        { numRuns: 25 },
      );
    };

  it(
    "a game that has not ended accepts a mark in any cell that is still open",
    a_game_still_in_progress_accepts_any_open_cell,
  );
});
