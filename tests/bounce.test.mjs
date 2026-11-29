import test from 'node:test';
import assert from 'node:assert/strict';
import { paddleBounce } from '../src/systems/bounce.js';

const P = { paddleX: 400, paddleWidth: 150, speed: 500 };
const hit = (dx, extra = {}) => paddleBounce({ ...P, hitX: P.paddleX + dx, ...extra });

// mulberry32: deterministic PRNG so the property test is reproducible
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('center hit goes straight up', () => {
  const v = hit(0);
  assert.equal(v.vx, 0);
  assert.equal(v.vy, -500);
});

test('edge hit reaches exactly the max angle', () => {
  const v = hit(75);
  const deg = (Math.atan2(Math.abs(v.vx), -v.vy) * 180) / Math.PI;
  assert.ok(Math.abs(deg - 60) < 1e-9);
  assert.ok(v.vx > 0);
});

test('hits outside the paddle are clamped', () => {
  assert.deepEqual(hit(1000), hit(75));
  assert.deepEqual(hit(-1000), hit(-75));
});

test('custom maxAngleDeg is respected', () => {
  const v = hit(75, { maxAngleDeg: 45 });
  assert.ok(Math.abs(v.vx - 500 * Math.SQRT1_2) < 1e-9);
});

test('property: 1000 seeded inputs keep symmetry, |v|, angle and upward vy', () => {
  const r = rng(20261129);
  for (let i = 0; i < 1000; i++) {
    const w = 20 + r() * 300;
    const speed = 50 + r() * 900;
    const d = (r() * 3 - 1.5) * w; // includes out-of-paddle hits
    // paddleX = 0 keeps +-d exact in floating point
    const args = { paddleX: 0, paddleWidth: w, speed };
    const a = paddleBounce({ ...args, hitX: d });
    const b = paddleBounce({ ...args, hitX: -d });
    assert.equal(a.vx, -b.vx);
    assert.equal(a.vy, b.vy);
    assert.ok(Math.abs(Math.hypot(a.vx, a.vy) - speed) <= 1e-9);
    assert.ok(a.vy < 0);
    const deg = (Math.atan2(Math.abs(a.vx), -a.vy) * 180) / Math.PI;
    assert.ok(deg <= 60 + 1e-9);
  }
});

test('non-finite hitX/paddleX/maxAngleDeg give a vertical bounce with |speed|', () => {
  for (const bad of [{ hitX: NaN }, { hitX: Infinity }, { paddleX: NaN }, { paddleX: -Infinity }, { maxAngleDeg: NaN }, { maxAngleDeg: Infinity }]) {
    assert.deepEqual(hit(10, bad), { vx: 0, vy: -500 });
  }
});

test('negative speed is treated as |speed|', () => {
  assert.deepEqual(hit(0, { speed: -300 }), { vx: 0, vy: -300 });
});

test('maxAngleDeg is clamped to [1, 85]', () => {
  const deg = (v) => (Math.atan2(Math.abs(v.vx), -v.vy) * 180) / Math.PI;
  assert.ok(Math.abs(deg(hit(75, { maxAngleDeg: 200 })) - 85) < 1e-9);
  assert.ok(Math.abs(deg(hit(75, { maxAngleDeg: 0 })) - 1) < 1e-9);
  assert.ok(Math.abs(deg(hit(75, { maxAngleDeg: -10 })) - 1) < 1e-9);
});

test('property: symmetry around a non-zero paddleX (t-level, not float-exact in x)', () => {
  const r = rng(7);
  for (let i = 0; i < 1000; i++) {
    const w = 20 + r() * 300;
    const px = (r() * 2 - 1) * 1000;
    const d = (r() * 3 - 1.5) * w;
    const a = paddleBounce({ paddleX: px, paddleWidth: w, speed: 500, hitX: px + d });
    const b = paddleBounce({ paddleX: px, paddleWidth: w, speed: 500, hitX: px - d });
    // hitX - paddleX rounds, so allow ulp-level error; |v| and vy<0 stay strict
    assert.ok(Math.abs(a.vx + b.vx) < 1e-9);
    assert.ok(Math.abs(a.vy - b.vy) < 1e-9);
    assert.ok(Math.abs(Math.hypot(a.vx, a.vy) - 500) <= 1e-9);
    assert.ok(a.vy < 0);
  }
});
