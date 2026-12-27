import { describe, expect, it } from "vitest";
import * as fc from "fast-check";

const openRules = async () => import("../src/game/game");

const aCellCoordinate = (): fc.Arbitrary<number> => fc.nat({ max: 2 });

describe("New game", () => {
  it("a new game starts with nine empty cells", async () => {
    const { createGame } = await openRules();

    const game = createGame();

    const cells = game.board.flat();
    expect(cells).toHaveLength(9);
    expect(cells.filter((cell) => cell === null)).toHaveLength(cells.length);
  });

  it("a new game gives the first turn to X", async () => {
    const { createGame } = await openRules();

    const game = createGame();

    expect(game.currentPlayer).toBe("X");
  });

  const new_game_cells_refuse_every_write = async (): Promise<void> => {
    const { createGame } = await openRules();

    await fc.assert(
      fc.asyncProperty(
        aCellCoordinate(),
        aCellCoordinate(),
        fc.anything(),
        async (row, column, mark) => {
          const game = createGame();
          const cells = game.board[row];
          expect(cells).toBeDefined();
          if (cells === undefined) {
            return;
          }

          const written = Reflect.set(cells, column, mark);

          expect(written).toBe(false);
          expect(game.board[row]?.[column]).toBeNull();
          expect(Reflect.set(game, "currentPlayer", "O")).toBe(false);
          expect(game.currentPlayer).toBe("X");
        },
      ),
      { numRuns: 50 },
    );
  };

  it(
    "the cells of a new game refuse every attempt to overwrite them",
    new_game_cells_refuse_every_write,
  );
});
