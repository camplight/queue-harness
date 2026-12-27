import { Box3, Object3D, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3 } from "three";
import {
  aCanvasOnScreen,
  aMouseAction,
  aNewGameButtonOnScreen,
  aStatusLineOnScreen,
} from "./browser";
import type { Coordinates } from "./coordinates";

export const SCREEN = { width: 800, height: 600 };

const BOARD_CENTRE = new Vector3(0, 0, 0);

export type ScreenPoint = {
  readonly x: number;
  readonly y: number;
};

export type Point = ScreenPoint & {
  readonly depth: number;
};

export type View = {
  readonly canvas: HTMLCanvasElement;
  readonly statusLine: Element;
  readonly newGameButton: HTMLButtonElement;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  readonly board: Object3D;
  readonly cells: readonly Object3D[];
  readonly marks: () => readonly Object3D[];
  readonly cell: (at: Coordinates) => Object3D;
};

export const centreOf = (object: Object3D): Vector3 =>
  new Box3().setFromObject(object).getCenter(new Vector3());

export const theNextFrameIsDrawn = (view: View): void => {
  view.scene.updateMatrixWorld(true);
  view.camera.updateMatrixWorld(true);
};

export const aBoardOnScreen = async (): Promise<View> => {
  const [{ createBoardScene }, { createBoardCamera }, board, { startPlacingMarks }] =
    await Promise.all([
      import("../../src/scene/board-scene"),
      import("../../src/scene/board-camera"),
      import("../../src/scene/board"),
      import("../../src/scene/placing-marks"),
    ]);
  const { boardIn, cellsOf, cellPositionOf } = board;
  const canvas = aCanvasOnScreen(SCREEN);
  const statusLine = aStatusLineOnScreen();
  const newGameButton = aNewGameButtonOnScreen();
  const scene = createBoardScene();
  const camera = createBoardCamera({ aspect: SCREEN.width / SCREEN.height });

  startPlacingMarks({
    scene,
    camera,
    canvas,
    statusLine,
    newGameButton,
    onChange: () => undefined,
  });

  const theBoard = boardIn(scene);
  const cells = cellsOf(theBoard);
  const view: View = {
    canvas,
    statusLine,
    newGameButton,
    scene,
    camera,
    board: theBoard,
    cells,
    marks: () => theBoard.children.filter((child) => !cells.includes(child)),
    cell: (at: Coordinates): Object3D => {
      const cell = cells.find((candidate) => {
        const position = cellPositionOf(candidate);
        return position?.row === at.row && position?.column === at.column;
      });
      if (cell === undefined) {
        throw new Error(
          `WHAT: the board shows no cell at row ${String(at.row)} column ${String(at.column)}. ` +
            "WHY: the case points at a cell the board does not draw. " +
            "HOW: point at a row and a column between 0 and 2.",
        );
      }
      return cell;
    },
  };
  theNextFrameIsDrawn(view);
  return view;
};

export const inRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const lookFrom = (options: {
  camera: PerspectiveCamera;
  azimuth: number;
  elevation: number;
}): void => {
  const { camera, azimuth, elevation } = options;
  const distance = camera.position.distanceTo(BOARD_CENTRE);
  camera.position.set(
    distance * Math.cos(elevation) * Math.sin(azimuth),
    distance * Math.sin(elevation),
    distance * Math.cos(elevation) * Math.cos(azimuth),
  );
  camera.lookAt(BOARD_CENTRE);
  camera.updateMatrixWorld(true);
};

export const theScreenPointOver = (view: View, place: Vector3): Point => {
  const projected = place.clone().project(view.camera);
  return {
    x: ((projected.x + 1) / 2) * SCREEN.width,
    y: ((1 - projected.y) / 2) * SCREEN.height,
    depth: projected.z,
  };
};

export const isOnScreen = (point: Point): boolean =>
  point.depth < 1 &&
  point.x > 0 &&
  point.x < SCREEN.width &&
  point.y > 0 &&
  point.y < SCREEN.height;

export const rayThrough = (view: View, point: ScreenPoint): Raycaster => {
  const caster = new Raycaster();
  caster.setFromCamera(
    new Vector2(
      (point.x / SCREEN.width) * 2 - 1,
      -(point.y / SCREEN.height) * 2 + 1,
    ),
    view.camera,
  );
  return caster;
};

export const theCellUnder = (view: View, point: ScreenPoint): Object3D | null => {
  const [nearest] = rayThrough(view, point).intersectObjects([...view.cells], false);
  return nearest === undefined ? null : nearest.object;
};

export const theMarkIsUnder = (
  view: View,
  point: ScreenPoint,
  mark: Object3D,
): boolean => rayThrough(view, point).intersectObject(mark, true).length > 0;

export const clickAt = (view: View, point: ScreenPoint): void => {
  view.canvas.dispatchEvent(aMouseAction("pointerdown", point));
  view.canvas.dispatchEvent(aMouseAction("pointerup", point));
};

export const clickOn = (view: View, at: Coordinates): void => {
  clickAt(view, theScreenPointOver(view, centreOf(view.cell(at))));
};

export const standsOn = (mark: Object3D, cell: Object3D): boolean => {
  const seat = new Box3().setFromObject(cell);
  const box = new Box3().setFromObject(mark);
  const centre = box.getCenter(new Vector3());
  const seatCentre = seat.getCenter(new Vector3());
  return (
    Math.abs(centre.x - seatCentre.x) < 0.25 &&
    Math.abs(centre.z - seatCentre.z) < 0.25 &&
    box.min.y >= seat.max.y - 0.001 &&
    box.max.y > box.min.y + 0.05
  );
};
