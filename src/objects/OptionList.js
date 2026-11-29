import Phaser from 'phaser';
import { FONT_FAMILY } from '../config/constants.js';

const { JustDown } = Phaser.Input.Keyboard;
const { KeyCodes } = Phaser.Input.Keyboard;

/**
 * Lista vertical de opciones con selector, usada por el menu y por Game Over.
 * Puntero (hover + click) y teclado (arriba/abajo + espacio). Llamar update() desde la escena.
 */
export default class OptionList {
  /**
   * @param {Phaser.Scene} scene
   * @param {{ selectorKey: string, selectorX: number, color: string, initial?: number,
   *   items: { label: string, x: number, y: number, onSelect?: () => void }[] }} config
   */
  constructor(scene, { selectorKey, selectorX, color, initial = 0, items, onMove }) {
    this.items = items;
    this.index = initial;
    this.onMove = onMove;
    this.texts = [];

    this.selector = scene.add.image(selectorX, items[initial].y, selectorKey);

    items.forEach((item, i) => {
      const text = scene.add
        .text(item.x, item.y, item.label, { fontFamily: FONT_FAMILY, fontSize: '20px', color })
        .setInteractive();
      this.texts.push(text);
      text.on('pointerover', () => this.select(i));
      text.on('pointerdown', () => item.onSelect?.());
    });

    const { keyboard } = scene.input;
    this.keys = {
      up: keyboard.addKey(KeyCodes.UP),
      down: keyboard.addKey(KeyCodes.DOWN),
      space: keyboard.addKey(KeyCodes.SPACE),
      enter: keyboard.addKey(KeyCodes.ENTER),
    };
  }

  setLabel(index, label) {
    this.texts[index].setText(label);
  }

  select(index) {
    const moved = index !== this.index;
    this.index = index;
    this.selector.y = this.items[index].y;
    if (moved) this.onMove?.(index);
  }

  update() {
    const last = this.items.length - 1;
    if (JustDown(this.keys.down)) {
      this.select(this.index >= last ? 0 : this.index + 1);
    } else if (JustDown(this.keys.up)) {
      this.select(this.index <= 0 ? last : this.index - 1);
    } else if (JustDown(this.keys.space) || JustDown(this.keys.enter)) {
      this.items[this.index].onSelect?.();
    }
  }
}
