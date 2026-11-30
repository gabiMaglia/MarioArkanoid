import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_VOICES, SFX, createVoiceLimiter, jitter } from '../src/systems/sfxParams.js';

test('el limitador rechaza voces por encima del maximo y libera al terminar', () => {
  const l = createVoiceLimiter(2);
  assert.equal(l.acquire(0, 0.2), true);
  assert.equal(l.acquire(0.01, 0.2), true);
  assert.equal(l.acquire(0.02, 0.2), false);
  assert.equal(l.acquire(0.25, 0.2), true);
});

test('romper ladrillo dura 150-250 ms, mas fuerte que el golpe suave', () => {
  assert.ok(SFX.brickBreak.dur >= 0.15 && SFX.brickBreak.dur <= 0.25);
  assert.ok(SFX.brickHit.dur < SFX.brickBreak.dur);
  assert.ok(SFX.brickHit.noiseGain < SFX.brickBreak.noiseGain);
});

test('los rebotes son suaves (ganancia baja) y todo efecto tiene limite de voces', () => {
  for (const k of ['paddle', 'wall']) assert.ok(SFX[k].toneGain <= 0.06);
  for (const k of Object.keys(SFX)) assert.ok(MAX_VOICES[k] >= 1);
});

test('jitter queda en +-6%', () => {
  assert.equal(jitter(() => 0), 0.94);
  assert.ok(Math.abs(jitter(() => 1) - 1.06) < 1e-9);
});
