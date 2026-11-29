import Phaser from 'phaser';
import { FONT } from '../config/assets.js';
import { SCENES } from '../config/constants.js';

// Lo minimo para que PreloadScene pueda mostrar su barra con la fuente del juego.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  preload() {
    this.load.setPath('assets/');
    this.load.font(FONT.key, FONT.url, FONT.format);
  }

  create() {
    this.scene.start(SCENES.PRELOAD);
  }
}
