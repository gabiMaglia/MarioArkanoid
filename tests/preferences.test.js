import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PREFS, PREFS_KEY, Preferences, parsePrefs } from '../src/systems/preferences.js';
import { GameState } from '../src/systems/GameState.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => void (data[k] = String(v)),
    removeItem: (k) => void delete data[k],
  };
}
const fakeStore = () => {
  const m = new Map();
  return { get: (k) => m.get(k), set: (k, v) => void m.set(k, v) };
};

test('sin nada guardado: musica y efectos encendidos', () => {
  assert.deepEqual(new Preferences(fakeStorage()).read(), DEFAULT_PREFS);
  assert.deepEqual(new Preferences(null).read(), DEFAULT_PREFS);
});

test('persiste y se relee en otra instancia', () => {
  const storage = fakeStorage();
  new Preferences(storage).set('music', false);
  assert.deepEqual(new Preferences(storage).read(), { music: false, sfx: true });
});

test('entradas corruptas caen a los defaults', () => {
  for (const raw of ['{no json', 'null', '42', '"x"', '[]', '']) {
    assert.deepEqual(parsePrefs(raw), DEFAULT_PREFS, raw);
  }
});

test('campos con tipo equivocado se ignoran uno por uno', () => {
  assert.deepEqual(parsePrefs('{"music":"no","sfx":false}'), { music: true, sfx: false });
});

test('claves o valores invalidos no se escriben', () => {
  const storage = fakeStorage();
  const p = new Preferences(storage);
  p.set('volume', true);
  p.set('music', 'off');
  assert.equal(PREFS_KEY in storage.data, false);
});

test('storage que lanza no rompe lectura ni escritura', () => {
  const boom = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
  const p = new Preferences(boom);
  assert.deepEqual(p.read(), DEFAULT_PREFS);
  assert.doesNotThrow(() => p.set('sfx', false));
});

test('GameState expone las preferencias y borra el record', () => {
  const storage = fakeStorage();
  const s = new GameState(fakeStore(), storage);
  assert.equal(s.musicOn, true);
  s.setMusic(false);
  s.setSfx(false);
  assert.deepEqual([s.musicOn, s.sfxOn], [false, false]);
  s.commitHighScore(900);
  assert.equal(s.highScore, 900);
  s.clearHighScore();
  assert.equal(s.highScore, 0);
});
