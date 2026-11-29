import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dprFactor } from '../src/platform/pauseLogic.js';
import { resolutionConfig } from '../src/platform/resolution.js';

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
