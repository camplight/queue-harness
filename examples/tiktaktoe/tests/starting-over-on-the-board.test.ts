import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { Box3, Mesh, MeshStandardMaterial, Object3D } from "three";
import { aCanvasOnScreen, aMouseAction, aPressOn } from "./support/browser";
import { theLibraryIsReadyToOrbit } from "./support/library";
import type { View } from "./support/board-on-screen";
import {
  aBoardOnScreen,
  clickOn,
  inRadians,
  lookFrom,
  standsOn,
  theNextFrameIsDrawn,
} from "./support/board-on-screen";
import type { Coordinates } from "./support/coordinates";
import {
  THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE,
  THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X,
} from "./support/the-games-of-the-request";

theLibraryIsReadyToOrbit(aCanvasOnScreen({ width: 1, height: 1 }));

const openControls = async () => import("../src/scene/board-controls");

const aCell = (row: number, column: number): Coordinates => ({ row, column });

const aCoordinate = (): fc.Arbitrary<Coordinates> =>
  fc.record({ row: fc.nat({ max: 2 }), column: fc.nat({ max: 2 }) });

const playedOut = (view: View, moves: readonly Coordinates[]): void => {
  moves.forEach((at) => {
    clickOn(view, at);
    theNextFrameIsDrawn(view);
  });
};

const pressNewGame = (view: View): void => {
  aPressOn(view.newGameButton);
  theNextFrameIsDrawn(view);
};

const topOf = (object: Object3D): number =>
  new Box3().setFromObject(object).max.y;

const colourOf = (object: Object3D): number | null =>
  object instanceof Mesh && object.material instanceof MeshStandardMaterial
    ? object.material.color.getHex()
    : null;

const appearanceOf = (
  view: View,
): readonly { readonly top: number; readonly colour: number | null }[] =>
  view.cells.map((cell) => ({ top: topOf(cell), colour: colourOf(cell) }));

