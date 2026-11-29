import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextMode, onTap, dprFactor } from '../src/platform/pauseLogic.js';
import { resolutionConfig } from '../src/platform/resolution.js';

test('vertical o pestaña oculta pausan', () => {
  assert.equal(nextMode('playing', { portrait: true, hidden: false }), 'paused');
  assert.equal(nextMode('playing', { portrait: false, hidden: true }), 'paused');
});

test('al despejarse la causa espera un tap, no reanuda solo', () => {
  assert.equal(nextMode('paused', { portrait: false, hidden: false }), 'awaiting-tap');
});

test('sigue pausado si queda alguna causa', () => {
  assert.equal(nextMode('paused', { portrait: true, hidden: false }), 'paused');
  assert.equal(nextMode('awaiting-tap', { portrait: false, hidden: true }), 'paused');
});

test('jugando en horizontal no cambia', () => {
  assert.equal(nextMode('playing', { portrait: false, hidden: false }), 'playing');
});

test('solo el tap reanuda', () => {
  assert.equal(onTap('awaiting-tap'), 'playing');
  assert.equal(onTap('paused'), 'paused');
  assert.equal(onTap('playing'), 'playing');
});

test('dprFactor topa en 2 y tolera basura', () => {
  assert.equal(dprFactor(1), 1);
  assert.equal(dprFactor(1.5), 2);
  assert.equal(dprFactor(3), 2);
  assert.equal(dprFactor(undefined), 1);
  assert.equal(dprFactor(0.5), 1);
});

test('resolutionConfig escala el buffer 800x600 por el factor', () => {
  assert.deepEqual(resolutionConfig(1), { width: 800, height: 600 });
  assert.deepEqual(resolutionConfig(3), { width: 1600, height: 1200 });
});
