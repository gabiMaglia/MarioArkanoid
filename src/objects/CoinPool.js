import { ANIMS } from '../config/assets.js';
import { COINS } from '../config/constants.js';

// Pool de monedas decorativas: se reutilizan sprites, nunca se crean por frame ni quedan sueltos.
export default class CoinPool {
  constructor(scene) {
    this.scene = scene;
    this.group = scene.add.group({ defaultKey: 'coin', maxSize: COINS.POOL_SIZE });
  }

  /** Devuelve false si el pool esta agotado (no pasa con 260 ms de vida). */
  spawn(x, y) {
    const coin = this.group.get(x, y);
    if (!coin) return false;

    coin.timer?.remove(false);
    coin.setActive(true).setVisible(true).setScale(COINS.SCALE).play(ANIMS.COIN);
    coin.timer = this.scene.time.delayedCall(COINS.LIFETIME_MS, () => this.group.killAndHide(coin));
    return true;
  }
}
