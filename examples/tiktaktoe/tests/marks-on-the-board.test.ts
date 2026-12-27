import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { Box3, Object3D, Vector3 } from "three";
import {
  aCanvasOnScreen,
  aMouseAction,
  aRightButtonMouseAction,
} from "./support/browser";
import { theLibraryIsReadyToOrbit } from "./support/library";
import type { Coordinates } from "./support/coordinates";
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
  theMarkIsUnder,
  theNextFrameIsDrawn,
  theScreenPointOver,
} from "./support/board-on-screen";

theLibraryIsReadyToOrbit(aCanvasOnScreen({ width: 1, height: 1 }));

const openControls = async () => import("../src/scene/board-controls");

const aCell = (overrides?: Partial<Coordinates>): Coordinates => ({
  row: 1,
  column: 1,
  ...overrides,
});

const fillsItsOwnMiddle = (view: View, mark: Object3D): boolean =>
  rayThrough(view, theScreenPointOver(view, centreOf(mark))).intersectObject(
    mark,
    true,
  ).length > 0;

const theOnlyMarkOn = (view: View): Object3D => {
  const [mark, ...rest] = view.marks();
  if (mark === undefined || rest.length > 0) {
    throw new Error(
      `WHAT: the board shows ${String(view.marks().length)} marks, not the single one this case needs. ` +
        "WHY: the case clicks one empty cell and then works on the mark that click stands up. " +
        "HOW: click exactly one empty cell before asking for the only mark on the board.",
    );
  }
  return mark;
};

const theSilhouetteOf = (
  view: View,
  mark: Object3D,
): { readonly from: ScreenPoint; readonly to: ScreenPoint } => {
  const box = new Box3().setFromObject(mark);
  const corners = [box.min.x, box.max.x].flatMap((x) =>
    [box.min.y, box.max.y].flatMap((y) =>
      [box.min.z, box.max.z].map((z) =>
        theScreenPointOver(view, new Vector3(x, y, z)),
      ),
    ),
  );
  const across = corners.map((corner) => corner.x);
  const down = corners.map((corner) => corner.y);
  return {
    from: { x: Math.min(...across), y: Math.min(...down) },
    to: { x: Math.max(...across), y: Math.max(...down) },
  };
};

const SCAN_STEP_IN_PIXELS = 2;

const everyPixelBetween = (from: number, to: number): readonly number[] =>
  Array.from(
    { length: Math.ceil((to - from) / SCAN_STEP_IN_PIXELS) + 1 },
    (_, step) => from + step * SCAN_STEP_IN_PIXELS,
  );

const aPointOverTheMarkThatOtherwisePicksAnotherCell = (options: {
  view: View;
  mark: Object3D;
  seat: Object3D;
}): ScreenPoint | null => {
  const { view, mark, seat } = options;
  const { from, to } = theSilhouetteOf(view, mark);
  const found = everyPixelBetween(from.y, to.y)
    .flatMap((y) => everyPixelBetween(from.x, to.x).map((x) => ({ x, y })))
    .find((point) => {
      const cell = theCellUnder(view, point);
      return (
        cell !== null && cell !== seat && theMarkIsUnder(view, point, mark)
      );
    });
  return found ?? null;
};

