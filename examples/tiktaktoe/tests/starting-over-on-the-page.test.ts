import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageOf } from "./support/browser";

const NEW_GAME_LABEL = "New game";

const openingPage = (): Document =>
  pageOf(readFileSync(new URL("../index.html", import.meta.url), "utf8"));

const newGameButtonsOn = (page: Document): HTMLButtonElement[] =>
  [...page.querySelectorAll("button")].filter(
    (button) => (button.textContent ?? "").trim() === NEW_GAME_LABEL,
  );

describe("Starting over on the page", () => {
  it("the page offers one New game button that is shown and submits no form", () => {
    const page = openingPage();

    const buttons = newGameButtonsOn(page);

    expect(buttons).toHaveLength(1);
    const [button] = buttons;
    expect(button?.hidden).toBe(false);
    expect(button?.type).toBe("button");
  });

  it("the New game button sits outside the 3D canvas so its presses are not canvas gestures", () => {
    const page = openingPage();
    const canvas = page.querySelector("canvas");

    const buttons = newGameButtonsOn(page);

    expect(buttons).toHaveLength(1);
    expect(canvas).not.toBeNull();
    expect(buttons.every((button) => canvas?.contains(button) !== true)).toBe(
      true,
    );
  });
});
