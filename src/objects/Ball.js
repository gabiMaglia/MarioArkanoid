import Phaser from 'phaser';
import { ANIMS } from '../config/assets.js';
import { BALL, PADDLE } from '../config/constants.js';

export default class Ball extends Phaser.Physics.Arcade.Sprite {
  constructor(scene) {
    super(scene, PADDLE.START_X, PADDLE.Y - 31, 'fireball');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(BALL.SCALE).setBounce(1).setCollideWorldBounds(true);
    this.play(ANIMS.FIREBALL);
    // Rapidez de referencia de la pelota (la usaran el rebote por angulo y la dificultad progresiva).
    this.speed = Math.abs(BALL.LAUNCH_SPEED_Y);
  }

  get isLost() {
    return this.y > BALL.LOST_Y;
  }

  /** Pegada a la paleta: siempre se coloca desde la posicion de la paleta. */
  stickTo(paddle) {
    this.setPosition(paddle.x, paddle.getTopCenter().y - this.displayHeight / 2);
    this.setVelocity(0, 0);
  }

  launch() {
    const spread = BALL.LAUNCH_SPREAD_X;
    this.setVelocity(Phaser.Math.Between(-spread, spread), BALL.LAUNCH_SPEED_Y);
  }

  // T-018: reemplazar por systems/bounce.js
  // Rebote actual contra la paleta: solo pisa vx segun la distancia al centro (tope solo a la derecha).
  bounceOffPaddle(paddle) {
    const offset = this.x - paddle.x;
    if (Math.abs(offset) <= 0.1) {
      this.setVelocityX(Phaser.Math.Between(-10, 10));
    } else {
      this.setVelocityX(8 * Math.min(offset, 50));
    }
  }
}
