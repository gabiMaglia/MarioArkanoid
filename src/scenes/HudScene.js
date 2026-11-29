import Phaser from 'phaser';
import { FONT_FAMILY, SCENES } from '../config/constants.js';
import { GameState } from '../systems/GameState.js';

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

    const events = this.registry.events;
    events.on('changedata', this.refresh, this);
    events.on('setdata', this.refresh, this);
    // El registry vive todo el juego: hay que soltar los listeners al cerrar el HUD.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      events.off('changedata', this.refresh, this);
      events.off('setdata', this.refresh, this);
    });
  }

  refresh() {
    this.livesText.setText('Lives: ' + this.state.lives);
    this.levelText.setText('Level: ' + this.state.level);
    this.scoreText.setText('Score: ' + this.state.score);
  }
}
