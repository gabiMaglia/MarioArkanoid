import Phaser from 'phaser';
import { BALL, COINS, SCENES, TIMING } from '../config/constants.js';
import { speedFor } from '../systems/speed.js';
import { LEVELS } from '../data/levels.js';
import Ball from '../objects/Ball.js';
import BrickField from '../objects/BrickField.js';
import BrickShards from '../objects/BrickShards.js';
import CoinPool from '../objects/CoinPool.js';
import Paddle from '../objects/Paddle.js';
import { createObstacle } from '../objects/obstacles/index.js';
import { GameState } from '../systems/GameState.js';
import { STATES, afterBallLost, afterLevelClear, createStateMachine } from '../systems/levelFlow.js';

// Una sola escena para todos los niveles: el contenido sale de data/levels.js.
export default class GameScene extends Phaser.Scene {
  constructor() {
    super(SCENES.GAME);
  }

  init(data) {
    this.state = new GameState(this.registry);
    this.levelNumber = data?.level ?? this.state.level;
    this.state.setLevel(this.levelNumber);
    this.flow = createStateMachine();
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
    this.shards = new BrickShards(this);
    this.coins = new CoinPool(this);
    this.paddle = new Paddle(this, level.paddle);
    this.ball = new Ball(this);
    this.ball.stickTo(this.paddle);

    this.bricksBroken = 0;
    this.ball.setSpeed(this.currentSpeed());

    this.obstacles.forEach((obstacle) => obstacle.attach(this.ball));
    this.physics.add.collider(this.ball, this.paddle, () => this.ball.bounceOffPaddle(this.paddle));
    this.physics.add.collider(this.ball, this.bricks.group, (_ball, brick) => this.onBrickHit(brick));

    // Paredes del mundo: cuentan para el detector de trabas.
    const onWorldBounds = (body) => body === this.ball.body && this.ball.bounceOffWall();
    this.physics.world.on('worldbounds', onWorldBounds);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.physics.world.off('worldbounds', onWorldBounds));

    // TODO T-026: reemplazar por systems/InputController (teclado + puntero)
    this.cursors = this.input.keyboard.createCursorKeys();

    if (!this.scene.isActive(SCENES.HUD)) this.scene.launch(SCENES.HUD);
  }

  update(time, delta) {
    const axis = (this.cursors.right.isDown ? 1 : 0) - (this.cursors.left.isDown ? 1 : 0);
    this.paddle.move(axis);
    this.obstacles.forEach((obstacle) => obstacle.update?.(delta));

    if (this.flow.is(STATES.READY)) {
      this.ball.stickTo(this.paddle);
      if (Phaser.Input.Keyboard.JustDown(this.cursors.space) && this.flow.transition(STATES.PLAYING)) {
        this.ball.launch();
      }
    } else if (this.flow.is(STATES.PLAYING) && this.ball.isLost) {
      this.onBallLost();
    }
  }

  currentSpeed() {
    return speedFor({ ...BALL.SPEED, bricksBroken: this.bricksBroken, level: this.levelNumber });
  }

  onBrickHit(brick) {
    if (!this.flow.is(STATES.PLAYING)) return;
    this.ball.bounceOffBrick();
    const broken = this.bricks.hit(brick);
    if (!broken) return;
    this.bricksBroken += 1;
    this.ball.setSpeed(this.currentSpeed());
    this.state.addScore(broken.points);
    this.shards.burst(broken.shard, broken.x, broken.y);
    // TODO T-024: el sistema unificado de power-ups y monedas reemplaza este bloque.
    if (Math.random() < COINS.CHANCE) {
      this.coins.spawn(broken.x, broken.y);
      this.sound.play('coin', { volume: 0.05, rate: 1.5 });
      this.state.addScore(COINS.POINTS);
    }
    if (this.bricks.remaining === 0) this.onLevelClear();
  }

  onBallLost() {
    if (!this.flow.transition(STATES.BALL_LOST)) return;
    const lives = this.state.loseLife();
    this.sound.play('ballLost', { volume: 0.2 });
    this.ball.disableBody(true, true);
    this.physics.pause();

    this.time.delayedCall(TIMING.BALL_LOST_PAUSE_MS, () => {
      if (this.flow.transition(afterBallLost(lives)) && this.flow.is(STATES.GAME_OVER)) {
        this.leaveTo(SCENES.GAME_OVER);
        return;
      }
      this.physics.resume();
      this.ball.enableBody(true, this.paddle.x, this.paddle.y, true, true);
      this.ball.stickTo(this.paddle);
    });
  }

  onLevelClear() {
    if (!this.flow.transition(STATES.LEVEL_CLEAR)) return;
    this.ball.disableBody(true, true);
    this.physics.pause();

    this.time.delayedCall(TIMING.LEVEL_CLEAR_PAUSE_MS, () => {
      const next = this.levelNumber + 1;
      const hasNext = Boolean(LEVELS[next - 1]);
      this.flow.transition(afterLevelClear(hasNext));
      if (hasNext) {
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
