import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const sources = walk(SRC).filter((f) => f.endsWith('.js'));
const filesMatching = (re) =>
  sources.filter((f) => re.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));

test('no quedan console.log de depuracion en src/', () => {
  assert.deepEqual(filesMatching(/console\.log\(/), []);
});

test('localStorage solo se toca en systems/GameState.js', () => {
  assert.deepEqual(filesMatching(/localStorage/), ['src/systems/GameState.js']);
});

test('no hay setTimeout/setInterval: el tiempo va por el reloj de la escena', () => {
  assert.deepEqual(filesMatching(/\bset(Timeout|Interval)\(/), []);
});

test('el codigo viejo (Level1/2/3, BaseLevel, components/) ya no existe', () => {
  for (const gone of ['components', 'scenes', 'index.js', 'phaser.js']) {
    assert.throws(() => statSync(join(ROOT, gone)), { code: 'ENOENT' }, gone);
  }
});
