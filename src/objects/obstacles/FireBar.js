import { fireBarCircles, reflectOffCircle } from '../../systems/fireBarGeometry.js';

// Decision: chequeo MANUAL con reflectOffCircle, sin cuerpos Arcade.
// Un cuerpo Arcade reposicionado a mano cada frame no tiene velocidad propia
// (el motor no ve moverse la barra), y su rebote depende de masa/separacion y
// no conserva la rapidez de la pelota (A-08). Con geometria pura el rebote es
// determinista, de rapidez constante y se testea sin Phaser.
const DEFAULTS = {
  length: 70, // px del pivote a la punta, en pantalla
  count: 5,
  radius: 7,
  degPerSec: 50,
  scale: 0.1,
  pivotU: 566 / 673, // pivote dentro de la textura (valores del sprite viejo)
  pivotV: 418 / 520,
  spriteAngleOffset: 0, // ajuste si la barra de la textura no apunta a +X
  useTangential: true,
  initialAngleRad: 0,
};

export class FireBar {
  constructor(scene, x, y, opts = {}) {
    this.cfg = { ...DEFAULTS, ...opts };
    this.pivot = { x, y };
    this.angle = this.cfg.initialAngleRad;
    this.omega = (this.cfg.degPerSec * Math.PI) / 180;
    this.sprite = scene.add
      .image(x, y, 'fireBar')
      .setOrigin(this.cfg.pivotU, this.cfg.pivotV)
      .setScale(this.cfg.scale);
    this.circles = [];
    this.#sync();
  }

  update(dt) {
    this.angle += this.omega * (dt / 1000);
    this.#sync();
  }

  /** Rebota la pelota contra los circulos; true si hubo rebote en este frame. */
  checkBall(ball) {
    const body = ball.body;
    const ballR = body.halfWidth;
    let bounced = false;
    for (const c of this.circles) {
      const res = reflectOffCircle({
        ballX: body.center.x,
        ballY: body.center.y,
        vx: body.velocity.x,
        vy: body.velocity.y,
        cx: c.x,
        cy: c.y,
        r: c.r,
        ballR,
        omega: this.cfg.useTangential ? this.omega : 0,
        pivotX: this.pivot.x,
        pivotY: this.pivot.y,
      });
      if (res.pushX || res.pushY) ball.setPosition(ball.x + res.pushX, ball.y + res.pushY);
      if (res.hit) {
        body.setVelocity(res.vx, res.vy);
        bounced = true;
      }
    }
    return bounced;
  }

  destroy() {
    this.sprite.destroy();
    this.circles = [];
  }

  #sync() {
    this.sprite.setRotation(this.angle + this.cfg.spriteAngleOffset);
    this.circles = fireBarCircles({
      pivotX: this.pivot.x,
      pivotY: this.pivot.y,
      angleRad: this.angle,
      length: this.cfg.length,
      count: this.cfg.count,
      radius: this.cfg.radius,
    });
  }
}
