import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/systems/GameState.js';

// Doble minimo del registry de Phaser (get/set).
function fakeStore() {
  const data = new Map();
  return { get: (k) => data.get(k), set: (k, v) => void data.set(k, v) };
}

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => void (data[k] = String(v)),
  };
}

const make = (storage = fakeStorage()) => new GameState(fakeStore(), storage);

test('reset deja score 0, 3 vidas, nivel 1', () => {
  const s = make();
  s.reset();
  assert.deepEqual([s.score, s.lives, s.level], [0, 3, 1]);
});

test('el puntaje nunca baja de 0 ni acepta negativos', () => {
  const s = make();
  s.reset();
  s.addScore(-50);
  assert.equal(s.score, 0);
  s.addScore(100);
  s.penalize(500);
  assert.equal(s.score, 0);
});

test('vida extra: una sola vez por umbral de 400', () => {
  const s = make();
  s.reset();
  assert.equal(s.addScore(399), 0);
  assert.equal(s.lives, 3);
  assert.equal(s.addScore(1), 1);
  assert.equal(s.lives, 4);
  assert.equal(s.addScore(100), 0);
  assert.equal(s.lives, 4);
});

test('un salto grande cruza varios umbrales y da una vida por cada uno', () => {
  const s = make();
  s.reset();
  assert.equal(s.addScore(1000), 2);
  assert.equal(s.lives, 5);
});

test('las vidas por puntaje respetan el tope LIVES_MAX (5)', () => {
  const s = make();
  s.reset();
  s.addScore(2000); // 5 umbrales: sin tope serian 8 vidas
  assert.equal(s.lives, 5);
});

test('reintentar desde Game Over no regala vidas por umbrales ya cobrados', () => {
  const s = make();
  s.reset();
  s.addScore(800);
  assert.equal(s.lives, 5);
  s.restartLevel();
  assert.equal(s.lives, 3);
  assert.equal(s.score, 300);
  s.addScore(500); // 800 otra vez: umbrales de 400 y 800 ya cobrados
  assert.equal(s.lives, 3);
  s.addScore(400); // 1200: umbral nuevo
  assert.equal(s.lives, 4);
});

test('reintentar con menos de 500 puntos deja 0, no negativo', () => {
  const s = make();
  s.reset();
  s.addScore(120);
  s.restartLevel();
  assert.equal(s.score, 0);
});

test('loseLife no baja de 0', () => {
  const s = make();
  s.reset();
  s.loseLife();
  s.loseLife();
  s.loseLife();
  assert.equal(s.loseLife(), 0);
  assert.equal(s.lives, 0);
});

test('el record se guarda solo si se supera', () => {
  const storage = fakeStorage({ 'marioark.highscore': '200' });
  const s = make(storage);
  assert.equal(s.highScore, 200);
  assert.equal(s.commitHighScore(150), false);
  assert.equal(s.commitHighScore(300), true);
  assert.equal(s.highScore, 300);
  assert.equal(storage.getItem('marioark.highscore'), '300');
});

test('si localStorage lanza, el juego sigue funcionando', () => {
  const broken = {
    getItem: () => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('blocked');
    },
  };
  const s = make(broken);
  assert.equal(s.highScore, 0);
  assert.doesNotThrow(() => s.commitHighScore(50));
});

test('un record corrupto en el storage se ignora', () => {
  assert.equal(make(fakeStorage({ 'marioark.highscore': 'abc' })).highScore, 0);
  assert.equal(make(fakeStorage({ 'marioark.highscore': '-9' })).highScore, 0);
});

test('paddleWidthMul: por defecto 1, se guarda en el registry y reset lo normaliza', () => {
  const s = make();
  assert.equal(s.paddleWidthMul, 1);
  s.setPaddleWidthMul(1.5);
  assert.equal(s.paddleWidthMul, 1.5);
  s.reset();
  assert.equal(s.paddleWidthMul, 1);
});

test('setLives acota entre 0 y el maximo recibido', () => {
  const s = make();
  s.reset();
  s.setLives(4);
  assert.equal(s.lives, 4);
  s.setLives(-2);
  assert.equal(s.lives, 0);
});

test('asPowerUpState: lectura/escritura sobre el registry; el puntaje pasa por addScore (vida extra incluida)', () => {
  const s = make();
  s.reset();
  const state = s.asPowerUpState();
  state.score += 50;
  assert.equal(s.score, 50);
  state.score += 400; // cruza el umbral de vida extra
  assert.equal(s.lives, 4);
  state.lives = 5;
  assert.equal(s.lives, 5);
  state.paddleWidthMul = 1.5;
  assert.equal(s.paddleWidthMul, 1.5);
});
