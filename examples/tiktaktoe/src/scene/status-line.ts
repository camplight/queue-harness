import type { Game } from "../game/game";

export const statusSentence = (options: { readonly game: Game }): string => {
  const { game } = options;
  const outcome = game.outcome;
  if (outcome.kind === "won") {
    return `${outcome.player} wins`;
  }
  if (outcome.kind === "draw") {
    return "Draw";
  }
  return `${game.currentPlayer} to move`;
};
