// Tipos de ladrillo. `framed`: spritesheet donde el frame mostrado es hp - 1 (se agrieta al golpearlo).
// `shard`: textura de las esquirlas al romperse.
export const BRICK_TYPES = {
  1: { texture: 'brick1', hp: 1, points: 10, shard: 'brick1' },
  2: { texture: 'brick2', hp: 1, points: 10, shard: 'brick2' },
  3: { texture: 'brick3', framed: true, hp: 2, points: 30, shard: 'brick3Shard' },
  4: { texture: 'brick4', framed: true, hp: 3, points: 40, shard: 'brick4Shard' },
};

// Celda vacia en las filas de un nivel.
export const EMPTY_CELL = '.';
