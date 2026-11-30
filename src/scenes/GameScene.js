import Phaser from 'phaser';
import { BALL, PADDLE, PAUSE_EVENTS, POWERUPS, SCENES, TIMING } from '../config/constants.js';
import { speedFor } from '../systems/speed.js';
import { LEVELS } from '../data/levels.js';
import Ball from '../objects/Ball.js';
import BrickField from '../objects/BrickField.js';
import BrickShards from '../objects/BrickShards.js';
import Paddle from '../objects/Paddle.js';
import { PowerUpPickups } from '../objects/PowerUpPickup.js';
import { createObstacle } from '../objects/obstacles/index.js';
import { createPowerUpManager, rollDrop } from '../systems/powerUps.js';
import { InputController } from '../systems/InputController.js';
import { GameState } from '../systems/GameState.js';
import { playSfx } from '../systems/audio.js';
import { AUDIO } from '../config/assets.js';
import { musicAction, prefetchKey, shouldStartLoaded } from '../systems/musicPlan.js';
import { playProcedural } from '../systems/proceduralSfx.js';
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
    this.paddle = new Paddle(this, level.paddle);
    this.ball = new Ball(this);
    this.ball.stickTo(this.paddle);

    // Un unico sistema para monedas, bigUp y 1Up; su estado vive en GameState/registry.
    this.state.setPaddleWidthMul(1);
    // Reloj de juego propio: solo avanza en update(), asi la pausa no consume la duracion de bigUp.
    this.playMs = 0;
    this.powerUps = createPowerUpManager({ state: this.state.asPowerUpState(), now: () => this.playMs });
    this.pickups = new PowerUpPickups(this, this.paddle, (id) => this.onPickup(id));

    this.bricksBroken = 0;
    this.ball.setSpeed(this.currentSpeed());

    this.obstacles.forEach((obstacle) => obstacle.attach(this.ball));
    this.physics.add.collider(this.ball, this.paddle, () => this.ball.bounceOffPaddle(this.paddle));
    this.physics.add.collider(this.ball, this.bricks.group, (_ball, brick) => this.onBrickHit(brick));

    // Paredes del mundo: cuentan para el detector de trabas.
    const onWorldBounds = (body) => body === this.ball.body && this.ball.bounceOffWall();
    this.physics.world.on('worldbounds', onWorldBounds);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.physics.world?.off('worldbounds', onWorldBounds));

    this.startLevelMusic(level.music);
    this.prefetchNextMusic();
    if (this.load.list.size > 0) this.load.start();

    this.controls = new InputController(this, { bounds: level.bounds, keySpeed: PADDLE.SPEED });

    if (!this.scene.isActive(SCENES.HUD)) this.scene.launch(SCENES.HUD);
  }

  // Musica del nivel: si la pista aun no esta en cache el nivel arranca mudo y suena al terminar la carga.
  startLevelMusic(key) {
    const action = musicAction({ cached: this.cache.audio.exists(key), musicOn: this.state.musicOn });
    if (action === 'play') this.playMusic(key);
    if (action === 'load') {
      this.queueAudio(key, () => {
        const ok = shouldStartLoaded({
          alive: this.sys.isActive() || this.sys.isPaused(),
          sameLevel: LEVELS[this.levelNumber - 1].music === key,
          musicOn: this.state.musicOn,
        });
        if (ok && !this.music) this.playMusic(key);
      });
    }
    // Se destruye al salir (sin pistas duplicadas).
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.music?.destroy();
      this.music = null;
    });
  }

  playMusic(key) {
    this.music = this.sound.add(key, { loop: true, volume: 0.09 });
    this.music.play();
    // Si empieza a sonar con el juego en pausa, queda pausada hasta el resume.
    if (this.sys.isPaused()) this.music.pause();
  }

  prefetchNextMusic() {
    const key = prefetchKey(LEVELS, this.levelNumber, (k) => this.cache.audio.exists(k));
    if (key) this.queueAudio(key);
  }

  // Encola la pista en el Loader de la escena (se resetea y pierde listeners en SHUTDOWN, cancelando lo pendiente).
  // Sin red solo falla esa pista: el juego sigue sin ella.
  queueAudio(key, onDone) {
    this.load.setPath('assets/');
    this.load.audio(key, AUDIO[key]);
    if (onDone) this.load.once(`filecomplete-audio-${key}`, onDone);
  }

  update(time, delta) {
    const intent = this.controls.update(delta, this.paddle);
    if (intent.pause) {
      // El controlador pausa esta escena; no seguimos con un frame a medias.
      this.game.events.emit(PAUSE_EVENTS.TOGGLE);
      return;
    }
    this.paddle.setX(intent.targetX);
    this.obstacles.forEach((obstacle) => obstacle.update?.(delta));
    this.playMs += delta;
    this.powerUps.tick(this.playMs);
    this.paddle.setWidthMul(this.state.paddleWidthMul);
    this.pickups.update();

    if (this.flow.is(STATES.READY)) {
      this.ball.stickTo(this.paddle);
      if (intent.launch && this.flow.transition(STATES.PLAYING)) {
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
    playProcedural(this, broken ? 'brickBreak' : 'brickHit');
    if (!broken) return;
    this.bricksBroken += 1;
    this.ball.setSpeed(this.currentSpeed());
    this.state.addScore(broken.points);
    this.shards.burst(broken.shard, broken.x, broken.y);
    const drop = rollDrop(Math.random, { dropChance: POWERUPS.DROP_CHANCE });
    if (drop) this.pickups.spawn(drop, broken.x, broken.y);
    if (this.bricks.remaining === 0) this.onLevelClear();
  }

  onPickup(id) {
    this.powerUps.collect(id);
    playSfx(this, 'coin', { volume: 0.05, rate: id === 'coin' ? 1.5 : 1 });
  }

  onBallLost() {
    if (!this.flow.transition(STATES.BALL_LOST)) return;
    this.powerUps.reset();
    const lives = this.state.loseLife();
    playSfx(this, 'ballLost', { volume: 0.2 });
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
