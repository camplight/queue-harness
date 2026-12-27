import type { PerspectiveCamera } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { BOARD_CENTRE } from "./board-camera";

const CLOSEST_VIEW = 4;
const FURTHEST_VIEW = 60;

export const createBoardControls = (options: {
  camera: PerspectiveCamera;
  canvas: HTMLCanvasElement;
}): OrbitControls => {
  const { camera, canvas } = options;
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(BOARD_CENTRE);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.minDistance = CLOSEST_VIEW;
  controls.maxDistance = FURTHEST_VIEW;
  controls.update();
  return controls;
};
