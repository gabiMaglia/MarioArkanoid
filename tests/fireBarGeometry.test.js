import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fireBarCircles, reflectOffCircle } from '../src/systems/fireBarGeometry.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const bar = { pivotX: 100, pivotY: 200, length: 80, count: 5, radius: 6 };

test('circulos en 0, 90 y 180 grados', () => {
  const c0 = fireBarCircles({ ...bar, angleRad: 0 });
  assert.equal(c0.length, 5);
  near(c0[0].x, 100); near(c0[0].y, 200);
  near(c0[4].x, 180); near(c0[4].y, 200);
  near(c0[2].x, 140);
  const c90 = fireBarCircles({ ...bar, angleRad: Math.PI / 2 });
  near(c90[4].x, 100); near(c90[4].y, 280);
  const c180 = fireBarCircles({ ...bar, angleRad: Math.PI });
  near(c180[4].x, 20); near(c180[4].y, 200);
  assert.ok(c180.every((c) => c.r === 6));
});

test('reflexion conserva el modulo y revierte la normal', () => {
  const r = reflectOffCircle({ ballX: 0, ballY: -10, vx: 30, vy: 40, cx: 0, cy: 0, r: 8, ballR: 5 });
  assert.equal(r.hit, true);
  near(r.vx, 30); near(r.vy, -40);
  near(Math.hypot(r.vx, r.vy), 50);
});

test('sin solape no hay golpe ni empuje', () => {
  const r = reflectOffCircle({ ballX: 0, ballY: -20, vx: 0, vy: 50, cx: 0, cy: 0, r: 8, ballR: 5 });
  assert.deepEqual(r, { vx: 0, vy: 50, hit: false, pushX: 0, pushY: 0 });
});

test('el empuje deja la pelota fuera del circulo', () => {
  const args = { ballX: 3, ballY: -4, vx: 0, vy: 60, cx: 0, cy: 0, r: 8, ballR: 5 };
  const r = reflectOffCircle(args);
  const d = Math.hypot(args.ballX + r.pushX, args.ballY + r.pushY);
  assert.ok(d >= 13, `dist ${d}`);
});

test('no hay doble rebote en frames consecutivos', () => {
  let s = { ballX: 0, ballY: -10, vx: 0, vy: 60, cx: 0, cy: 0, r: 8, ballR: 5 };
  const first = reflectOffCircle(s);
  assert.equal(first.hit, true);
  s = { ...s, ballX: s.ballX + first.pushX, ballY: s.ballY + first.pushY, vx: first.vx, vy: first.vy };
  const second = reflectOffCircle(s);
  assert.equal(second.hit, false);
  near(second.vy, first.vy);
  // Aun solapada pero ya alejandose: empuja sin reflejar otra vez.
  const overlapping = reflectOffCircle({ ...s, ballY: -12 });
  assert.equal(overlapping.hit, false);
  assert.equal(overlapping.vy, first.vy);
});

test('omega suma la tangencial pero conserva el modulo', () => {
  const base = { ballX: 40, ballY: -3, vx: -30, vy: 40, cx: 40, cy: 0, r: 8, ballR: 5, pivotX: 0, pivotY: 0 };
  const off = reflectOffCircle(base);
  const on = reflectOffCircle({ ...base, omega: 0.3 });
  assert.equal(on.hit, true);
  near(Math.hypot(on.vx, on.vy), 50);
  assert.notEqual(on.vx, off.vx);
});
