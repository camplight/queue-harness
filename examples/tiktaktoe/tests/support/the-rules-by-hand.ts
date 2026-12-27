import type { Coordinates } from "./coordinates";

export type Mark = "X" | "O";

export type OutcomeByHand =
  | { readonly kind: "in progress" }
  | {
      readonly kind: "won";
      readonly player: Mark;
      readonly line: readonly Coordinates[];
    }
  | { readonly kind: "draw" };

export type PlayByHand = {
  readonly taken: readonly Coordinates[];
  readonly marks: ReadonlyMap<string, Mark>;
  readonly toMove: Mark;
  readonly outcome: OutcomeByHand;
};

export const named = (cell: Coordinates): string =>
  `${String(cell.row)},${String(cell.column)}`;

const at = (row: number, column: number): Coordinates => ({ row, column });

export const everyCoordinate = (): readonly Coordinates[] =>
  [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => at(row, column)));

export const THE_EIGHT_LINES: readonly (readonly Coordinates[])[] = [
  [at(0, 0), at(0, 1), at(0, 2)],
  [at(1, 0), at(1, 1), at(1, 2)],
  [at(2, 0), at(2, 1), at(2, 2)],
  [at(0, 0), at(1, 0), at(2, 0)],
  [at(0, 1), at(1, 1), at(2, 1)],
  [at(0, 2), at(1, 2), at(2, 2)],
  [at(0, 0), at(1, 1), at(2, 2)],
  [at(0, 2), at(1, 1), at(2, 0)],
];

const ALL_NINE = 9;

const isOnTheBoard = (cell: Coordinates): boolean =>
  [0, 1, 2].includes(cell.row) && [0, 1, 2].includes(cell.column);

const theOther = (mark: Mark): Mark => (mark === "X" ? "O" : "X");

const theLineCompletedBy = (
  marks: ReadonlyMap<string, Mark>,
  player: Mark,
): readonly Coordinates[] | null =>
  THE_EIGHT_LINES.find((line) =>
    line.every((cell) => marks.get(named(cell)) === player),
  ) ?? null;

const theOutcomeAfter = (
  marks: ReadonlyMap<string, Mark>,
  player: Mark,
): OutcomeByHand => {
  const line = theLineCompletedBy(marks, player);
  if (line !== null) {
    return { kind: "won", player, line };
  }
  return marks.size === ALL_NINE ? { kind: "draw" } : { kind: "in progress" };
};

const anUnplayedGame = (): PlayByHand => ({
  taken: [],
  marks: new Map<string, Mark>(),
  toMove: "X",
  outcome: { kind: "in progress" },
});

export const theRulesByHand = (asked: readonly Coordinates[]): PlayByHand =>
  asked.reduce<PlayByHand>((play, cell) => {
    if (play.outcome.kind !== "in progress") {
      return play;
    }
    if (!isOnTheBoard(cell) || play.marks.has(named(cell))) {
      return play;
    }
    const marks = new Map(play.marks).set(named(cell), play.toMove);
    return {
      taken: [...play.taken, cell],
      marks,
      toMove: theOther(play.toMove),
      outcome: theOutcomeAfter(marks, play.toMove),
    };
  }, anUnplayedGame());
