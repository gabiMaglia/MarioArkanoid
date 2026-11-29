import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDIO, FONT, IMAGES, SPRITESHEETS } from '../src/config/assets.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets');

function existsExact(rel) {
  const parts = rel.split('/');
  let dir = ROOT;
  for (const part of parts) {
    if (!readdirSync(dir).includes(part)) return false;
    dir = join(dir, part);
  }
  return true;
}

test('cada asset del manifiesto existe en public/assets con mayusculas exactas', () => {
  const urls = [
    FONT.url,
    ...Object.values(IMAGES),
    ...Object.values(SPRITESHEETS).map((s) => s.url),
    ...Object.values(AUDIO),
  ];
  assert.deepEqual(urls.filter((u) => !existsExact(u)), []);
});

test('las rutas del manifiesto son relativas (sin ../ ni / inicial)', () => {
  const urls = [FONT.url, ...Object.values(IMAGES), ...Object.values(SPRITESHEETS).map((s) => s.url), ...Object.values(AUDIO)];
  assert.deepEqual(urls.filter((u) => u.startsWith('/') || u.includes('..')), []);
});
