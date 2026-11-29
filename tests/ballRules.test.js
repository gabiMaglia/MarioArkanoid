import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStallDetector } from '../src/systems/antiStall.js';
import { reshapeAfterHit } from '../src/systems/ballRules.js';

const angleDeg = ({ vx, vy }) => (Math.atan2(Math.abs(vy), Math.abs(vx)) * 180) / Math.PI;
const mag = ({ vx, vy }) => Math.hypot(vx, vy);

test('rebote contra pared casi horizontal: sube a >= 15 grados y conserva la rapidez', () => {
  const out = reshapeAfterHit({ vx: 500, vy: 5 }, 450, createStallDetector(), 'wall');
  assert.ok(angleDeg(out) >= 15 - 1e-9);
  assert.ok(Math.abs(mag(out) - 450) < 1e-9);
});

test('la rapidez se reimpone aunque el vector llegue con otro modulo', () => {
  const out = reshapeAfterHit({ vx: 100, vy: -100 }, 420, createStallDetector(), 'contact');
  assert.ok(Math.abs(mag(out) - 420) < 1e-9);
});

test('rebotes de pared sin contacto disparan el empujon; un contacto reinicia la cuenta', () => {
  const stall = createStallDetector({ maxRepeats: 3 });
  const v = { vx: 300, vy: 300 };
  for (let i = 0; i < 3; i++) reshapeAfterHit(v, 400, stall, 'wall');
  assert.equal(stall.count, 3);
  reshapeAfterHit(v, 400, stall, 'contact');
  assert.equal(stall.count, 0);
  for (let i = 0; i < 3; i++) reshapeAfterHit(v, 400, stall, 'wall');
  const nudged = reshapeAfterHit(v, 400, stall, 'wall');
  assert.notDeepEqual(nudged, reshapeAfterHit({ vx: 300, vy: 300 }, 400, createStallDetector(), 'contact'));
  assert.ok(Math.abs(mag(nudged) - 400) < 1e-9);
});

test('velocidad nula no revienta', () => {
  assert.deepEqual(reshapeAfterHit({ vx: 0, vy: 0 }, 400, createStallDetector(), 'wall'), { vx: 0, vy: 0 });
});
