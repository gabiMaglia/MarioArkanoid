// Nube solida que va y viene entre minX y maxX. `speed` negativa = arranca hacia la izquierda.
export default class MovingCloud {
  constructor(scene, { x, y, minX, maxX, speed }) {
    this.minX = minX;
    this.maxX = maxX;
    this.speed = Math.abs(speed);
    this.dir = Math.sign(speed) || 1;

    this.sprite = scene.physics.add.image(x, y, 'cloud').setScale(0.5).setCollideWorldBounds(true).setImmovable(true);
    this.sprite.setVelocityX(this.dir * this.speed);
    this.scene = scene;
  }

  attach(ball) {
    this.scene.physics.add.collider(ball, this.sprite, () => ball.bounceOffWall());
  }

  update() {
    if (this.sprite.x >= this.maxX) this.dir = -1;
    else if (this.sprite.x <= this.minX) this.dir = 1;
    this.sprite.setVelocityX(this.dir * this.speed);
  }
}
