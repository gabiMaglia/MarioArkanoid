import { GAME_HEIGHT, GAME_WIDTH } from '../../config/constants.js';

const BULLET_SPEED = 100;
const OFFSCREEN_MARGIN = 80;

// Canon decorativo + una bala reutilizable (pool de 1). La bala es solida, rebota la pelota
// y cae si la pelota la golpea. Al salir de pantalla vuelve a disparar.
export default class BulletCannon {
  constructor(scene, { x, y, direction }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.direction = direction;

    scene.add.image(x, y, 'cannon').setFlipX(direction < 0).setScale(0.8).setDepth(100).setAlpha(0.98);

    this.bullets = scene.physics.add.group({ defaultKey: 'bullet', maxSize: 1, immovable: true });
    this.fire();
  }

  attach(ball) {
    // Un solo collider de grupo, no uno por bala.
    this.scene.physics.add.collider(ball, this.bullets, (_ball, bullet) => {
      bullet.body.setGravityY(100);
      ball.bounceOffWall();
    });
  }

  fire() {
    const bullet = this.bullets.get(this.x, this.y);
    if (!bullet) return;
    bullet.enableBody(true, this.x, this.y, true, true);
    bullet.setScale(0.1).setFlipX(this.direction > 0).setImmovable(true);
    bullet.body.setGravityY(0);
    bullet.setVelocity(this.direction * BULLET_SPEED, 0);
  }

  update() {
    const bullet = this.bullets.getFirstAlive();
    if (!bullet) {
      this.fire();
      return;
    }
    const gone =
      bullet.x < -OFFSCREEN_MARGIN || bullet.x > GAME_WIDTH + OFFSCREEN_MARGIN || bullet.y > GAME_HEIGHT - 20;
    if (gone) {
      bullet.disableBody(true, true);
      this.fire();
    }
  }
}
