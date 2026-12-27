import { createBoardCamera } from "./scene/board-camera";
import { createBoardControls } from "./scene/board-controls";
import { createBoardRenderer } from "./scene/board-renderer";
import { createBoardScene } from "./scene/board-scene";
import { startPlacingMarks } from "./scene/placing-marks";

const canvasOf = (page: Document): HTMLCanvasElement => {
  const canvas = page.querySelector("canvas");
  if (canvas === null) {
    throw new Error(
      "WHAT: the page holds no canvas, so the 3D board has nowhere to be drawn. " +
        "WHY: the entry module draws into the canvas index.html declares. " +
        "HOW: put a single <canvas> element in the body of index.html.",
    );
  }
  return canvas;
};

const statusLineOf = (page: Document): Element => {
  const line = page.querySelector("h1");
  if (line === null) {
    throw new Error(
      "WHAT: the page holds no heading, so whose turn it is cannot be shown. " +
        "WHY: the entry module writes the turn into the heading index.html declares. " +
        "HOW: put a single <h1> element in the body of index.html.",
    );
  }
  return line;
};

const newGameButtonOf = (page: Document): Element => {
  const button = page.querySelector("#new-game");
  if (button === null) {
    throw new Error(
      "WHAT: the page holds no New game button, so a new game cannot be started. " +
        "WHY: the entry module wires the button index.html declares. " +
        "HOW: put a <button type=\"button\" id=\"new-game\"> element in the body of index.html.",
    );
  }
  return button;
};

const canvas = canvasOf(document);
const statusLine = statusLineOf(document);
const newGameButton = newGameButtonOf(document);
const scene = createBoardScene();
const camera = createBoardCamera({
  aspect: window.innerWidth / window.innerHeight,
});
const renderer = createBoardRenderer({
  canvas,
  width: window.innerWidth,
  height: window.innerHeight,
});
const controls = createBoardControls({ camera, canvas });

const draw = (): void => {
  renderer.render(scene, camera);
};

const fitToWindow = (): void => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  draw();
};

startPlacingMarks({
  scene,
  camera,
  canvas,
  statusLine,
  newGameButton,
  onChange: draw,
});
controls.addEventListener("change", draw);
window.addEventListener("resize", fitToWindow);
fitToWindow();
