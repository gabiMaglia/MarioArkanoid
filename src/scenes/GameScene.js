import Phaser from 'phaser';
import { SCENES, TIMING } from '../config/constants.js';
import { LEVELS } from '../data/levels.js';
import Ball from '../objects/Ball.js';
import BrickField from '../objects/BrickField.js';
import Paddle from '../objects/Paddle.js';
import { createObstacle } from '../objects/obstacles/index.js';
import { GameState } from '../systems/GameState.js';

// Una sola escena para todos los niveles: el contenido sale de data/levels.js.
export default class GameScene extends Phaser.Scene {
  constructor() {
    super(SCENES.GAME);
  }

  init(data) {
    this.state = new GameState(this.registry);
    this.levelNumber = data?.level ?? this.state.level;
    this.state.setLevel(this.levelNumber);
    this.phase = 'ready';
  }

  create() {
    const level = LEVELS[this.levelNumber - 1];
    this.cameras.main.fadeIn(TIMING.FADE_IN_MS, 10, 0, 0);

    // El mundo de fisica sobrevive al restart: se asegura que no quede pausado.
    this.physics.world.resume();
    const { x, y, width, height } = level.bounds;
    this.physics.world.setBounds(x, y, width, height, true, true, true, false);

    this.add.image(level.background.x, level.background.y, level.background.key);
    this.bricks = new BrickField(this, level);
    this.obstacles = level.obstacles.map((def) => createObstacle(this, def));
    this.paddle = new Paddle(this, level.paddle);
    this.ball = new Ball(this);
    this.ball.stickTo(this.paddle);

    this.obstacles.forEach((obstacle) => obstacle.attach(this.ball));
    this.physics.add.collider(this.ball, this.paddle, () => this.ball.bounceOffPaddle(this.paddle));
    this.physics.add.collider(this.ball, this.bricks.group, (_ball, brick) => this.onBrickHit(brick));

    // TODO T-026: reemplazar por systems/InputController (teclado + puntero)
    this.cursors = this.input.keyboard.createCursorKeys();

    if (!this.scene.isActive(SCENES.HUD)) this.scene.launch(SCENES.HUD);
  }

  update(time, delta) {
    const axis = (this.cursors.right.isDown ? 1 : 0) - (this.cursors.left.isDown ? 1 : 0);
    this.paddle.move(axis);
    this.obstacles.forEach((obstacle) => obstacle.update?.(delta));

    if (this.phase === 'ready') {
      this.ball.stickTo(this.paddle);
      if (Phaser.Input.Keyboard.JustDown(this.cursors.space)) {
        this.ball.launch();
        this.phase = 'playing';
      }
    } else if (this.phase === 'playing' && this.ball.isLost) {
      this.onBallLost();
    }
  }

  onBrickHit(brick) {
    const broken = this.bricks.hit(brick);
    if (!broken) return;
    this.state.addScore(broken.points);
    if (this.bricks.remaining === 0) this.onLevelClear();
  }

  onBallLost() {
    this.phase = 'lost';
    const lives = this.state.loseLife();
    this.ball.disableBody(true, true);
    this.physics.pause();

    this.time.delayedCall(TIMING.BALL_LOST_PAUSE_MS, () => {
      if (lives < 1) {
        this.leaveTo(SCENES.GAME_OVER);
        return;
      }
      this.physics.resume();
      this.ball.enableBody(true, this.paddle.x, this.paddle.y, true, true);
      this.ball.stickTo(this.paddle);
      this.phase = 'ready';
    });
  }

  onLevelClear() {
    this.phase = 'clear';
    this.ball.disableBody(true, true);
    this.physics.pause();

    this.time.delayedCall(TIMING.LEVEL_CLEAR_PAUSE_MS, () => {
      const next = this.levelNumber + 1;
      if (LEVELS[next - 1]) {
        this.state.setLevel(next);
        this.scene.restart({ level: next });
      } else {
        this.leaveTo(SCENES.WIN);
      }
    });
  }

  leaveTo(sceneKey) {
    this.scene.stop(SCENES.HUD);
    this.scene.start(sceneKey);
  }
}
