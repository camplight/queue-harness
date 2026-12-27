import { describe, expect, it } from "vitest";
import { aCanvasWithoutWebgl } from "./support/browser";
import { the3dLibraryIsLoaded } from "./support/library";

the3dLibraryIsLoaded();

const openRenderer = async () => import("../src/scene/board-renderer");

describe("A browser that cannot draw in 3D", () => {
  const browser_without_webgl_is_told_what_to_do = async (): Promise<void> => {
    const { createBoardRenderer } = await openRenderer();
    const canvas = aCanvasWithoutWebgl();

    const refused = (): unknown =>
      createBoardRenderer({ canvas, width: 800, height: 600 });

    expect(refused).toThrowError(/WebGL/);
    expect(refused).toThrowError(/board/);
    expect(refused).toThrowError(/hardware acceleration/);
  };

  it(
    "a browser without WebGL gets a message naming what to do next",
    browser_without_webgl_is_told_what_to_do,
  );
});
