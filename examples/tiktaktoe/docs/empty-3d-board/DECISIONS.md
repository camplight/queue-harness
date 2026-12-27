# nwstep decisions

kit: 3136d8ff64b46f92076ab9374de051a2a8db966dcdc5b460d9bec9bfa2edd282 commit: none

## oracle (revision 2)

- **decisions**:
  - DEC1: the status line 'X to move' is literal text in index.html, because S10 asks for static text at this stage; the rules module stays free of the DOM.
  - DEC2: versions are the stable ones the registry names today: three 0.188.0, vite 8.4.6, vitest 5.1.2, typescript 7.1.2, jsdom 31.3.0, fast-check 5.0.1.
  - DEC3: the RED run uses the installed packages of the candidate tree through a symlink, because the pre-feature tree has no manifest; copying the manifest there would carry the change's own production files into it.
  - DEC4: '.gitignore' gains 'reports/' for the JUnit report the runs write, so git status stays clean; it is neither the lockfile nor a source file, which S19 forbids.
  - DEC5: the code is written in functional TypeScript, immutable data with pure functions, because the repository has no sibling code and its own guidelines name that style.
  - DEC6: no formal model (Quint or TLA+) is written: the work has one pure value, one camera and no protocol, concurrency or crash behaviour for a model to pay for.
  - DEC7: the orbit and zoom promises are observed through jsdom on the controls module; real WebGL drawing and real browser input stay unproven and are named as a limit.
  - DEC8: fast-check is added as the generator for the two laws, since the repository had no property tool.
  - DEC9: Jev was asked for the status-line source, the strength of the jsdom evidence and the RED harness; the client exited 3 (TYPESAFE_API_KEY not set), so these three decisions were taken locally.
  - DEC10: a refusal with a readable message is added for a browser without WebGL, the one failure this page can meet; it is recorded as MSG1.
  - DEC11: the browser is built once per test file: tests/support/browser.ts builds 1 jsdom window when the file is imported and hands out every document, canvas and event from it, so no case pays for building a browser. Vitest's own jsdom environment was tried first and dropped: in it Vite resolves the dynamic imports of the production modules while the file is transformed, so on the pre-feature tree the cases of that file do not run at all and no RED can be seen.
  - DEC12: the 3D library is loaded, and 1 throwaway orbit control built on a canvas of its own, in the named fixture tests/support/library.ts when the file is imported, so each case measures the behaviour it exercises; no assertion changes and the 2 orbit cases still fail when turning or zooming is switched off, which was probed.
  - DEC13: fast-check is brought in as a namespace, 'import * as fc', because its default export resolves to undefined under this ESM and TypeScript configuration; this replaces the default import the first oracle record declared and is the first finding of the review.
  - DEC14: the jsdom notice 'Not implemented: HTMLCanvasElement getContext' stays visible on the default console instead of being swallowed by a VirtualConsole, because it is the very condition the WebGL refusal case exercises; the unrecorded VirtualConsole change of the first candidate is dropped.
  - DEC15: the opening page is read from the file system through import.meta.url, which is a file URL under the node environment; a Vite '?raw' import was tried and dropped for the same reason as DEC11.
  - DEC16: a structural case over the whole src/game module graph proves the rules stay free of the browser and the 3D library, because no behavioural case can observe an import; it is the architectural-test obligation design INV3 declares, and it reads the module graph, not a fixed list of files.
  - DEC17: Jev was asked the 3 open choices of this revision, whether the collection-time fixture keeps the cases honest, whether the structural case belongs to the oracle, and which module owns the grid size; the client exited 3 because TYPESAFE_API_KEY is not set, so all 3 were decided locally.

## design (revision 3)

- **reuse_decision**: Nothing exists in the repository to reuse, so every owner is new. Outside it, three supplies the scene graph, the camera and OrbitControls, and Vite supplies the build, so no camera maths, no orbit handling and no bundling is written here. The nine cells, their spacing, the opening camera distance and the game value are ours, because they are the promises. fast-check and jsdom are used by the tests only.
- **prefactoring_reason**: There was no existing code to prepare when the feature was written: the repository held one commit and a .gitignore, so every file was new. The behaviour-preserving work of this revision came after green, not before it: commit eaec89d gives the grid size, the opening angles and the cell material one owner each, edits no test, and passes the same check as its parent.
