import { BRICK_TYPES, EMPTY_CELL } from '../data/bricks.js';

// Todos los ladrillos viven en un unico grupo estatico; el tipo, la vida y el puntaje van en data.
export default class BrickField {
  /** @param {{ grid: { x: number, y: number, cellW: number, cellH: number }, rows: string[] }} level */
  constructor(scene, { grid, rows }) {
    this.scene = scene;
    this.group = scene.physics.add.staticGroup();

    rows.forEach((row, rowIndex) => {
      [...row].forEach((code, colIndex) => {
        if (code === EMPTY_CELL) return;
        const type = BRICK_TYPES[code];
        if (!type) throw new Error(`Tipo de ladrillo desconocido: "${code}"`);
        this.addBrick(type, grid.x + colIndex * grid.cellW, grid.y + rowIndex * grid.cellH);
      });
    });
  }

  // (left, top) es la esquina de la celda; el ladrillo se centra con su tamano real.
  addBrick(type, left, top) {
    const frame = type.framed ? type.hp - 1 : undefined;
    const brick = this.group.create(0, 0, type.texture, frame);
    brick.setPosition(left + brick.displayWidth / 2, top + brick.displayHeight / 2).refreshBody();
    brick.setData({ baseY: brick.y, hp: type.hp, points: type.points, shard: type.shard, framed: !!type.framed });
  }

  get remaining() {
    return this.group.countActive(true);
  }

  /**
   * Aplica un golpe. Devuelve null si el ladrillo sigue en pie, o { x, y, points, shard } si se rompio.
   */
  hit(brick) {
    const hp = brick.getData('hp') - 1;
    brick.setData('hp', hp);

    if (hp > 0) {
      if (brick.getData('framed')) brick.setFrame(hp - 1);
      this.wiggle(brick);
      return null;
    }

    const result = { x: brick.x, y: brick.y, points: brick.getData('points'), shard: brick.getData('shard') };
    brick.disableBody(true, true);
    return result;
  }

  // Siempre vuelve a la altura original, aunque lleguen golpes seguidos.
  wiggle(brick) {
    const baseY = brick.getData('baseY');
    this.scene.tweens.killTweensOf(brick);
    brick.y = baseY;
    this.scene.tweens.add({ targets: brick, y: baseY - 3, duration: 50, yoyo: true });
  }
}
