import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO } from '../src/config/assets.js';
import { LEVELS } from '../src/data/levels.js';
import { audioToPreload, deferredMusicKeys, musicAction, prefetchKey, shouldStartLoaded } from '../src/systems/musicPlan.js';

test('solo la musica del nivel 1 se precarga; las demas se difieren', () => {
  const keys = audioToPreload(AUDIO, LEVELS).map(([k]) => k);
  assert.ok(keys.includes('level1Music') && keys.includes('menuMusic'));
  assert.ok(keys.includes('coin') && keys.includes('ballLost'));
  for (const k of deferredMusicKeys(LEVELS)) assert.ok(!keys.includes(k), k);
  assert.deepEqual(deferredMusicKeys(LEVELS), ['level2Music', 'level3Music']);
});

test('prefetch: pide la pista del nivel siguiente solo si existe y no esta en cache', () => {
  assert.equal(prefetchKey(LEVELS, 1, () => false), 'level2Music');
  assert.equal(prefetchKey(LEVELS, 1, (k) => k === 'level2Music'), null);
  assert.equal(prefetchKey(LEVELS, LEVELS.length, () => false), null);
});

test('musicAction: sin musica no hace nada; en cache suena; si falta se carga', () => {
  assert.equal(musicAction({ cached: true, musicOn: false }), 'none');
  assert.equal(musicAction({ cached: true, musicOn: true }), 'play');
  assert.equal(musicAction({ cached: false, musicOn: true }), 'load');
});

test('shouldStartLoaded exige escena viva, mismo nivel y musica activa', () => {
  assert.equal(shouldStartLoaded({ alive: true, sameLevel: true, musicOn: true }), true);
  for (const off of ['alive', 'sameLevel', 'musicOn']) {
    assert.equal(shouldStartLoaded({ alive: true, sameLevel: true, musicOn: true, [off]: false }), false);
  }
});
