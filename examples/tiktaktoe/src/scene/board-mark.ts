import {
  BoxGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  TorusGeometry,
} from "three";
import type { Player } from "../game/game";

const ARM_LENGTH = 0.66;
const ARM_WIDTH = 0.17;
const CROSS_HEIGHT = 0.18;
const CROSS_COLOUR = 0x2f6fde;
const RING_RADIUS = 0.26;
const RING_TUBE = 0.075;
const RING_COLOUR = 0xd8752f;
const RING_SEGMENTS = 16;
const RING_SIDES = 48;
const HALF_TURN_OF_AN_ARM = Math.PI / 4;
const LAID_FLAT = -Math.PI / 2;

const markMaterial = (colour: number): MeshStandardMaterial =>
  new MeshStandardMaterial({ color: colour, roughness: 0.4, metalness: 0.1 });

const createCross = (): Object3D => {
  const cross = new Group();
  cross.name = "mark X";
  const material = markMaterial(CROSS_COLOUR);
  [HALF_TURN_OF_AN_ARM, -HALF_TURN_OF_AN_ARM].forEach((turn) => {
    const arm = new Mesh(
      new BoxGeometry(ARM_LENGTH, CROSS_HEIGHT, ARM_WIDTH),
      material,
    );
    arm.rotation.y = turn;
    arm.position.y = CROSS_HEIGHT / 2;
    cross.add(arm);
  });
  return cross;
};

const createRing = (): Object3D => {
  const standing = new Group();
  standing.name = "mark O";
  const ring = new Mesh(
    new TorusGeometry(RING_RADIUS, RING_TUBE, RING_SEGMENTS, RING_SIDES),
    markMaterial(RING_COLOUR),
  );
  ring.rotation.x = LAID_FLAT;
  ring.position.y = RING_TUBE;
  standing.add(ring);
  return standing;
};

export const createMark = (options: { readonly player: Player }): Object3D =>
  options.player === "X" ? createCross() : createRing();
