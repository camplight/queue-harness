import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { aCanvasOnScreen, aMouseAction, aWheelRoll } from "./support/browser";
import { theLibraryIsReadyToOrbit } from "./support/library";

theLibraryIsReadyToOrbit(aCanvasOnScreen({ width: 1, height: 1 }));

const openControls = async () => import("../src/scene/board-controls");
const openCamera = async () => import("../src/scene/board-camera");

const BOARD_CENTRE = new Vector3(0, 0, 0);

describe("Looking at the board", () => {
  it("dragging the mouse across the canvas turns the view around the board", async () => {
    const [{ createBoardControls }, { createBoardCamera }] = await Promise.all([
      openControls(),
      openCamera(),
    ]);
    const canvas = aCanvasOnScreen({ width: 800, height: 600 });
    const camera = createBoardCamera({ aspect: 800 / 600 });
    createBoardControls({ camera, canvas });
    const before = camera.position.clone();

    canvas.dispatchEvent(aMouseAction("pointerdown", { x: 400, y: 300 }));
    canvas.dispatchEvent(aMouseAction("pointermove", { x: 600, y: 300 }));

    expect(camera.position.distanceTo(before)).toBeGreaterThan(1);
    expect(camera.position.distanceTo(BOARD_CENTRE)).toBeCloseTo(
      before.distanceTo(BOARD_CENTRE),
      6,
    );
  });

  it("scrolling the wheel zooms the view in and out", async () => {
    const [{ createBoardControls }, { createBoardCamera }] = await Promise.all([
      openControls(),
      openCamera(),
    ]);
    const canvas = aCanvasOnScreen({ width: 800, height: 600 });
    const camera = createBoardCamera({ aspect: 800 / 600 });
    createBoardControls({ camera, canvas });
    const opening = camera.position.distanceTo(BOARD_CENTRE);

    canvas.dispatchEvent(aWheelRoll(-240));
    const closer = camera.position.distanceTo(BOARD_CENTRE);
    canvas.dispatchEvent(aWheelRoll(240));
    canvas.dispatchEvent(aWheelRoll(240));
    const further = camera.position.distanceTo(BOARD_CENTRE);

    expect(closer).toBeLessThan(opening);
    expect(further).toBeGreaterThan(closer);
  });
});
