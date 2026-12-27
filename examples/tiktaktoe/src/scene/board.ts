import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Object3D } from "three";
import type { CellPosition } from "../game/cell-position";
import { everyCellPosition, gridSize } from "../game/cell-position";
import type { WinningLine } from "../game/winning-lines";

const CELL_WIDTH = 1;
const CELL_HEIGHT = 0.12;
const CELL_SPACING = 1.3;
const CELL_COLOUR = 0xf4f4f0;
const WINNING_COLOUR = 0xf2c53d;
const WINNING_HEIGHT = 0.45;
const BOARD_NAME = "board";

const RESTING_HEIGHT = 0;

const cellPositions = new WeakMap<Object3D, CellPosition>();
const theCells = new WeakSet<Object3D>();
const restingMaterials = new WeakMap<Object3D, MeshStandardMaterial>();

const offsetOf = (index: number): number =>
  (index - (gridSize() - 1) / 2) * CELL_SPACING;

const createCellMaterial = (): MeshStandardMaterial =>
  new MeshStandardMaterial({
    color: CELL_COLOUR,
    roughness: 0.55,
    metalness: 0.05,
  });

const createCell = (options: {
  at: CellPosition;
  material: MeshStandardMaterial;
}): Mesh => {
  const { at, material } = options;
  const cell = new Mesh(
    new BoxGeometry(CELL_WIDTH, CELL_HEIGHT, CELL_WIDTH),
    material,
  );
  cell.name = `cell ${String(at.row)} ${String(at.column)}`;
  cell.position.set(offsetOf(at.column), RESTING_HEIGHT, offsetOf(at.row));
  cellPositions.set(cell, at);
  theCells.add(cell);
  restingMaterials.set(cell, material);
  return cell;
};

export const createBoard = (): Group => {
  const group = new Group();
  group.name = BOARD_NAME;
  const material = createCellMaterial();
  everyCellPosition().forEach((at) => {
    group.add(createCell({ at, material }));
  });
  return group;
};

export const cellPositionOf = (object: Object3D | null): CellPosition | null =>
  object === null
    ? null
    : (cellPositions.get(object) ?? cellPositionOf(object.parent));

export const cellsOf = (board: Group): readonly Object3D[] =>
  board.children.filter((child) => theCells.has(child));

export const whatAClickCanLandOn = (board: Group): readonly Object3D[] =>
  board.children.filter((child) => cellPositions.has(child));

export const boardIn = (scene: Object3D): Group => {
  const board = scene.getObjectByName(BOARD_NAME);
  if (!(board instanceof Group)) {
    throw new Error(
      "WHAT: the scene holds no board, so a click has no cell to land in. " +
        "WHY: marks are placed on the board group the scene is built with. " +
        "HOW: build the scene with createBoardScene, which adds that board.",
    );
  }
  return board;
};

export const standOn = (options: {
  board: Group;
  at: CellPosition;
  mark: Object3D;
}): void => {
  const { board, at, mark } = options;
  mark.position.set(offsetOf(at.column), CELL_HEIGHT / 2, offsetOf(at.row));
  cellPositions.set(mark, at);
  board.add(mark);
};

const sitsAt = (object: Object3D, at: CellPosition): boolean => {
  const position = cellPositionOf(object);
  return (
    position !== null &&
    position.row === at.row &&
    position.column === at.column
  );
};

const createWinningMaterial = (): MeshStandardMaterial =>
  new MeshStandardMaterial({
    color: WINNING_COLOUR,
    roughness: 0.35,
    metalness: 0.1,
  });

export const raiseTheWinningLine = (options: {
  board: Group;
  line: WinningLine;
}): void => {
  const { board, line } = options;
  const material = createWinningMaterial();
  line.forEach((at) => {
    board.children
      .filter((standing) => sitsAt(standing, at))
      .forEach((standing) => {
        standing.position.y += WINNING_HEIGHT;
        if (standing instanceof Mesh && theCells.has(standing)) {
          standing.material = material;
        }
      });
  });
};

export const clearTheBoard = (options: { board: Group }): void => {
  const { board } = options;
  board.children
    .filter((child) => !theCells.has(child))
    .forEach((mark) => {
      board.remove(mark);
    });
  cellsOf(board).forEach((cell) => {
    cell.position.y = RESTING_HEIGHT;
    const resting = restingMaterials.get(cell);
    if (cell instanceof Mesh && resting !== undefined) {
      cell.material = resting;
    }
  });
};

export const boardRadius = (): number => {
  const halfWidth = Math.abs(offsetOf(0)) + CELL_WIDTH / 2;
  return Math.hypot(halfWidth, CELL_HEIGHT / 2, halfWidth);
};
