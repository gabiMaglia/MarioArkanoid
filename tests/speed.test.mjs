import test from 'node:test';
import assert from 'node:assert/strict';
import { speedFor } from '../src/systems/speed.js';

const cfg = { base: 420, perBrick: 2, perLevel: 20, cap: 620 };

test('starts at base on level 1 with no bricks', () => {
  assert.equal(speedFor({ ...cfg, bricksBroken: 0, level: 1 }), 420);
});

test('grows with bricks and levels', () => {
  assert.equal(speedFor({ ...cfg, bricksBroken: 10, level: 1 }), 440);
  assert.equal(speedFor({ ...cfg, bricksBroken: 0, level: 3 }), 460);
  assert.equal(speedFor({ ...cfg, bricksBroken: 10, level: 3 }), 480);
});

test('never exceeds the cap', () => {
  assert.equal(speedFor({ ...cfg, bricksBroken: 10000, level: 50 }), 620);
});

test('is monotonic non-decreasing in bricks and level', () => {
  let prev = 0;
  for (let b = 0; b < 300; b++) {
    const s = speedFor({ ...cfg, bricksBroken: b, level: 2 });
    assert.ok(s >= prev && s <= 620);
    prev = s;
  }
});

test('ignores negative inputs', () => {
  assert.equal(speedFor({ ...cfg, bricksBroken: -5, level: 0 }), 420);
});

test('non-finite inputs count as 0', () => {
  assert.equal(speedFor({ ...cfg, bricksBroken: NaN, level: Infinity }), 420);
  assert.equal(speedFor({ base: NaN, perBrick: 2, cap: 620, bricksBroken: 5 }), 10);
  assert.equal(speedFor({ ...cfg, perBrick: NaN, bricksBroken: 10 }), 420);
});

test('cap never goes below 0 and default is uncapped', () => {
  assert.equal(speedFor({ base: 420, cap: -50 }), 0);
  assert.equal(speedFor({ base: 420, cap: NaN }), 420);
  assert.equal(speedFor({ base: 420, perBrick: 1, bricksBroken: 1e6 }), 1000420);
});
