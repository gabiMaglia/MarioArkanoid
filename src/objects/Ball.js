import Phaser from 'phaser';
import { ANIMS } from '../config/assets.js';
import { BALL, PADDLE } from '../config/constants.js';
import { reshapeAfterHit } from '../systems/ballRules.js';
import { createStallDetector } from '../systems/antiStall.js';
import { paddleBounce } from '../systems/bounce.js';
import { playProcedural } from '../systems/proceduralSfx.js';

export default class Ball extends Phaser.Physics.Arcade.Sprite {
  constructor(scene) {
    super(scene, PADDLE.START_X, PADDLE.Y - 31, 'fireball');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(BALL.SCALE).setBounce(1).setCollideWorldBounds(true);
    this.body.setCircle(BALL.BODY_RADIUS, BALL.BODY_OFFSET.x, BALL.BODY_OFFSET.y);
    this.body.onWorldBounds = true;
    this.play(ANIMS.FIREBALL);
    this.speed = BALL.SPEED.base;
    this.stall = createStallDetector();
  }

  get isLost() {
    return this.y > BALL.LOST_Y;
  }

  /** Cambia la rapidez de referencia y la aplica en el acto si la pelota se mueve. */
  setSpeed(speed) {
    this.speed = speed;
    if (this.body.velocity.lengthSq() > 0) this.body.velocity.setLength(speed);
  }

  /** Pegada a la paleta: unica posicion calculada desde la paleta, usada en cada frame de READY. */
  stickTo(paddle) {
    this.setPosition(paddle.x, paddle.getTopCenter().y - this.displayHeight / 2);
    this.setVelocity(0, 0);
  }

  launch() {
    const spread = Phaser.Math.DegToRad(BALL.LAUNCH_SPREAD_DEG);
    const a = Phaser.Math.FloatBetween(-spread, spread);
    this.stall.onContact();
    this.setVelocity(Math.sin(a) * this.speed, -Math.cos(a) * this.speed);
  }

  /** Paleta: el angulo sale de donde pega; sin enforceMinAngle (paddleBounce ya acota a 30 grados min). */
  bounceOffPaddle(paddle) {
    const { vx, vy } = paddleBounce({
      hitX: this.x,
      paddleX: paddle.x,
      paddleWidth: paddle.displayWidth,
      speed: this.speed,
      maxAngleDeg: BALL.PADDLE_MAX_ANGLE_DEG,
    });
    this.stall.onContact();
    this.setVelocity(vx, vy);
    playProcedural(this.scene, 'paddle');
  }

  /** Ladrillo: golpe con contacto (reinicia el detector de trabas). */
  bounceOffBrick() {
    this.#reshape('contact');
  }

  /** Pared u obstaculo: cuenta para el detector de trabas. */
  bounceOffWall() {
    this.#reshape('wall');
    playProcedural(this.scene, 'wall');
  }

  #reshape(kind) {
    const { x: vx, y: vy } = this.body.velocity;
    const out = reshapeAfterHit({ vx, vy }, this.speed, this.stall, kind);
    this.setVelocity(out.vx, out.vy);
  }
}
