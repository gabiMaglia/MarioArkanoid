import Phaser from 'phaser';
import { FONT_FAMILY, SCENES } from '../config/constants.js';
import OptionList from '../objects/OptionList.js';
import { fadeTo } from '../systems/sceneTransition.js';
import { GameState } from '../systems/GameState.js';
import { playSfx } from '../systems/audio.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super(SCENES.GAME_OVER);
  }

  init() {
    this.isLeaving = false;
    this.state = new GameState(this.registry);
    this.state.commitHighScore(this.state.score);
  }

  create() {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.add.image(400, 92, 'gameOver');

    const style = { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#ffffaa' };
    this.add.text(400, 190, `Score: ${this.state.score}   Best: ${this.state.highScore}`, style).setOrigin(0.5);

    this.options = new OptionList(this, {
      selectorKey: 'selector',
      selectorX: 240,
      color: '#774400',
      initial: 1,
      items: [
        { label: 'RETURN TO MAIN :(', x: 290, y: 270, onSelect: () => this.returnToMenu() },
        { label: 'RESTART LAST LEVEL!', x: 290, y: 320, onSelect: () => this.restartLevel() },
      ],
    });
  }

  update() {
    this.options.update();
  }

  restartLevel() {
    if (this.isLeaving) return;
    this.state.restartLevel();
    playSfx(this,'coin', { volume: 0.1 });
    fadeTo(this, SCENES.GAME, { level: this.state.level }, 400);
  }

  returnToMenu() {
    if (this.isLeaving) return;
    playSfx(this,'coin', { volume: 0.1 });
    fadeTo(this, SCENES.MENU, undefined, 500);
  }
}
