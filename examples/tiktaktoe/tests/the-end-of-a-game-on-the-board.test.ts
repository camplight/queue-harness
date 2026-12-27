import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { Box3, Mesh, MeshStandardMaterial, Object3D, Vector3 } from "three";
import { aCanvasOnScreen, aMouseAction, aWheelRoll } from "./support/browser";
import { theLibraryIsReadyToOrbit } from "./support/library";
import type { ScreenPoint, View } from "./support/board-on-screen";
import {
  aBoardOnScreen,
  centreOf,
  clickAt,
  clickOn,
  inRadians,
  isOnScreen,
  lookFrom,
  rayThrough,
  standsOn,
  theCellUnder,
  theNextFrameIsDrawn,
  theScreenPointOver,
} from "./support/board-on-screen";
import type { Coordinates } from "./support/coordinates";
import { named } from "./support/the-rules-by-hand";
import {
  THE_CELLS_STILL_OPEN_AFTER_THAT_WIN,
  THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE,
  THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X,
} from "./support/the-games-of-the-request";

theLibraryIsReadyToOrbit(aCanvasOnScreen({ width: 1, height: 1 }));

const openBoard = async () => import("../src/scene/board");
const openControls = async () => import("../src/scene/board-controls");

const BOARD_CENTRE = new Vector3(0, 0, 0);
const A_CLEAR_STEP_UP = 0.2;

const aCell = (overrides?: Partial<Coordinates>): Coordinates => ({
  row: 0,
  column: 0,
  ...overrides,
});

const topOf = (object: Object3D): number =>
  new Box3().setFromObject(object).max.y;

const theLowestCellTop = (view: View): number =>
  Math.min(...view.cells.map(topOf));

const theCellsStandingAbove = (view: View): readonly Object3D[] =>
  view.cells.filter(
    (cell) => topOf(cell) > theLowestCellTop(view) + A_CLEAR_STEP_UP,
  );

const theMarksStandingAbove = (view: View): readonly Object3D[] =>
  view
    .marks()
    .filter(
      (mark) =>
        new Box3().setFromObject(mark).min.y >
        theLowestCellTop(view) + A_CLEAR_STEP_UP,
    );

const theCellNamesOf = async (
  objects: readonly Object3D[],
): Promise<readonly string[]> => {
  const { cellPositionOf } = await openBoard();
  return objects.flatMap((object) => {
    const position = cellPositionOf(object);
    return position === null ? [] : [named(position)];
  });
};

const whatIsNearestUnder = (
  view: View,
  point: ScreenPoint,
): Object3D | null => {
  const [nearest] = rayThrough(view, point).intersectObjects(
    [...view.board.children],
    true,
  );
  return nearest === undefined ? null : nearest.object;
};

const THE_TOP_ROW: readonly Coordinates[] = [
  aCell({ row: 0, column: 0 }),
  aCell({ row: 0, column: 1 }),
  aCell({ row: 0, column: 2 }),
];

const theColourOf = (object: Object3D): number | null =>
  object instanceof Mesh && object.material instanceof MeshStandardMaterial
    ? object.material.color.getHex()
    : null;

const theColoursOf = (
  cells: readonly Object3D[],
): ReadonlySet<number | null> => new Set(cells.map(theColourOf));

const playedOut = (view: View, moves: readonly Coordinates[]): void => {
  moves.forEach((at) => {
    clickOn(view, at);
    theNextFrameIsDrawn(view);
  });
};

