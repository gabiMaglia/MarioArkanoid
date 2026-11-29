import Phaser from 'phaser';
import { FONT_FAMILY, SCENES } from '../config/constants.js';
import OptionList from '../objects/OptionList.js';
import { fadeTo } from '../systems/sceneTransition.js';
import { GameState } from '../systems/GameState.js';
import { playSfx } from '../systems/audio.js';

const onOff = (on) => (on ? 'SI' : 'NO');
// La fuente del juego solo tiene ASCII: sin tildes ni signos de apertura.
const musicLabel = (on) => `MUSICA: ${onOff(on)}`;
const sfxLabel = (on) => `EFECTOS: ${onOff(on)}`;
const CLEAR_LABEL = 'BORRAR RECORD';
const CONFIRM_LABEL = 'SEGURO? OTRA VEZ';

export default class OptionsScene extends Phaser.Scene {
  constructor() {
    super(SCENES.OPTIONS);
  }

  init() {
    this.isLeaving = false;
    this.state = new GameState(this.registry);
    this.confirmingClear = false;
  }

  create() {
    this.cameras.main.fadeIn(300, 0, 0, 0);
    this.add.image(400, 290, 'menuBackground');
    this.add.image(290, 160, 'logo');

    const style = { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#442200' };
    this.best = this.add.text(80, 372, '', style);
    this.refreshBest();

    this.list = new OptionList(this, {
      selectorKey: 'selector',
      selectorX: 50,
      color: '#442200',
      items: [
        { label: musicLabel(this.state.musicOn), x: 80, y: 410, onSelect: () => this.toggleMusic() },
        { label: sfxLabel(this.state.sfxOn), x: 80, y: 446, onSelect: () => this.toggleSfx() },
        { label: CLEAR_LABEL, x: 80, y: 482, onSelect: () => this.clearBest() },
        { label: 'VOLVER', x: 80, y: 518, onSelect: () => this.back() },
      ],
      // Mover la seleccion cancela una confirmacion pendiente.
      onMove: () => this.cancelClear(),
    });
  }

  update() {
    this.list.update();
  }

  refreshBest() {
    this.best.setText(`RECORD: ${this.state.highScore}`);
  }

  toggleMusic() {
    this.state.setMusic(!this.state.musicOn);
    this.list.setLabel(0, musicLabel(this.state.musicOn));
  }

  toggleSfx() {
    this.state.setSfx(!this.state.sfxOn);
    this.list.setLabel(1, sfxLabel(this.state.sfxOn));
    playSfx(this, 'coin', { volume: 0.1 });
  }

  clearBest() {
    if (!this.confirmingClear) {
      this.confirmingClear = true;
      this.list.setLabel(2, CONFIRM_LABEL);
      return;
    }
    this.state.clearHighScore();
    this.cancelClear();
    this.refreshBest();
  }

  cancelClear() {
    this.confirmingClear = false;
    this.list.setLabel(2, CLEAR_LABEL);
  }

  back() {
    fadeTo(this, SCENES.MENU, undefined, 300);
  }
}
