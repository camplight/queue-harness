import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import {
  Box3,
  Color,
  Frustum,
  Light,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { the3dLibraryIsLoaded } from "./support/library";

the3dLibraryIsLoaded();

const openBoard = async () => import("../src/scene/board");
const openScene = async () => import("../src/scene/board-scene");
const openCamera = async () => import("../src/scene/board-camera");

const BOARD_CENTRE = new Vector3(0, 0, 0);

const boxOf = (object: Object3D): Box3 => new Box3().setFromObject(object);

const centreOf = (object: Object3D): Vector3 =>
  boxOf(object).getCenter(new Vector3());

const cornersOf = (box: Box3): Vector3[] =>
  [box.min.x, box.max.x].flatMap((x) =>
    [box.min.y, box.max.y].flatMap((y) =>
      [box.min.z, box.max.z].map((z) => new Vector3(x, y, z)),
    ),
  );

const viewOf = (camera: {
  projectionMatrix: Matrix4;
  matrixWorldInverse: Matrix4;
  updateMatrixWorld: (force?: boolean) => void;
}): Frustum => {
  camera.updateMatrixWorld(true);
  return new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    ),
  );
};

const gapBetween = (first: Box3, second: Box3): number => {
  const alongX =
    Math.abs(first.getCenter(new Vector3()).x - second.getCenter(new Vector3()).x) -
    (first.max.x - first.min.x) / 2 -
    (second.max.x - second.min.x) / 2;
  const alongZ =
    Math.abs(first.getCenter(new Vector3()).z - second.getCenter(new Vector3()).z) -
    (first.max.z - first.min.z) / 2 -
    (second.max.z - second.min.z) / 2;
  return Math.max(alongX, alongZ);
};

describe("Board on screen", () => {
  it("the board is nine separated cells in a flat three by three grid", async () => {
    const { createBoard } = await openBoard();

    const board = createBoard();

    const cells = board.children;
    expect(cells).toHaveLength(9);
    const centres = cells.map(centreOf);
    expect(new Set(centres.map((centre) => centre.x.toFixed(3))).size).toBe(3);
    expect(new Set(centres.map((centre) => centre.z.toFixed(3))).size).toBe(3);
    expect(new Set(centres.map((centre) => centre.y.toFixed(3))).size).toBe(1);
    const whole = boxOf(board);
    expect(whole.max.y - whole.min.y).toBeLessThanOrEqual(0.5);
    expect(whole.max.x - whole.min.x).toBeGreaterThanOrEqual(2);
    expect(whole.max.z - whole.min.z).toBeGreaterThanOrEqual(2);
    const neighbours = cells.flatMap((cell, index) =>
      cells.slice(index + 1).map((other) => gapBetween(boxOf(cell), boxOf(other))),
    );
    expect(neighbours.filter((gap) => gap >= 0.1)).toHaveLength(neighbours.length);
  });

  it("the whole board is inside the view at the opening camera position", async () => {
    const { createBoard } = await openBoard();
    const { createBoardCamera } = await openCamera();

    const camera = createBoardCamera({ aspect: 16 / 9 });

    const corners = cornersOf(boxOf(createBoard()));
    const view = viewOf(camera);
    expect(corners).toHaveLength(8);
    expect(corners.filter((corner) => view.containsPoint(corner))).toHaveLength(
      corners.length,
    );
  });

  const board_stays_in_view_for_every_window_shape = async (): Promise<void> => {
    const { createBoard } = await openBoard();
    const { createBoardCamera } = await openCamera();
    const corners = cornersOf(boxOf(createBoard()));

    await fc.assert(
      fc.asyncProperty(
        fc.double({ min: 0.5, max: 3, noNaN: true }),
        async (aspect) => {
          const view = viewOf(createBoardCamera({ aspect }));

          expect(
            corners.filter((corner) => view.containsPoint(corner)),
          ).toHaveLength(corners.length);
        },
      ),
      { numRuns: 40 },
    );
  };

  it(
    "the whole board stays in view for every usual window shape",
    board_stays_in_view_for_every_window_shape,
  );

  it("the opening view looks down on the board from a tilted angle", async () => {
    const { createBoardCamera } = await openCamera();

    const camera = createBoardCamera({ aspect: 16 / 9 });

    const toBoard = BOARD_CENTRE.clone().sub(camera.position);
    const elevation =
      (Math.asin(-toBoard.y / toBoard.length()) * 180) / Math.PI;
    expect(elevation).toBeGreaterThan(20);
    expect(elevation).toBeLessThan(70);
    expect(Math.hypot(camera.position.x, camera.position.z)).toBeGreaterThan(1);
  });

  it("the board is lit from above over a plain background", async () => {
    const { createBoardScene } = await openScene();

    const scene = createBoardScene();

    const lights = scene.children.filter(
      (object): object is Light => object instanceof Light,
    );
    expect(lights.filter((light) => light.intensity > 0)).toHaveLength(
      lights.length,
    );
    expect(lights.length).toBeGreaterThanOrEqual(1);
    expect(scene.background).toBeInstanceOf(Color);
    const cells: Mesh[] = [];
    scene.traverse((object) => {
      if (object instanceof Mesh) {
        cells.push(object);
      }
    });
    expect(cells).toHaveLength(9);
    expect(
      cells.filter((cell) => cell.material instanceof MeshStandardMaterial),
    ).toHaveLength(cells.length);
  });
});