describe("The end of a game on the board", () => {
  it("completing the top row announces that X wins and stands that row above the rest of the board", async () => {
    const view = await aBoardOnScreen();

    playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);

    expect(view.statusLine.textContent).toBe("X wins");
    const raised = theCellsStandingAbove(view);
    expect([...(await theCellNamesOf(raised))].sort()).toEqual([
      "0,0",
      "0,1",
      "0,2",
    ]);
    const liftedMarks = theMarksStandingAbove(view);
    expect(liftedMarks).toHaveLength(3);
    expect(
      liftedMarks.filter((mark) =>
        raised.some((cell) => standsOn(mark, cell)),
      ),
    ).toHaveLength(liftedMarks.length);
    expect(view.marks()).toHaveLength(5);
    const seenFromTheOpeningView = await theCellNamesOf(
      raised.flatMap((cell) => {
        const point = theScreenPointOver(view, centreOf(cell));
        const nearest = isOnScreen(point)
          ? whatIsNearestUnder(view, point)
          : null;
        return nearest === null ? [] : [nearest];
      }),
    );
    expect([...seenFromTheOpeningView].sort()).toEqual([
      "0,0",
      "0,1",
      "0,2",
    ]);
  });

  it("the three winning cells are shown in a colour no other cell of the board has", async () => {
    const view = await aBoardOnScreen();

    playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);

    const winning = THE_TOP_ROW.map((at) => view.cell(at));
    const theRest = view.cells.filter((cell) => !winning.includes(cell));
    expect(theRest).toHaveLength(6);
    const winningColours = theColoursOf(winning);
    const restColours = theColoursOf(theRest);
    expect(winningColours.size).toBe(1);
    expect(winningColours.has(null)).toBe(false);
    expect(restColours.size).toBe(1);
    expect(
      [...winningColours].filter((colour) => restColours.has(colour)),
    ).toEqual([]);
  });

  it("clicking an empty cell after the game has ended places nothing and leaves the announcement", async () => {
    const view = await aBoardOnScreen();
    playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
    const open = aCell({ row: 2, column: 2 });
    const point = theScreenPointOver(view, centreOf(view.cell(open)));

    clickAt(view, point);

    expect(theCellUnder(view, point)).toBe(view.cell(open));
    expect(view.marks()).toHaveLength(5);
    expect(view.statusLine.textContent).toBe("X wins");
    expect(theCellsStandingAbove(view)).toHaveLength(3);
  });

  it("filling the last cell with no line of three announces a draw and stands no row above the rest", async () => {
    const view = await aBoardOnScreen();

    playedOut(view, THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE);

    expect(view.statusLine.textContent).toBe("Draw");
    expect(view.marks()).toHaveLength(9);
    expect(theCellsStandingAbove(view)).toHaveLength(0);
  });

  it("the view still turns and zooms after the game has ended", async () => {
    const view = await aBoardOnScreen();
    const { createBoardControls } = await openControls();
    createBoardControls({ camera: view.camera, canvas: view.canvas });
    playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
    const stood = view.camera.position.clone();

    view.canvas.dispatchEvent(aMouseAction("pointerdown", { x: 400, y: 300 }));
    view.canvas.dispatchEvent(aMouseAction("pointermove", { x: 600, y: 300 }));
    view.canvas.dispatchEvent(aMouseAction("pointerup", { x: 600, y: 300 }));
    const turned = view.camera.position.clone();
    view.canvas.dispatchEvent(aWheelRoll(-240));

    expect(turned.distanceTo(stood)).toBeGreaterThan(1);
    expect(view.camera.position.distanceTo(BOARD_CENTRE)).toBeLessThan(
      turned.distanceTo(BOARD_CENTRE),
    );
    expect(view.marks()).toHaveLength(5);
    expect(view.statusLine.textContent).toBe("X wins");
    expect(theCellsStandingAbove(view)).toHaveLength(3);
  });

  const the_raised_line_and_the_words_stay_from_every_angle =
    async (): Promise<void> => {
      await fc.assert(
        fc.asyncProperty(
          fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
          fc.double({ min: 15, max: 80, noNaN: true }),
          fc.constantFrom(...THE_CELLS_STILL_OPEN_AFTER_THAT_WIN),
          async (azimuth, degrees, open) => {
            const view = await aBoardOnScreen();
            playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
            lookFrom({
              camera: view.camera,
              azimuth,
              elevation: inRadians(degrees),
            });
            theNextFrameIsDrawn(view);
            const raised = theCellsStandingAbove(view);
            const seen = raised.flatMap((cell) => {
              const point = theScreenPointOver(view, centreOf(cell));
              const nearest = isOnScreen(point)
                ? whatIsNearestUnder(view, point)
                : null;
              return nearest === null ? [] : [nearest];
            });
            const point = theScreenPointOver(view, centreOf(view.cell(open)));
            fc.pre(isOnScreen(point));
            fc.pre(theCellUnder(view, point) === view.cell(open));

            clickAt(view, point);

            const names = await theCellNamesOf(seen);
            expect(raised).toHaveLength(3);
            expect(names).toHaveLength(raised.length);
            expect(
              names.filter((name) =>
                ["0,0", "0,1", "0,2"].includes(name),
              ),
            ).toHaveLength(names.length);
            expect(view.marks()).toHaveLength(5);
            expect(view.statusLine.textContent).toBe("X wins");
          },
        ),
        { numRuns: 12 },
      );
    };

  it(
    "the winning line is seen and the announcement stays, from every angle the view can be turned to",
    the_raised_line_and_the_words_stay_from_every_angle,
  );
});
