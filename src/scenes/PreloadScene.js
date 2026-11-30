import Phaser from 'phaser';
import { ANIMS, AUDIO, IMAGES, SPRITESHEETS } from '../config/assets.js';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../config/constants.js';
import { LEVELS } from '../data/levels.js';
import { audioToPreload } from '../systems/musicPlan.js';
import { warmBatchShaders } from '../systems/shaderWarmup.js';

const BAR = { width: 320, height: 28, pad: 4 };

// Carga todos los assets una sola vez; las escenas de juego no tienen preload().
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  preload() {
    this.createProgressBar();
    this.load.setPath('assets/');

    for (const [key, url] of Object.entries(IMAGES)) this.load.image(key, url);
    for (const [key, { url, ...frameConfig }] of Object.entries(SPRITESHEETS)) {
      this.load.spritesheet(key, url, frameConfig);
    }
    // La musica de los niveles 2+ se pide en diferido desde GameScene (pesa ~380 KB c/u).
    for (const [key, url] of audioToPreload(AUDIO, LEVELS)) this.load.audio(key, url);
  }

  create() {
    this.createAnimations();
    warmBatchShaders(this.game.renderer);
    this.scene.start(SCENES.MENU);
  }

  createProgressBar() {
    const x = (GAME_WIDTH - BAR.width) / 2;
    const y = GAME_HEIGHT / 2;
    const frame = this.add.rectangle(x - BAR.pad, y - BAR.pad, BAR.width + BAR.pad * 2, BAR.height + BAR.pad * 2, 0x222222).setOrigin(0);
    const fill = this.add.rectangle(x, y, 0, BAR.height, 0xffaa00).setOrigin(0);
    const label = this.add
      .text(GAME_WIDTH / 2, y - 36, 'Cargando...', { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#ffffff' })
      .setOrigin(0.5);

    this.load.on('progress', (value) => {
      fill.width = BAR.width * value;
    });
    this.load.on('loaderror', (file) => {
      label.setText('No se pudo cargar ' + file.key);
    });
    this.load.once('complete', () => {
      frame.destroy();
      fill.destroy();
      label.destroy();
    });
  }

  createAnimations() {
    this.anims.create({
      key: ANIMS.FIREBALL,
      frames: this.anims.generateFrameNumbers('fireball'),
      frameRate: 35,
      repeat: -1,
      yoyo: true,
    });
    this.anims.create({
      key: ANIMS.COIN,
      frames: this.anims.generateFrameNumbers('coin'),
      frameRate: 10,
      repeat: -1,
      yoyo: true,
    });
  }
}
