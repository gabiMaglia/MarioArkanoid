import { POWERUP_DEFS } from '../systems/powerUps.js';
import { ANIMS } from '../config/assets.js';
import { GAME_HEIGHT } from '../config/constants.js';

const POOL_SIZE = 12;
const FALL_SPEED = 140;
const COIN_SCALE = 0.5; // frame de la moneda 58x75; bigUp/1Up (~48 px) van sin escala

/**
 * Pool de pickups que caen. Se recogen al tocar la paleta y se reciclan
 * al salir por abajo; nunca se destruyen en juego.
 */
export class PowerUpPickups {
  constructor(scene, paddle, onCollect) {
    this.onCollect = onCollect;
    this.group = scene.physics.add.group({ maxSize: POOL_SIZE, allowGravity: false });
    // Un solo overlap para todo el pool (no uno por pickup).
    this.overlap = scene.physics.add.overlap(paddle, this.group, (_paddle, pickup) => {
      if (!pickup.active) return;
      const id = pickup.getData('powerUpId');
      this.recycle(pickup);
      this.onCollect(id);
    });
  }

  spawn(id, x, y) {
    const def = POWERUP_DEFS[id];
    // get() devuelve null con el pool lleno: se descarta el drop.
    const pickup = this.group.get(x, y, def.texture);
    if (!pickup) return null;
    pickup.setTexture(def.texture);
    pickup.enableBody(true, x, y, true, true);
    pickup.setScale(id === 'coin' ? COIN_SCALE : 1);
    if (id === 'coin') pickup.play(ANIMS.COIN);
    else pickup.anims.stop();
    pickup.setData('powerUpId', id);
    pickup.setVelocityY(FALL_SPEED);
    return pickup;
  }

  recycle(pickup) {
    this.group.killAndHide(pickup);
    pickup.body.enable = false;
  }

  /** Llamar desde GameScene.update. */
  update() {
    this.group.getChildren().forEach((pickup) => {
      if (pickup.active && pickup.y > GAME_HEIGHT + pickup.displayHeight) this.recycle(pickup);
    });
  }

  destroy() {
    this.overlap.destroy();
    this.group.destroy(true);
  }
}
