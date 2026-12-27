import { Raycaster, Vector2 } from "three";
import type { PerspectiveCamera, Scene } from "three";
import type { CellPosition } from "../game/cell-position";
import type { Game } from "../game/game";
import { createGame, placeMark, resetGame } from "../game/game";
import {
  boardIn,
  cellPositionOf,
  clearTheBoard,
  raiseTheWinningLine,
  standOn,
  whatAClickCanLandOn,
} from "./board";
import { createMark } from "./board-mark";
import { statusSentence } from "./status-line";

const CLICK_SLACK_IN_PIXELS = 4;
const PRIMARY_BUTTON = 0;

type ScreenPoint = {
  readonly x: number;
  readonly y: number;
};

type Gesture = {
  readonly pressedAt: ScreenPoint;
  readonly turnedTheView: boolean;
};

const isThePrimaryButton = (event: PointerEvent): boolean =>
  event.button === PRIMARY_BUTTON;

const hasLeftThePressPoint = (
  point: ScreenPoint,
  gesture: Gesture,
): boolean =>
  Math.hypot(point.x - gesture.pressedAt.x, point.y - gesture.pressedAt.y) >
  CLICK_SLACK_IN_PIXELS;

export const startPlacingMarks = (options: {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  readonly statusLine: Element;
  readonly newGameButton: Element;
  readonly onChange: () => void;
}): void => {
  const { scene, camera, canvas, statusLine, newGameButton, onChange } = options;
  const board = boardIn(scene);
  const caster = new Raycaster();
  let game: Game = createGame();
  let gesture: Gesture | null = null;

  const showHowTheGameStands = (): void => {
    statusLine.textContent = statusSentence({ game });
  };

  const cellUnder = (point: ScreenPoint): CellPosition | null => {
    const bounds = canvas.getBoundingClientRect();
    caster.setFromCamera(
      new Vector2(
        ((point.x - bounds.left) / bounds.width) * 2 - 1,
        -((point.y - bounds.top) / bounds.height) * 2 + 1,
      ),
      camera,
    );
    const [nearest] = caster.intersectObjects(
      [...whatAClickCanLandOn(board)],
      true,
    );
    return nearest === undefined ? null : cellPositionOf(nearest.object);
  };

  const play = (at: CellPosition): void => {
    const move = placeMark({ game, at });
    if (move.outcome !== "placed") {
      return;
    }
    game = move.game;
    standOn({ board, at, mark: createMark({ player: move.mark }) });
    const outcome = game.outcome;
    if (outcome.kind === "won") {
      raiseTheWinningLine({ board, line: outcome.line });
    }
    showHowTheGameStands();
    onChange();
  };

  newGameButton.addEventListener("click", () => {
    game = resetGame({ game });
    clearTheBoard({ board });
    showHowTheGameStands();
    onChange();
  });

  canvas.addEventListener("pointerdown", (event) => {
    gesture = isThePrimaryButton(event)
      ? {
          pressedAt: { x: event.clientX, y: event.clientY },
          turnedTheView: false,
        }
      : null;
  });

  canvas.addEventListener("pointermove", (event) => {
    const soFar = gesture;
    if (soFar === null || soFar.turnedTheView) {
      return;
    }
    if (hasLeftThePressPoint({ x: event.clientX, y: event.clientY }, soFar)) {
      gesture = { ...soFar, turnedTheView: true };
    }
  });

  canvas.addEventListener("pointerup", (event) => {
    const ended = gesture;
    gesture = null;
    if (ended === null || ended.turnedTheView || !isThePrimaryButton(event)) {
      return;
    }
    const released = { x: event.clientX, y: event.clientY };
    if (hasLeftThePressPoint(released, ended)) {
      return;
    }
    const at = cellUnder(released);
    if (at !== null) {
      play(at);
    }
  });

  showHowTheGameStands();
};
