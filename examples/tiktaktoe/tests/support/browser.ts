import { JSDOM } from "jsdom";

const EMPTY_PAGE = "<!doctype html><html><body></body></html>";

const theBrowser = new JSDOM(EMPTY_PAGE).window;

export const pageOf = (html: string): Document =>
  new theBrowser.DOMParser().parseFromString(html, "text/html");

export const aCanvasWithoutWebgl = (): HTMLCanvasElement =>
  theBrowser.document.createElement("canvas");

export const aCanvasOnScreen = (options: {
  width: number;
  height: number;
}): HTMLCanvasElement => {
  const { width, height } = options;
  const canvas = theBrowser.document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", { value: width });
  Object.defineProperty(canvas, "clientHeight", { value: height });
  Object.assign(canvas, {
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  });
  theBrowser.document.body.appendChild(canvas);
  return canvas;
};

const actionNamed = (name: string): Event =>
  new theBrowser.Event(name, { bubbles: true, cancelable: true });

const PRIMARY_BUTTON = 0;
const RIGHT_BUTTON = 2;

const aMouseActionOf = (options: {
  button: number;
  name: "pointerdown" | "pointermove" | "pointerup";
  at: { x: number; y: number };
}): Event => {
  const { button, name, at } = options;
  const action = actionNamed(name);
  Object.assign(action, {
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: true,
    button,
    buttons: button === PRIMARY_BUTTON ? 1 : 2,
    clientX: at.x,
    clientY: at.y,
  });
  return action;
};

export const aMouseAction = (
  name: "pointerdown" | "pointermove" | "pointerup",
  at: { x: number; y: number },
): Event => aMouseActionOf({ button: PRIMARY_BUTTON, name, at });

export const aRightButtonMouseAction = (
  name: "pointerdown" | "pointermove" | "pointerup",
  at: { x: number; y: number },
): Event => aMouseActionOf({ button: RIGHT_BUTTON, name, at });

export const aWheelRoll = (amount: number): Event => {
  const roll = actionNamed("wheel");
  Object.assign(roll, {
    deltaY: amount,
    deltaMode: 0,
    clientX: 400,
    clientY: 300,
  });
  return roll;
};

export const aStatusLineOnScreen = (): Element => {
  const line = theBrowser.document.createElement("h1");
  theBrowser.document.body.appendChild(line);
  return line;
};

export const aNewGameButtonOnScreen = (): HTMLButtonElement => {
  const button = theBrowser.document.createElement("button");
  button.type = "button";
  button.textContent = "New game";
  theBrowser.document.body.appendChild(button);
  return button;
};

export const aPressOn = (control: Element): void => {
  control.dispatchEvent(actionNamed("click"));
};
