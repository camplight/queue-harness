import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageOf } from "./support/browser";

const openingPage = (): Document =>
  pageOf(readFileSync(new URL("../index.html", import.meta.url), "utf8"));

const visibleTextOf = (page: Document): string[] =>
  [...page.body.querySelectorAll("*")]
    .filter((element) => element.children.length === 0)
    .map((element) => (element.textContent ?? "").trim())
    .filter((text) => text.length > 0);

describe("Opening page", () => {
  it("the page shows the status line X to move", () => {
    const page = openingPage();

    const shown = visibleTextOf(page);

    expect(shown.filter((text) => text === "X to move")).toHaveLength(1);
  });

  it("the status line the page opens with is the one a new game asks for", async () => {
    const { createGame } = await import("../src/game/game");
    const { statusSentence } = await import("../src/scene/status-line");
    const page = openingPage();

    const shown = visibleTextOf(page);

    expect(
      shown.filter((text) => text === statusSentence({ game: createGame() })),
    ).toHaveLength(1);
  });

  it("the page gives the board a canvas of its own", () => {
    const page = openingPage();

    const canvases = page.body.querySelectorAll("canvas");

    expect(canvases).toHaveLength(1);
  });
});
