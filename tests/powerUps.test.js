import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  POWERUP_DEFS,
  LIVES_MAX,
  COIN_POINTS,
  rollDrop,
  createPowerUpManager,
} from '../src/systems/powerUps.js';
import { POWERUPS } from '../src/config/constants.js';

// PRNG determinista (mulberry32) para fijar la distribucion.
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setup() {
  const state = { lives: 3, score: 0, paddleWidthMul: 1 };
  const clock = { t: 1000 };
  const mgr = createPowerUpManager({ state, now: () => clock.t });
  return { state, clock, mgr };
}

test('bigUp aplica x1.5 y revierte al vencer los 10 s', () => {
  const { state, clock, mgr } = setup();
  mgr.collect('bigUp');
  assert.equal(state.paddleWidthMul, 1.5);
  clock.t += 9999;
  mgr.tick(clock.t);
  assert.equal(state.paddleWidthMul, 1.5);
  clock.t += 1;
  mgr.tick(clock.t);
  assert.equal(state.paddleWidthMul, 1);
  assert.deepEqual(mgr.active(), []);
});

test('bigUp no apila: renueva el timer', () => {
  const { state, clock, mgr } = setup();
  mgr.collect('bigUp');
  clock.t += 6000;
  mgr.collect('bigUp');
  assert.equal(state.paddleWidthMul, 1.5);
  assert.equal(mgr.active().length, 1);
  clock.t += 6000; // 12 s desde el primero, 6 s desde el segundo
  mgr.tick(clock.t);
  assert.equal(state.paddleWidthMul, 1.5);
  clock.t += 4000;
  mgr.tick(clock.t);
  assert.equal(state.paddleWidthMul, 1);
});

test('oneUp suma vida con tope', () => {
  const { state, mgr } = setup();
  for (let i = 0; i < 10; i++) mgr.collect('oneUp');
  assert.equal(state.lives, LIVES_MAX);
  assert.equal(LIVES_MAX, 5);
  assert.deepEqual(mgr.active(), []);
});

test('oneUp nunca resta vidas si ya se supera el tope', () => {
  const { state, mgr } = setup();
  state.lives = LIVES_MAX + 1;
  mgr.collect('oneUp');
  assert.equal(state.lives, LIVES_MAX + 1);
});

test('coin suma puntos', () => {
  const { state, mgr } = setup();
  mgr.collect('coin');
  assert.equal(state.score, COIN_POINTS);
});

test('collect de id desconocido lanza', () => {
  const { mgr } = setup();
  assert.throws(() => mgr.collect('nope'));
});

test('rollDrop: sin drop si el rng supera dropChance', () => {
  assert.equal(rollDrop(() => 0.9, { dropChance: 0.3 }), null);
  assert.equal(rollDrop(() => 0, { dropChance: 0 }), null);
});

test('rollDrop: distribucion con semilla fija', () => {
  const rng = seeded(42);
  const counts = { coin: 0, bigUp: 0, oneUp: 0, none: 0 };
  const N = 10000;
  for (let i = 0; i < N; i++) counts[rollDrop(rng, { dropChance: 0.4 }) ?? 'none']++;
  assert.deepEqual(counts, { coin: 2382, bigUp: 979, oneUp: 621, none: 6018 });
  const total = Object.values(POWERUP_DEFS).reduce((s, d) => s + d.dropWeight, 0);
  assert.equal(total, 100);
});

test('reset revierte efectos activos y limpia', () => {
  const { state, mgr } = setup();
  mgr.collect('bigUp');
  mgr.reset();
  assert.equal(state.paddleWidthMul, 1);
  assert.deepEqual(mgr.active(), []);
});

test('ritmo de drops del juego: 1 de cada 4 ladrillos, pesos 60/25/15', () => {
  assert.equal(POWERUPS.DROP_CHANCE, 0.25);
  assert.deepEqual(
    Object.fromEntries(Object.entries(POWERUP_DEFS).map(([id, d]) => [id, d.dropWeight])),
    { coin: 60, bigUp: 25, oneUp: 15 },
  );
  const rng = seeded(7);
  let drops = 0;
  const N = 20000;
  for (let i = 0; i < N; i++) if (rollDrop(rng, { dropChance: POWERUPS.DROP_CHANCE })) drops++;
  assert.ok(Math.abs(drops / N - 0.25) < 0.01, `tasa ${drops / N}`);
});
