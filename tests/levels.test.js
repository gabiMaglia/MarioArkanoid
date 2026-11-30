import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/data/levels.js';
import { BRICK_TYPES, EMPTY_CELL } from '../src/data/bricks.js';
import { OBSTACLE_TYPES } from '../src/data/obstacleTypes.js';
import { IMAGES, SPRITESHEETS } from '../src/config/assets.js';

const textureKeys = new Set([...Object.keys(IMAGES), ...Object.keys(SPRITESHEETS)]);
const obstacleTypes = new Set(Object.values(OBSTACLE_TYPES));

test('hay 3 niveles y el nivel 3 tiene 4 filas de 10 ladrillos', () => {
  assert.equal(LEVELS.length, 3);
  assert.equal(LEVELS[2].rows.length, 4);
  for (const row of LEVELS[2].rows) assert.equal([...row].filter((c) => c !== EMPTY_CELL).length, 10);
});

test('cada nivel usa solo ladrillos, texturas y obstaculos que existen', () => {
  for (const [i, level] of LEVELS.entries()) {
    const where = `nivel ${i + 1}`;
    assert.ok(textureKeys.has(level.background.key), `${where}: fondo`);
    assert.ok(textureKeys.has(level.paddle.key), `${where}: paleta`);
    for (const row of level.rows) {
      for (const code of row) {
        assert.ok(code === EMPTY_CELL || BRICK_TYPES[code], `${where}: ladrillo "${code}"`);
      }
    }
    for (const obstacle of level.obstacles) {
      assert.ok(obstacleTypes.has(obstacle.type), `${where}: obstaculo ${obstacle.type}`);
    }
  }
});

test('los tipos de ladrillo apuntan a texturas del manifiesto', () => {
  for (const [code, type] of Object.entries(BRICK_TYPES)) {
    assert.ok(textureKeys.has(type.texture), `ladrillo ${code}: textura ${type.texture}`);
    assert.ok(textureKeys.has(type.shard), `ladrillo ${code}: esquirla ${type.shard}`);
    assert.ok(type.hp >= 1 && type.points > 0);
  }
});

test('la grilla de cada nivel entra en el area de juego', () => {
  for (const level of LEVELS) {
    const widest = Math.max(...level.rows.map((r) => r.length));
    const BRICK_WIDTH = 59; // el ultimo ladrillo ocupa su ancho, no la celda entera
    const right = level.grid.x + (widest - 1) * level.grid.cellW + BRICK_WIDTH;
    assert.ok(right <= level.bounds.x + level.bounds.width);
  }
});

test('cada nivel tiene musica de fondo registrada en AUDIO', async () => {
  const { AUDIO } = await import('../src/config/assets.js');
  for (const level of LEVELS) assert.ok(AUDIO[level.music], `falta AUDIO.${level.music}`);
  assert.equal(new Set(LEVELS.map((l) => l.music)).size, LEVELS.length);
});
