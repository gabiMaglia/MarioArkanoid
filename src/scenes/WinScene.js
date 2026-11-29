import Phaser from 'phaser';
import { FONT_FAMILY, GAME_WIDTH, SCENES } from '../config/constants.js';
import OptionList from '../objects/OptionList.js';
import { fadeTo } from '../systems/sceneTransition.js';
import { GameState } from '../systems/GameState.js';
import { playSfx } from '../systems/audio.js';

export default class WinScene extends Phaser.Scene {
  constructor() {
    super(SCENES.WIN);
  }

  init() {
    this.isLeaving = false;
    this.state = new GameState(this.registry);
    this.isRecord = this.state.commitHighScore(this.state.score);
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);
    const center = GAME_WIDTH / 2;

    this.add
      .text(center, 150, 'GANASTE!', { fontFamily: FONT_FAMILY, fontSize: '56px', color: '#ffdd44' })
      .setOrigin(0.5);
    this.add
      .text(center, 250, `Puntos: ${this.state.score}`, { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#ffffff' })
      .setOrigin(0.5);
    const best = this.isRecord ? 'Nuevo record!' : `Record: ${this.state.highScore}`;
    this.add.text(center, 290, best, { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#ffffaa' }).setOrigin(0.5);

    this.options = new OptionList(this, {
      selectorKey: 'selector',
      selectorX: 270,
      color: '#ffffff',
      items: [{ label: 'VOLVER AL MENU', x: 320, y: 380, onSelect: () => this.returnToMenu() }],
    });
  }

  update() {
    this.options.update();
  }

  returnToMenu() {
    if (this.isLeaving) return;
    playSfx(this,'coin', { volume: 0.1 });
    fadeTo(this, SCENES.MENU, undefined, 500);
  }
}
