import { PerspectiveCamera, Vector3 } from "three";
import { boardRadius } from "./board";

const FIELD_OF_VIEW = 45;
const NEAR_PLANE = 0.1;
const FAR_PLANE = 200;
const MARGIN = 1.15;
const ELEVATION_DEGREES = 35;
const AZIMUTH_DEGREES = 25;

export const BOARD_CENTRE = new Vector3(0, 0, 0);

const asRadians = (degrees: number): number => (degrees * Math.PI) / 180;

const ELEVATION = asRadians(ELEVATION_DEGREES);
const AZIMUTH = asRadians(AZIMUTH_DEGREES);

const openingDistance = (aspect: number): number => {
  const halfVertical = asRadians(FIELD_OF_VIEW) / 2;
  const halfHorizontal = Math.atan(Math.tan(halfVertical) * aspect);
  return (boardRadius() * MARGIN) / Math.sin(Math.min(halfVertical, halfHorizontal));
};

export const createBoardCamera = (options: {
  aspect: number;
}): PerspectiveCamera => {
  const { aspect } = options;
  const camera = new PerspectiveCamera(
    FIELD_OF_VIEW,
    aspect,
    NEAR_PLANE,
    FAR_PLANE,
  );
  const distance = openingDistance(aspect);
  camera.position.set(
    distance * Math.sin(AZIMUTH) * Math.cos(ELEVATION),
    distance * Math.sin(ELEVATION),
    distance * Math.cos(AZIMUTH) * Math.cos(ELEVATION),
  );
  camera.lookAt(BOARD_CENTRE);
  camera.updateMatrixWorld(true);
  return camera;
};
