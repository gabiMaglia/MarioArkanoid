import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, PAUSE_EVENTS, SCENES } from '../config/constants.js';
import { PAUSE_TEXT } from '../config/texts.js';
import { uiGuard } from '../systems/uiGuard.js';

// Overlay de pausa. Lo abre y cierra el controlador de pausa; aca solo se pide reanudar.
export default class PauseScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PAUSE);
  }

  create() {
    this.scene.bringToTop();
    const resume = () => this.game.events.emit(PAUSE_EVENTS.RESUME);

    // Interactivo a pantalla completa: con globalTopOnly el toque no baja al HUD ni a GameScene.
    const shade = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6)
      .setInteractive();
    shade.on('pointerdown', (pointer) => {
      // Por si GameScene ya reanudada recibe este mismo toque: no debe lanzar la pelota.
      uiGuard.claim(pointer.id);
      resume();
    });

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, PAUSE_TEXT, {
        fontFamily: FONT_FAMILY,
        fontSize: '28px',
        color: '#ffffff',
        align: 'center',
      })
      .setOrigin(0.5);

    this.input.keyboard.on('keydown-P', resume);
    this.input.keyboard.on('keydown-ESC', resume);
  }
}
