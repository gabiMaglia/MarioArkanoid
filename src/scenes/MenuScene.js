import Phaser from 'phaser';
import { SCENES } from '../config/constants.js';
import OptionList from '../objects/OptionList.js';
import { fadeTo } from '../systems/sceneTransition.js';
import { GameState } from '../systems/GameState.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.MENU);
  }

  init() {
    this.isLeaving = false;
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);

    this.music = this.sound.add('menuMusic', { loop: true, volume: 0.09 });
    this.music.play();
    // El SoundManager es global: sin esto cada visita al menu deja una instancia viva.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.music.destroy());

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
    if (this.isLeaving) return;
    new GameState(this.registry).reset();
    this.music.stop();
    this.sound.play('coin', { volume: 0.1 });
    fadeTo(this, SCENES.GAME);
  }
}
