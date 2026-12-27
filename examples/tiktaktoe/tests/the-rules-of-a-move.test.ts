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

const openRules = async () => import("../src/game/game");
const openPositions = async () => import("../src/game/cell-position");

const aCell = (overrides?: Partial<Coordinates>): Coordinates => ({
  row: 0,
  column: 0,
  ...overrides,
});

const aCoordinate = (): fc.Arbitrary<Coordinates> =>
  fc.record({ row: fc.nat({ max: 2 }), column: fc.nat({ max: 2 }) });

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

const marksOn = (game: Game): string[] =>
  game.board.flat().filter((cell): cell is "X" | "O" => cell !== null);

describe("The rules of a move", () => {
  it("the first mark placed on the board is an X", async () => {
    const { createGame, placeMark } = await openRules();
    const at = await theCellAt(aCell({ row: 1, column: 2 }));

    const move = placeMark({ game: createGame(), at });

    expect(move.outcome).toBe("placed");
    if (move.outcome !== "placed") {
      return;
    }
    expect(move.mark).toBe("X");
    expect(move.game.board[1][2]).toBe("X");
    expect(marksOn(move.game)).toHaveLength(1);
    expect(move.game.currentPlayer).toBe("O");
  });

  it("the mark placed after the first one is an O", async () => {
    const { createGame, placeMark } = await openRules();
    const first = placeMark({
      game: createGame(),
      at: await theCellAt(aCell({ row: 0, column: 0 })),
    });

    const second = placeMark({
      game: first.game,
      at: await theCellAt(aCell({ row: 2, column: 1 })),
    });

    expect(second.outcome).toBe("placed");
    if (second.outcome !== "placed") {
      return;
    }
    expect(second.mark).toBe("O");
    expect(second.game.board[2][1]).toBe("O");
    expect(second.game.board[0][0]).toBe("X");
    expect(marksOn(second.game)).toHaveLength(2);
    expect(second.game.currentPlayer).toBe("X");
  });

  it("placing a mark where one already stands leaves the board and the turn as they were", async () => {
    const { createGame, placeMark } = await openRules();
    const at = await theCellAt(aCell({ row: 1, column: 1 }));
    const played = placeMark({ game: createGame(), at });

    const refused = placeMark({ game: played.game, at });

    expect(refused.outcome).toBe("refused");
    if (refused.outcome !== "refused") {
      return;
    }
    expect(refused.reason).toMatch(/already/);
    expect(refused.game.board[1][1]).toBe("X");
    expect(marksOn(refused.game)).toHaveLength(1);
    expect(refused.game.currentPlayer).toBe("O");
    expect(refused.game.board).toEqual(played.game.board);
  });

  it("a mark lands in the cell it was addressed to", async () => {
    const { createGame, placeMark } = await openRules();

    const landings = await Promise.all(
      everyCoordinate().map(async (coordinates) => {
        const move = placeMark({
          game: createGame(),
          at: await theCellAt(coordinates),
        });
        const filled = move.game.board.flatMap((cells, row) =>
          cells.flatMap((cell, column) =>
            cell === null ? [] : [named(aCell({ row, column }))],
          ),
        );
        return { asked: named(coordinates), filled };
      }),
    );

    expect(landings).toHaveLength(9);
    expect(
      landings.filter(
        ({ asked, filled }) => filled.length === 1 && filled[0] === asked,
      ),
    ).toHaveLength(landings.length);
  });

  it("every cell of the board has a position a player can address", async () => {
    const { createGame } = await openRules();
    const { everyCellPosition } = await openPositions();

    const positions = everyCellPosition();

    expect(positions).toHaveLength(createGame().board.flat().length);
    expect(new Set(positions.map(named)).size).toBe(positions.length);
  });

  it("a board of three rows and three columns has no cell at row 3", async () => {
    const { cellPositionAt } = await openPositions();

    const outside = [
      aCell({ row: 3, column: 0 }),
      aCell({ row: -1, column: 2 }),
      aCell({ row: 0, column: 3 }),
      aCell({ row: 1.5, column: 1 }),
    ].map(cellPositionAt);

    expect(outside.filter((position) => position === null)).toHaveLength(
      outside.length,
    );
    expect(cellPositionAt(aCell({ row: 2, column: 2 }))).not.toBeNull();
  });

  const marks_never_change_the_game_they_were_given =
    async (): Promise<void> => {
      const { createGame, placeMark } = await openRules();
      const { cellPositionAt } = await openPositions();

      await fc.assert(
        fc.asyncProperty(
          fc.array(aCoordinate(), { minLength: 1, maxLength: 9 }),
          async (asked) => {
            const start = createGame();

            const trail = asked.reduce<
              readonly { readonly game: Game; readonly written: string }[]
            >((soFar, coordinates) => {
              const current = soFar[soFar.length - 1];
              if (current === undefined) {
                return soFar;
              }
              const at = cellPositionAt(coordinates);
              const next =
                at === null
                  ? current.game
                  : placeMark({ game: current.game, at }).game;
              return [...soFar, { game: next, written: JSON.stringify(next) }];
            }, [{ game: start, written: JSON.stringify(start) }]);

            expect(trail).toHaveLength(asked.length + 1);
            expect(
              trail.filter(
                ({ game, written }) => JSON.stringify(game) === written,
              ),
            ).toHaveLength(trail.length);
            expect(start.board.flat().filter((cell) => cell === null)).toHaveLength(
              9,
            );
            expect(start.currentPlayer).toBe("X");
          },
        ),
        { numRuns: 40 },
      );
    };

  it(
    "a sequence of moves leaves every game it was given untouched",
    marks_never_change_the_game_they_were_given,
  );

  const the_game_is_the_record_of_the_moves_it_accepted =
    async (): Promise<void> => {
      const { createGame, placeMark } = await openRules();
      const { cellPositionAt } = await openPositions();

      await fc.assert(
        fc.asyncProperty(
          fc.array(aCoordinate(), { minLength: 0, maxLength: 12 }),
          async (asked) => {
            const accepted = theRulesByHand(asked).taken;

            const played = asked.reduce((game, coordinates) => {
              const at = cellPositionAt(coordinates);
              return at === null ? game : placeMark({ game, at }).game;
            }, createGame());

            expect(marksOn(played)).toHaveLength(accepted.length);
            expect(
              played.board.flatMap((cells, row) =>
                cells.flatMap((cell, column) =>
                  cell === null ? [] : [named(aCell({ row, column }))],
                ),
              ).sort(),
            ).toEqual(accepted.map(named).sort());
            expect(played.currentPlayer).toBe(
              accepted.length % 2 === 0 ? "X" : "O",
            );
            expect(
              accepted.filter(
                (coordinates, order) =>
                  played.board[coordinates.row]?.[coordinates.column] ===
                  (order % 2 === 0 ? "X" : "O"),
              ),
            ).toHaveLength(accepted.length);
          },
        ),
        { numRuns: 40 },
      );
    };

  it(
    "the board holds exactly the cells the accepted moves addressed, in turn",
    the_game_is_the_record_of_the_moves_it_accepted,
  );
});
