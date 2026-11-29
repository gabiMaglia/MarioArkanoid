import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

// Existe el archivo con las mayusculas exactas? (readdir devuelve el nombre real en disco)
function existsExact(path) {
  const parent = dirname(path);
  try {
    return readdirSync(parent).includes(path.slice(parent.length + 1));
  } catch {
    return false;
  }
}

test('todos los imports relativos de src/ existen con mayusculas exactas', () => {
  const importRe = /(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;
  const bad = [];
  for (const file of walk(SRC).filter((f) => f.endsWith('.js'))) {
    for (const [, spec] of readFileSync(file, 'utf8').matchAll(importRe)) {
      if (!existsExact(resolve(dirname(file), spec))) bad.push(`${file} -> ${spec}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('ningun import absoluto desde la raiz del dominio', () => {
  const bad = walk(SRC)
    .filter((f) => f.endsWith('.js'))
    .filter((f) => /from\s+['"]\//.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad, []);
});
