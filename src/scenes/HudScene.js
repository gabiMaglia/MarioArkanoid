import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../config/constants.js';
import { canFullscreen, toggleFullscreen } from '../platform/index.js';
import { GameState } from '../systems/GameState.js';
import { uiGuard } from '../systems/uiGuard.js';

// HUD en paralelo a GameScene: solo lee el registry, no conoce las reglas del juego.
export default class HudScene extends Phaser.Scene {
  constructor() {
    super(SCENES.HUD);
  }

  create() {
    this.state = new GameState(this.registry);
    const style = (color) => ({ fontFamily: FONT_FAMILY, fontSize: '20px', color });

    this.livesText = this.add.text(26, 16, '', style('#220000'));
    this.levelText = this.add.text(346, 16, '', style('#ffffaa'));
    this.scoreText = this.add.text(646, 16, '', style('#220000'));
    this.refresh();
    this.addFullscreenButton(style);

    const events = this.registry.events;
    events.on('changedata', this.refresh, this);
    events.on('setdata', this.refresh, this);
    // El registry vive todo el juego: hay que soltar los listeners al cerrar el HUD.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      events.off('changedata', this.refresh, this);
      events.off('setdata', this.refresh, this);
    });
  }

  // Solo si el navegador lo permite (iPhone Safari no): texto simple, sin arte nuevo.
  addFullscreenButton(style) {
    if (!canFullscreen(this.game)) return;
    const button = this.add
      .text(GAME_WIDTH - 8, GAME_HEIGHT - 6, '[ Fullscreen ]', { ...style('#ffffff'), fontSize: '14px' })
      .setOrigin(1, 1)
      .setAlpha(0.7)
      .setInteractive({ useHandCursor: true });
    button.on('pointerdown', (pointer) => {
      uiGuard.claim(pointer.id);
      toggleFullscreen(this.game);
    });
  }

  refresh() {
    this.livesText.setText('Lives: ' + this.state.lives);
    this.levelText.setText('Level: ' + this.state.level);
    this.scoreText.setText('Score: ' + this.state.score);
  }
}
