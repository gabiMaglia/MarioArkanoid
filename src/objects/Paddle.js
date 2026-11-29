import Phaser from 'phaser';
import { PADDLE } from '../config/constants.js';

export default class Paddle extends Phaser.Physics.Arcade.Image {
  /** @param {{ key: string, scale?: number, flipY?: boolean, alpha?: number }} config */
  constructor(scene, { key, scale = 1, flipY = false, alpha = 1 }) {
    super(scene, PADDLE.START_X, PADDLE.Y, key);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.baseScale = scale;
    this.setScale(scale).setAlpha(alpha).setFlipY(flipY);
    this.setImmovable(true).setCollideWorldBounds(true);
    this.body.allowGravity = false;
  }

  /** Ensancha solo a lo ancho (power-up bigUp); el cuerpo Arcade sigue al sprite. */
  setWidthMul(mul) {
    const sx = this.baseScale * mul;
    if (this.scaleX !== sx) this.setScale(sx, this.baseScale);
  }
}
