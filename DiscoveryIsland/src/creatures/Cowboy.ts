import * as THREE from 'three';
import { AnimationController } from '../character/AnimationController';
import type { LoadedCharacter } from '../character/CharacterLoader';
import { angleDelta, dampAngle, dampFactor } from '../core/math';

type Point = { x: number; z: number };

/** Each chat picks the next set, so returning visitors hear something new. */
const CONVERSATIONS: string[][] = [
  [
    "Howdy, partner! Name's Dusty, and this here's the Discovery Island Ranch.",
    'We look after fifteen horses. Every one of them has a name, a favourite snack and a big personality.',
    "Each horse has its own stall, with its name right above the door. Walk down the aisle, stop at a door and press E to give them a pat.",
  ],
  [
    'Here is a horse fact for you: horses can sleep standing up!',
    "Their legs have a clever locking system called the 'stay apparatus', so they can doze without tipping over.",
    'They still lie down for their deepest sleep, but usually only for a short while.',
  ],
  [
    'Did you know horses have the biggest eyes of any land mammal?',
    'Their eyes sit on the sides of the head, so a horse can see almost all the way around itself.',
    "There's a blind spot right behind them, though. Always walk where a horse can see you.",
  ],
  [
    'Horses can only breathe through their noses, never through their mouths.',
    'That is why their nostrils are so big. They flare them wide when they gallop!',
    'Come back any time. There is always more to discover on this island!',
  ],
];

/**
 * Dusty the cowboy: paces by the ranch gate with his own Walking animation,
 * stops and turns to face the player when they come close, and plays a
 * talking idle while chatting.
 */
export class Cowboy {
  readonly root = new THREE.Group();
  readonly anim: AnimationController;
  yaw = 0;
  talking = false;

  private offset = new THREE.Group();
  private speed = 0;
  private legIndex = 1;
  private pause = 2;
  private chat = 0;

  constructor(
    character: LoadedCharacter,
    private patrol: [Point, Point],
  ) {
    this.offset.add(character.model);
    this.root.add(this.offset);
    this.root.updateMatrixWorld(true);
    this.anim = new AnimationController(character.model, character.clips, character.bones, this.offset, this.root, { talk: true });
    this.root.position.set(patrol[0].x, 0, patrol[0].z);
  }

  get x(): number {
    return this.root.position.x;
  }

  get z(): number {
    return this.root.position.z;
  }

  /** The quest intro already said hello: start the regular chats after the greeting. */
  skipIntro(): void {
    this.chat = Math.max(this.chat, 1);
  }

  nextConversation(): string[] {
    const lines = CONVERSATIONS[this.chat % CONVERSATIONS.length];
    this.chat++;
    return lines;
  }

  update(dt: number, player: THREE.Vector3): void {
    const p = this.root.position;
    const toPlayer = Math.hypot(player.x - p.x, player.z - p.z);
    let targetSpeed = 0;

    if (this.talking || toPlayer < 4.5) {
      // Stop and face the visitor.
      this.yaw = dampAngle(this.yaw, Math.atan2(player.x - p.x, player.z - p.z), 5, dt);
    } else if (this.pause > 0) {
      this.pause -= dt;
    } else {
      const goal = this.patrol[this.legIndex];
      const dx = goal.x - p.x;
      const dz = goal.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.2) {
        this.legIndex = 1 - this.legIndex;
        this.pause = 2.5 + Math.random() * 3;
      } else {
        const heading = Math.atan2(dx, dz);
        this.yaw = dampAngle(this.yaw, heading, 4, dt);
        // Only stride once roughly facing the way he's going.
        targetSpeed = Math.abs(angleDelta(this.yaw, heading)) < 0.6 ? 1.1 : 0;
      }
    }

    this.speed += (targetSpeed - this.speed) * dampFactor(6, dt);
    p.x += Math.sin(this.yaw) * this.speed * dt;
    p.z += Math.cos(this.yaw) * this.speed * dt;
    this.root.rotation.y = this.yaw;

    this.anim.talking = this.talking;
    this.anim.update(dt, this.speed, false);
  }
}
