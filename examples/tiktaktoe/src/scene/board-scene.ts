import { AmbientLight, Color, DirectionalLight, Scene } from "three";
import { createBoard } from "./board";

const BACKGROUND_COLOUR = 0x12161c;

export const createBoardScene = (): Scene => {
  const scene = new Scene();
  scene.background = new Color(BACKGROUND_COLOUR);
  const sunlight = new DirectionalLight(0xffffff, 2.2);
  sunlight.position.set(3, 8, 5);
  scene.add(new AmbientLight(0xffffff, 0.9));
  scene.add(sunlight);
  scene.add(createBoard());
  return scene;
};