describe("Starting over on the board", () => {
  it("pressing New game in the middle of a game clears every mark and asks X to move", async () => {
    const view = await aBoardOnScreen();
    playedOut(view, [aCell(0, 0), aCell(1, 1)]);
    expect(view.marks()).toHaveLength(2);

    pressNewGame(view);

    expect(view.marks()).toHaveLength(0);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("pressing New game after a win removes the marks, the raised winning line and its highlight, and asks X to move", async () => {
    const view = await aBoardOnScreen();
    const opening = appearanceOf(view);
    playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
    expect(view.statusLine.textContent).toBe("X wins");
    expect(appearanceOf(view)).not.toEqual(opening);

    pressNewGame(view);

    expect(view.marks()).toHaveLength(0);
    expect(appearanceOf(view)).toEqual(opening);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("pressing New game after a draw clears the board and asks X to move", async () => {
    const view = await aBoardOnScreen();
    playedOut(view, THE_MOVES_THAT_FILL_THE_BOARD_WITH_NO_LINE);
    expect(view.statusLine.textContent).toBe("Draw");

    pressNewGame(view);

    expect(view.marks()).toHaveLength(0);
    expect(view.statusLine.textContent).toBe("X to move");
  });

  it("after New game a click on an empty cell places an X and asks O to move", async () => {
    const view = await aBoardOnScreen();
    playedOut(view, [aCell(0, 0), aCell(1, 1), aCell(0, 1)]);
    pressNewGame(view);

    clickOn(view, aCell(0, 0));

    expect(view.marks()).toHaveLength(1);
    const [mark] = view.marks();
    expect(mark !== undefined && standsOn(mark, view.cell(aCell(0, 0)))).toBe(
      true,
    );
    expect(view.statusLine.textContent).toBe("O to move");
  });

  it("after New game following a win a click places a mark and asks O to move", async () => {
    const view = await aBoardOnScreen();
    playedOut(view, THE_MOVES_THAT_WIN_THE_TOP_ROW_FOR_X);
    pressNewGame(view);

    clickOn(view, aCell(2, 2));

    expect(view.marks()).toHaveLength(1);
    expect(view.statusLine.textContent).toBe("O to move");
  });

  it("pressing New game twice in a row leaves an opening board that accepts a mark", async () => {
    const view = await aBoardOnScreen();
    playedOut(view, [aCell(0, 0)]);

    pressNewGame(view);
    pressNewGame(view);

    expect(view.marks()).toHaveLength(0);
    clickOn(view, aCell(0, 0));
    expect(view.marks()).toHaveLength(1);
    expect(view.statusLine.textContent).toBe("O to move");
  });

  it("New game keeps the viewing angle the person orbited to and clears the board", async () => {
    const view = await aBoardOnScreen();
    lookFrom({
      camera: view.camera,
      azimuth: inRadians(140),
      elevation: inRadians(65),
    });
    theNextFrameIsDrawn(view);
    playedOut(view, [aCell(0, 0), aCell(2, 2)]);
    expect(view.marks()).toHaveLength(2);
    const orbitedTo = view.camera.position.clone();

    pressNewGame(view);

    expect(view.marks()).toHaveLength(0);
    expect(view.camera.position.equals(orbitedTo)).toBe(true);
  });

  it("pressing New game clears marks without replacing the scene, the board or its cells", async () => {
    const view = await aBoardOnScreen();
    const openingCells = view.cells;
    playedOut(view, [aCell(1, 1)]);

    pressNewGame(view);

    expect(view.marks()).toHaveLength(0);
    expect(view.scene.getObjectByName("board")).toBe(view.board);
    expect(
      openingCells.filter((cell) => view.board.children.includes(cell)),
    ).toHaveLength(9);
    expect(view.newGameButton.type).toBe("button");
  });

  it("after New game a drag turns the view and a click still places a mark", async () => {
    const view = await aBoardOnScreen();
    const { createBoardControls } = await openControls();
    createBoardControls({ camera: view.camera, canvas: view.canvas });
    playedOut(view, [aCell(0, 0)]);
    pressNewGame(view);
    expect(view.marks()).toHaveLength(0);
    const before = view.camera.position.clone();

    view.canvas.dispatchEvent(aMouseAction("pointerdown", { x: 400, y: 300 }));
    view.canvas.dispatchEvent(aMouseAction("pointermove", { x: 600, y: 300 }));
    expect(view.camera.position.distanceTo(before)).toBeGreaterThan(1);
    theNextFrameIsDrawn(view);
    view.canvas.dispatchEvent(aMouseAction("pointerup", { x: 600, y: 300 }));
    expect(view.marks()).toHaveLength(0);

    clickOn(view, aCell(1, 1));

    expect(view.marks()).toHaveLength(1);
  });

  const new_game_clears_the_board_and_keeps_the_view_for_any_clicks_and_any_orbit = async (): Promise<void> => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(aCoordinate(), { maxLength: 12 }),
        fc.integer({ min: -170, max: 170 }),
        fc.integer({ min: 5, max: 80 }),
        async (clicks, azimuthDegrees, elevationDegrees) => {
          const view = await aBoardOnScreen();
          const opening = appearanceOf(view);
          playedOut(view, clicks);
          lookFrom({
            camera: view.camera,
            azimuth: inRadians(azimuthDegrees),
            elevation: inRadians(elevationDegrees),
          });
          theNextFrameIsDrawn(view);
          const orbitedTo = view.camera.position.clone();

          pressNewGame(view);

          expect(view.marks()).toHaveLength(0);
          expect(appearanceOf(view)).toEqual(opening);
          expect(view.statusLine.textContent).toBe("X to move");
          expect(view.camera.position.equals(orbitedTo)).toBe(true);
        },
      ),
      { numRuns: 25 },
    );
  };

  it(
    "New game clears the board and keeps the view for any clicks and any orbit",
    new_game_clears_the_board_and_keeps_the_view_for_any_clicks_and_any_orbit,
  );
});
