import Phaser from 'phaser';

// Prueba de humo de Phaser 4.2.1 (T-009): se reemplaza por las escenas reales en T-011.
class SmokeScene extends Phaser.Scene {
  constructor() {
    super('SmokeScene');
  }

  preload() {
    this.load.setPath('assets/');
    this.load.font('mario', 'fonts/SuperMario256.ttf', 'truetype');
    this.load.image('brick1', 'images/bricks/brick1.png');
    this.load.spritesheet('fireball', 'images/levelScenes/level1/fireball.png', {
      frameWidth: 18,
      frameHeight: 20,
    });
    this.load.audio('coin', 'sounds/coin.mp3');
  }

  create() {
    this.add.text(20, 20, 'Phaser ' + Phaser.VERSION, { fontFamily: 'mario', fontSize: '20px' });
    this.anims.create({
      key: 'spin',
      frames: this.anims.generateFrameNumbers('fireball'),
      frameRate: 35,
      repeat: -1,
      yoyo: true,
    });
    const ball = this.physics.add.sprite(400, 300, 'fireball').setBounce(1).setCollideWorldBounds(true);
    ball.play('spin');
    ball.setVelocity(120, -300);
    const bricks = this.physics.add.staticGroup();
    bricks.create(400, 100, 'brick1');
    this.emitter = this.add.particles(0, 0, 'brick1', {
      scale: 0.2,
      lifespan: 900,
      speed: 100,
      gravityY: 300,
      emitting: false,
    });
    this.physics.add.collider(ball, bricks, (_b, brick) => {
      this.emitter.explode(5, brick.x, brick.y);
      this.sound.play('coin', { volume: 0.1 });
    });
    window.__smoke = { ball, scene: this };
  }
}

window.__game = new Phaser.Game({
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'container',
  physics: { default: 'arcade' },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [SmokeScene],
});
