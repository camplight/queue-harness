# nwstep decisions

kit: 3136d8ff64b46f92076ab9374de051a2a8db966dcdc5b460d9bec9bfa2edd282 commit: none

## oracle (revision 2)

- **decisions**:
  - DEC1: resetGame delegates to createGame so the opening state keeps one owner; a second definition would let the two drift apart.
  - DEC2: the New game press is wired inside startPlacingMarks, the existing owner of the game and the board, so the board cannot show a game the rules module does not hold.
  - DEC3: restoring a winning line needs the opening height and material of each cell, owned by board.ts, rather than a second copy of the opening appearance in the placing module.
  - DEC4: a page reload is not observable in jsdom; P8 is covered by the control being type button outside any form, and a real browser reload check stays a human step (S23, S25) recorded as unverified.
  - DEC5: all tracked tests stay unchanged; the existing tests stay green as regression constraints for S15 and are not edited.
  - DEC6: five test files were already present uncommitted in this worktree before this run; they were reviewed against the mandates and adopted as the oracle. A test for an empty-board press was considered and dropped because it already passes on the pre-feature tree, so it is not a new promise. Revision 2 adds a frame refresh after the drag in the drag-then-click test, because the camera matrix is otherwise stale; the existing drag tests do the same.
  - DEC7: Jev not called for this step; TYPESAFE_API_KEY is unset so the service is unavailable and every choice stayed local with its reason.
