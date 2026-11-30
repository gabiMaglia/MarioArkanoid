import Phaser from 'phaser';
import { FONT_FAMILY, SCENES } from '../config/constants.js';
import { playSfx } from '../systems/audio.js';
import OptionList from '../objects/OptionList.js';
import { fadeTo } from '../systems/sceneTransition.js';
import { DISCLAIMER_SHORT } from '../config/texts.js';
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
    if (new GameState(this.registry).musicOn) this.music.play();
    // El SoundManager es global: sin esto cada visita al menu deja una instancia viva.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.music.destroy());

    this.add.image(400, 290, 'menuBackground');
    this.add.image(290, 160, 'logo');
    this.add.image(400, 315, 'arkLogo');

    this.options = new OptionList(this, {
      selectorKey: 'selector',
      selectorX: 50,
      color: '#442200',
      items: [
        { label: 'JUGAR', x: 80, y: 416, onSelect: () => this.launchGame() },
        { label: 'OPCIONES', x: 80, y: 456, onSelect: () => fadeTo(this, SCENES.OPTIONS, undefined, 300) },
      ],
    });

    // Quit no tiene sentido en un navegador: el hueco muestra el record (la fuente no tiene acentos), sin selector.
    this.add.text(80, 500, `RECORD: ${new GameState(this.registry).highScore}`, {
      fontFamily: FONT_FAMILY,
      fontSize: '20px',
      color: '#442200',
    });

    // Fuente del sistema (la del juego no tiene tildes ni ©); abajo del todo, lejos de los botones.
    this.add.text(400, 564, DISCLAIMER_SHORT, {
      fontFamily: 'sans-serif',
      fontSize: '14px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 1);
  }

  update() {
    this.options.update();
  }

  launchGame() {
    if (this.isLeaving) return;
    new GameState(this.registry).reset();
    this.music.stop();
    playSfx(this, 'coin', { volume: 0.1 });
    fadeTo(this, SCENES.GAME);
  }
}
