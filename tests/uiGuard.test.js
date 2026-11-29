import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uiGuard } from '../src/systems/uiGuard.js';

test('consume solo devuelve true para el puntero reclamado y una unica vez', () => {
  assert.equal(uiGuard.consume(0, 0), false);
  uiGuard.claim(0, 0);
  assert.equal(uiGuard.consume(1, 10), false);
  assert.equal(uiGuard.consume(0, 10), true);
  assert.equal(uiGuard.consume(0, 10), false);
});

test('una reclamacion vieja no se traga un toque posterior', () => {
  uiGuard.claim(0, 0);
  assert.equal(uiGuard.consume(0, 5000), false);
});