describe("Marks on the board", () => {
  it("clicking an empty cell stands a mark on that cell and asks O to move", async () => {
    const view = await aBoardOnScreen();
    const at = aCell({ row: 0, column: 2 });

    clickOn(view, at);

    const marks = view.marks();
    expect(marks).toHaveLength(1);
    expect(
      marks.filter((mark) => standsOn(mark, view.cell(at))),
    ).toHaveLength(marks.length);
    expect(view.statusLine.textContent).toBe("O to move");
  });

  it("clicking a second empty cell stands another mark there and asks X to move", async () => {
    const view = await aBoardOnScreen();
    const first = aCell({ row: 0, column: 2 });
    const second = aCell({ row: 2, column: 0 });
    clickOn(view, first);

    clickOn(view, second);

    const marks = view.marks();
    expect(marks).toHaveLength(2);
    expect(
      marks.filter(
        (mark) =>
          standsOn(mark, view.cell(first)) ||
          standsOn(mark, view.cell(second)),
      ),
    ).toHaveLength(marks.length);
    expect(
      marks.filter((mark) => standsOn(mark, view.cell(second))),
    ).toHaveLength(1);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("clicking a cell that already holds a mark adds nothing and leaves the status line as it was", async () => {
    const view = await aBoardOnScreen();
    const at = aCell({ row: 1, column: 1 });
    clickOn(view, at);
    const standing = view.marks();
    const shown = view.statusLine.textContent;

    clickOn(view, at);

    expect(view.marks()).toHaveLength(1);
    expect(view.marks()[0]).toBe(standing[0]);
    expect(view.statusLine.textContent).toBe(shown);
    expect(view.statusLine.textContent).toBe("O to move");
  });

  it("clicking the background away from the board changes nothing", async () => {
    const view = await aBoardOnScreen();
    const corner = { x: 5, y: 5 };

    clickAt(view, corner);

    expect(theCellUnder(view, corner)).toBeNull();
    expect(view.marks()).toHaveLength(0);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("dragging to turn the view places no mark, not even in the cell it is let go over", async () => {
    const view = await aBoardOnScreen();
    const { createBoardControls } = await openControls();
    createBoardControls({ camera: view.camera, canvas: view.canvas });
    const start = theScreenPointOver(view, centreOf(view.cell(aCell())));
    const stood = view.camera.position.clone();
    const far = aCell({ row: 2, column: 2 });

    view.canvas.dispatchEvent(aMouseAction("pointerdown", start));
    view.canvas.dispatchEvent(
      aMouseAction("pointermove", { x: start.x + 200, y: start.y }),
    );
    theNextFrameIsDrawn(view);
    const letGoOver = theScreenPointOver(view, centreOf(view.cell(far)));
    view.canvas.dispatchEvent(aMouseAction("pointerup", letGoOver));

    expect(view.camera.position.distanceTo(stood)).toBeGreaterThan(1);
    expect(theCellUnder(view, letGoOver)).toBe(view.cell(far));
    expect(view.marks()).toHaveLength(0);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("turning the view and letting go where the press began places no mark", async () => {
    const view = await aBoardOnScreen();
    const { createBoardControls } = await openControls();
    createBoardControls({ camera: view.camera, canvas: view.canvas });
    const at = aCell();
    const start = theScreenPointOver(view, centreOf(view.cell(at)));
    const stood = view.camera.position.clone();
    const backWhereItBegan = { x: start.x + 2, y: start.y + 2 };

    view.canvas.dispatchEvent(aMouseAction("pointerdown", start));
    view.canvas.dispatchEvent(
      aMouseAction("pointermove", { x: start.x + 25, y: start.y }),
    );
    theNextFrameIsDrawn(view);
    view.canvas.dispatchEvent(aMouseAction("pointerup", backWhereItBegan));

    expect(view.camera.position.distanceTo(stood)).toBeGreaterThan(1);
    expect(theCellUnder(view, backWhereItBegan)).toBe(view.cell(at));
    expect(view.marks()).toHaveLength(0);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read", async () => {
    const view = await aBoardOnScreen();
    clickOn(view, aCell({ row: 0, column: 0 }));
    const [first] = view.marks();
    clickOn(view, aCell({ row: 2, column: 2 }));

    const marks = view.marks();

    expect(marks).toHaveLength(2);
    expect(first).toBeDefined();
    const filled = marks.filter((mark) => fillsItsOwnMiddle(view, mark));
    expect(filled).toHaveLength(1);
    expect(filled[0]).toBe(first);
  });

  it("clicking a mark that already stands adds nothing, even where the mark hides another cell", async () => {
    const view = await aBoardOnScreen();
    const at = aCell({ row: 1, column: 1 });
    clickOn(view, at);
    const mark = theOnlyMarkOn(view);
    lookFrom({ camera: view.camera, azimuth: 0, elevation: inRadians(20) });
    theNextFrameIsDrawn(view);
    const point = aPointOverTheMarkThatOtherwisePicksAnotherCell({
      view,
      mark,
      seat: view.cell(at),
    });
    if (point === null) {
      throw new Error(
        "WHAT: no screen point over the standing mark hides another cell from this view. " +
          "WHY: the case needs a point where the mark covers a cell it does not stand on, " +
          "which is where a click can land in the wrong cell. " +
          "HOW: turn the view lower over the board, where a standing mark overhangs its neighbour.",
      );
    }

    clickAt(view, point);

    expect(theMarkIsUnder(view, point, mark)).toBe(true);
    expect(theCellUnder(view, point)).not.toBe(view.cell(at));
    expect(view.marks()).toHaveLength(1);
    expect(view.marks()[0]).toBe(mark);
    expect(view.statusLine.textContent).toBe("O to move");
  });

  it("pressing a button that is not the primary one over an empty cell places no mark", async () => {
    const view = await aBoardOnScreen();
    const at = aCell({ row: 0, column: 0 });
    const point = theScreenPointOver(view, centreOf(view.cell(at)));

    view.canvas.dispatchEvent(aRightButtonMouseAction("pointerdown", point));
    view.canvas.dispatchEvent(aRightButtonMouseAction("pointerup", point));

    expect(theCellUnder(view, point)).toBe(view.cell(at));
    expect(view.marks()).toHaveLength(0);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  const a_click_that_meets_a_standing_mark_changes_nothing_from_every_angle =
    async (): Promise<void> => {
      await fc.assert(
        fc.asyncProperty(
          fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
          fc.double({ min: 12, max: 30, noNaN: true }),
          fc.nat({ max: 2 }),
          fc.nat({ max: 2 }),
          async (azimuth, degrees, row, column) => {
            const view = await aBoardOnScreen();
            const at = aCell({ row, column });
            clickOn(view, at);
            const mark = theOnlyMarkOn(view);
            lookFrom({
              camera: view.camera,
              azimuth,
              elevation: inRadians(degrees),
            });
            theNextFrameIsDrawn(view);
            const point = aPointOverTheMarkThatOtherwisePicksAnotherCell({
              view,
              mark,
              seat: view.cell(at),
            });
            fc.pre(point !== null);

            clickAt(view, point);

            expect(view.marks()).toHaveLength(1);
            expect(view.marks()[0]).toBe(mark);
            expect(view.statusLine.textContent).toBe("O to move");
          },
        ),
        { numRuns: 10 },
      );
    };

  it(
    "a click that meets a mark already standing changes nothing, from every angle the view can be turned to",
    a_click_that_meets_a_standing_mark_changes_nothing_from_every_angle,
  );

  const a_mark_lands_in_the_cell_the_pointer_is_over_from_every_angle =
    async (): Promise<void> => {
      await fc.assert(
        fc.asyncProperty(
          fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
          fc.double({ min: 8, max: 88, noNaN: true }),
          fc.boolean(),
          fc.nat({ max: 2 }),
          fc.nat({ max: 2 }),
          async (azimuth, degrees, fromAbove, row, column) => {
            const view = await aBoardOnScreen();
            const elevation =
              ((fromAbove ? degrees : -degrees) * Math.PI) / 180;
            lookFrom({ camera: view.camera, azimuth, elevation });
            const at = aCell({ row, column });
            const point = theScreenPointOver(view, centreOf(view.cell(at)));
            fc.pre(isOnScreen(point));
            const [nearest] = rayThrough(view, point).intersectObjects(
              [...view.cells],
              false,
            );
            fc.pre(nearest !== undefined && nearest.object === view.cell(at));

            clickAt(view, point);

            const marks = view.marks();
            expect(marks).toHaveLength(1);
            expect(
              marks.filter((mark) => standsOn(mark, view.cell(at))),
            ).toHaveLength(marks.length);
          },
        ),
        { numRuns: 25 },
      );
    };

  it(
    "a mark lands in the cell the pointer is over, from every angle the view can be turned to",
    a_mark_lands_in_the_cell_the_pointer_is_over_from_every_angle,
  );
});
