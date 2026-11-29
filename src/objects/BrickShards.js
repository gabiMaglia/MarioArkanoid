// Un solo emisor por escena; cada rotura cambia la textura y emite una rafaga.
// Con dos roturas de distinto tipo dentro de los 900 ms de vida, las esquirlas vivas toman la ultima textura.
export default class BrickShards {
  constructor(scene) {
    this.emitter = scene.add.particles(0, 0, 'brick1', {
      scale: 0.2,
      lifespan: 900,
      speed: 100,
      gravityY: 300,
      rotate: { min: 0, max: 360 },
      emitting: false,
    });
  }

  burst(texture, x, y) {
    this.emitter.setTexture(texture);
    this.emitter.explode(5, x, y);
  }
}
