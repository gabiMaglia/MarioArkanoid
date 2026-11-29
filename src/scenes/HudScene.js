import Phaser from 'phaser';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH, PAUSE_EVENTS, SCENES } from '../config/constants.js';
import { canFullscreen, toggleFullscreen } from '../platform/index.js';
import { HUD_TEXT } from '../config/texts.js';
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
    // Alineado a la derecha: "Puntos: " es mas largo y con 6 cifras se salia del canvas.
    this.scoreText = this.add.text(GAME_WIDTH - 26, 16, '', style('#220000')).setOrigin(1, 0);
    this.refresh();
    const fullscreen = this.addFullscreenButton(style);
    this.addPauseButton(style, fullscreen);

    const events = this.registry.events;
    events.on('changedata', this.refresh, this);
    events.on('setdata', this.refresh, this);
    // El registry vive todo el juego: hay que soltar los listeners al cerrar el HUD.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      events.off('changedata', this.refresh, this);
      events.off('setdata', this.refresh, this);
    });
  }

  // Boton de texto (sin arte) abajo a la derecha; el toque no llega a la paleta.
  addTextButton(style, label, right, onPress) {
    const button = this.add
      .text(right, GAME_HEIGHT - 6, label, { ...style('#ffffff'), fontSize: '14px' })
      .setOrigin(1, 1)
      .setAlpha(0.7)
      .setInteractive({ useHandCursor: true });
    button.on('pointerdown', (pointer) => {
      uiGuard.claim(pointer.id);
      onPress();
    });
    return button;
  }

  // Solo si el navegador lo permite (iPhone Safari no).
  addFullscreenButton(style) {
    if (!canFullscreen(this.game)) return null;
    return this.addTextButton(style, HUD_TEXT.fullscreen, GAME_WIDTH - 8, () => toggleFullscreen(this.game));
  }

  addPauseButton(style, fullscreen) {
    const right = fullscreen ? fullscreen.x - fullscreen.displayWidth - 12 : GAME_WIDTH - 8;
    this.pauseButton = this.addTextButton(style, HUD_TEXT.pause, right, () =>
      this.game.events.emit(PAUSE_EVENTS.TOGGLE),
    );
  }

  refresh() {
    this.livesText.setText(HUD_TEXT.lives + this.state.lives);
    this.levelText.setText(HUD_TEXT.level + this.state.level);
    this.scoreText.setText(HUD_TEXT.score + this.state.score);
  }
}
