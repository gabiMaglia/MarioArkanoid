// Barra de fuego giratoria: obstaculo SOLIDO que rebota la pelota (decision del PO).
// El sprite gira alrededor del pivote de la textura y N cuerpos circulares chicos lo siguen.
const TEXTURE = { width: 135, height: 104, pivotX: 113.5, pivotY: 83.6 };
const SCALE = 0.5;
const FIREBALLS = 7;
// Distancia entre bolas de fuego en la textura (de la primera, en el pivote, a la ultima).
const STEP = { x: -17.29, y: -12.26 };
const BODY_RADIUS = 5;

export default class FireBar {
  constructor(scene, { x, y, angle, spin }) {
    this.scene = scene;
    this.spin = spin;

    this.image = scene.add
      .image(x, y, 'fireBar')
      .setScale(SCALE)
      .setOrigin(TEXTURE.pivotX / TEXTURE.width, TEXTURE.pivotY / TEXTURE.height)
      .setAngle(angle);

    const zones = Array.from({ length: FIREBALLS }, () => scene.add.zone(x, y, BODY_RADIUS * 2, BODY_RADIUS * 2));
    this.bodies = scene.physics.add.group(zones, { immovable: true, allowGravity: false });
    zones.forEach((zone) => {
      zone.body.setCircle(BODY_RADIUS);
      // La config del grupo no se aplica a hijos pasados como array: va explicito.
      zone.body.setImmovable(true);
      zone.body.allowGravity = false;
    });
    this.zones = zones;
    this.syncBodies();
  }

  attach(ball) {
    this.scene.physics.add.collider(ball, this.bodies);
  }

  update(delta) {
    this.image.angle += (this.spin * delta) / 1000;
    this.syncBodies();
  }

  // TODO T-021: calcular estas posiciones con systems/fireBarGeometry.js
  syncBodies() {
    const cos = Math.cos(this.image.rotation);
    const sin = Math.sin(this.image.rotation);
    this.zones.forEach((zone, i) => {
      const lx = STEP.x * i * SCALE;
      const ly = STEP.y * i * SCALE;
      zone.setPosition(this.image.x + lx * cos - ly * sin, this.image.y + lx * sin + ly * cos);
    });
  }
}
