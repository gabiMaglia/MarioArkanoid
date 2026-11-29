import Phaser from 'phaser';
import { SCENES, TIMING } from '../config/constants.js';
import OptionList from '../objects/OptionList.js';
import { GameState } from '../systems/GameState.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MENU);
  }

  init() {
    this.launching = false;
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);

    this.add.image(400, 290, 'menuBackground');
    this.add.image(290, 160, 'logo');
    this.add.image(400, 315, 'arkLogo');

    // Opciones y Quit todavia no hacen nada (T-034).
    this.options = new OptionList(this, {
      selectorKey: 'selector',
      selectorX: 50,
      color: '#442200',
      items: [
        { label: 'Start Game!', x: 80, y: 416, onSelect: () => this.launchGame() },
        { label: 'Options', x: 80, y: 446 },
        { label: 'Quit Game!', x: 80, y: 496 },
      ],
    });
  }

  update() {
    this.options.update();
  }

  launchGame() {
    if (this.launching) return;
    this.launching = true;
    new GameState(this.registry).reset();
    this.sound.play('coin', { volume: 0.1 });
    this.cameras.main.fadeOut(TIMING.FADE_OUT_MS, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(SCENES.GAME);
    });
  }
}
