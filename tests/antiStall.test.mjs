import test from 'node:test';
import assert from 'node:assert/strict';
import { enforceMinAngle, createStallDetector } from '../src/systems/antiStall.js';

const deg = ({ vx, vy }) => (Math.atan2(Math.abs(vy), Math.abs(vx)) * 180) / Math.PI;
const mag = ({ vx, vy }) => Math.hypot(vx, vy);

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('fixes a nearly horizontal vector, keeping signs and modulus', () => {
  const v = enforceMinAngle({ vx: -500, vy: 5 });
  assert.ok(Math.abs(deg(v) - 15) < 1e-9);
  assert.ok(v.vx < 0 && v.vy > 0);
  assert.ok(Math.abs(mag(v) - Math.hypot(500, 5)) < 1e-9);
});

test('fixes a nearly vertical vector', () => {
  const v = enforceMinAngle({ vx: 3, vy: -500 });
  assert.ok(Math.abs(deg(v) - 75) < 1e-9);
  assert.ok(v.vx > 0 && v.vy < 0);
});

test('leaves a good vector untouched (within rounding)', () => {
  const v = enforceMinAngle({ vx: 300, vy: -400 });
  assert.ok(Math.abs(v.vx - 300) < 1e-9 && Math.abs(v.vy + 400) < 1e-9);
});

test('zero vector and custom minDeg', () => {
  assert.deepEqual(enforceMinAngle({ vx: 0, vy: 0 }), { vx: 0, vy: 0 });
  assert.ok(Math.abs(deg(enforceMinAngle({ vx: 100, vy: 1 }, 30)) - 30) < 1e-9);
});

test('property: 1000 seeded vectors respect min angle and keep modulus', () => {
  const r = rng(42);
  for (let i = 0; i < 1000; i++) {
    const v = { vx: (r() * 2 - 1) * 700, vy: (r() * 2 - 1) * 700 };
    if (mag(v) < 1) continue;
    const o = enforceMinAngle(v);
    assert.ok(deg(o) >= 15 - 1e-9 && deg(o) <= 75 + 1e-9);
    assert.ok(Math.abs(mag(o) - mag(v)) <= 1e-9 * Math.max(1, mag(v)));
  }
});

test('detector fires only after more than maxRepeats bounces', () => {
  const d = createStallDetector({ maxRepeats: 3 });
  const v = { vx: 400, vy: -300 };
  assert.equal(d.onBounce(v), null);
  assert.equal(d.onBounce(v), null);
  assert.equal(d.onBounce(v), null);
  const n = d.onBounce(v);
  assert.ok(n);
  assert.ok(Math.abs(mag(n) - 500) < 1e-9);
  assert.notDeepEqual(n, v);
  assert.equal(d.count, 0);
});

test('paddle/brick contact resets the counter', () => {
  const d = createStallDetector({ maxRepeats: 2 });
  const v = { vx: 400, vy: -300 };
  for (let i = 0; i < 10; i++) {
    assert.equal(d.onBounce(v), null);
    d.onContact();
  }
});

test('minDeg is clamped to [0, 45]', () => {
  assert.ok(Math.abs(deg(enforceMinAngle({ vx: 100, vy: 1 }, 80)) - 45) < 1e-9);
  const v = { vx: 300, vy: -400 };
  const o = enforceMinAngle(v, -5);
  assert.ok(Math.abs(o.vx - 300) < 1e-9 && Math.abs(o.vy + 400) < 1e-9);
});

test('non-finite input: zero vector for bad vector, untouched for bad minDeg', () => {
  assert.deepEqual(enforceMinAngle({ vx: NaN, vy: 5 }), { vx: 0, vy: 0 });
  assert.deepEqual(enforceMinAngle({ vx: 1, vy: Infinity }), { vx: 0, vy: 0 });
  assert.deepEqual(enforceMinAngle({ vx: 100, vy: 1 }, NaN), { vx: 100, vy: 1 });
});

test('detector nudge keeps the 15 degree minimum and alternates direction', () => {
  const d = createStallDetector({ maxRepeats: 1 });
  const v = { vx: 400, vy: -300 };
  const crosses = [];
  for (let i = 0; i < 4; i++) {
    d.onBounce(v);
    const n = d.onBounce(v);
    assert.ok(n);
    assert.ok(deg(n) >= 15 - 1e-9 && deg(n) <= 75 + 1e-9);
    assert.ok(Math.abs(mag(n) - 500) < 1e-9);
    crosses.push(Math.sign(v.vx * n.vy - v.vy * n.vx));
  }
  assert.deepEqual(crosses, [-1, 1, -1, 1]);
});

test('detector nudge across an axis still respects the minimum', () => {
  const d = createStallDetector({ maxRepeats: 0 });
  for (const v of [{ vx: 500, vy: -10 }, { vx: 3, vy: 500 }, { vx: -500, vy: 2 }]) {
    const n = d.onBounce(v);
    assert.ok(deg(n) >= 15 - 1e-9 && deg(n) <= 75 + 1e-9);
  }
});
