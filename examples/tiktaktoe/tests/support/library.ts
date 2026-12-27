import { PerspectiveCamera } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const the3dLibraryIsLoaded = (): void => {
  new PerspectiveCamera().updateProjectionMatrix();
};

export const theLibraryIsReadyToOrbit = (canvas: HTMLCanvasElement): void => {
  the3dLibraryIsLoaded();
  const warmUp = new OrbitControls(new PerspectiveCamera(), canvas);
  warmUp.dispose();
};
