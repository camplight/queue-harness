import { WebGLRenderer } from "three";

const noWebglRefusal = (): Error =>
  new Error(
    "WHAT: the 3D board cannot be drawn in this browser. " +
      "WHY: the canvas gave back no WebGL context, which the board needs to be drawn. " +
      "HOW: turn hardware acceleration on in the browser settings, " +
      "or open the page in a browser that supports WebGL.",
  );

export const createBoardRenderer = (options: {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}): WebGLRenderer => {
  const { canvas, width, height } = options;
  const context = canvas.getContext("webgl2");
  if (context === null) {
    throw noWebglRefusal();
  }
  const renderer = new WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  return renderer;
};
