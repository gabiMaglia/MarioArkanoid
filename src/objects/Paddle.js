import Phaser from 'phaser';
import { PADDLE } from '../config/constants.js';

export default class Paddle extends Phaser.Physics.Arcade.Image {
  /** @param {{ key: string, scale?: number, flipY?: boolean, alpha?: number }} config */
  constructor(scene, { key, scale = 1, flipY = false, alpha = 1 }) {
    super(scene, PADDLE.START_X, PADDLE.Y, key);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(scale).setAlpha(alpha).setFlipY(flipY);
    this.setImmovable(true).setCollideWorldBounds(true);
    this.body.allowGravity = false;
  }

  /** @param {number} axis -1 izquierda, 0 quieta, 1 derecha */
  move(axis) {
    this.setVelocityX(axis * PADDLE.SPEED);
  }
}
