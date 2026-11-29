import { test } from 'node:test';
import assert from 'node:assert/strict';
import { warmBatchShaders } from '../src/systems/shaderWarmup.js';

// Nodo falso con la misma forma que BatchHandlerQuad de Phaser 4.2.1.
function fakeNode(maxTexturesPerBatch) {
  const calls = [];
  let count = 0;
  return {
    calls,
    maxTexturesPerBatch,
    finalizeTextureCount: (n) => { count = n; },
    programManager: { getCurrentProgramSuite: () => { calls.push(count); return {}; } },
  };
}

const rendererWith = (node) => ({ renderNodes: { getNode: (name) => (name === 'BatchHandlerQuad' ? node : undefined) } });

test('compila una variante del shader por cada cantidad de texturas posible del lote', () => {
  const node = fakeNode(16);
  assert.equal(warmBatchShaders(rendererWith(node)), 16);
  assert.deepEqual(node.calls, Array.from({ length: 16 }, (_, i) => i + 1));
});

test('en movil (1 textura por lote) compila solo esa variante', () => {
  const node = fakeNode(1);
  assert.equal(warmBatchShaders(rendererWith(node)), 1);
  assert.deepEqual(node.calls, [1]);
});

test('con el renderer Canvas no hace nada', () => {
  assert.equal(warmBatchShaders({}), 0);
  assert.equal(warmBatchShaders(null), 0);
});

test('si el warmup falla (p. ej. contexto GL perdido) no lanza: el juego sigue hacia el menu', () => {
  const node = fakeNode(16);
  node.programManager.getCurrentProgramSuite = () => { throw new Error('GL context lost'); };
  assert.doesNotThrow(() => warmBatchShaders(rendererWith(node)));
  assert.equal(warmBatchShaders(rendererWith(node)), 0);
});
