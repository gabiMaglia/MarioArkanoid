import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAUSE_REASONS as R, createPauseState, sceneAction } from '../src/systems/pauseState.js';

test('arranca jugando', () => {
  assert.equal(createPauseState().isPaused(), false);
});

test('el usuario pausa y reanuda con toggle', () => {
  const s = createPauseState();
  s.toggleUser();
  assert.equal(s.isPaused(), true);
  assert.deepEqual(s.reasons(), [R.USER]);
  s.toggleUser();
  assert.equal(s.isPaused(), false);
});

test('cada razon se quita por separado; reanuda solo sin ninguna', () => {
  const s = createPauseState();
  s.setPlatform(R.ROTATION, true);
  s.setPlatform(R.HIDDEN, true);
  s.setPlatform(R.ROTATION, false, { inGame: false });
  assert.equal(s.isPaused(), true);
  s.setPlatform(R.HIDDEN, false, { inGame: false });
  assert.equal(s.isPaused(), false);
});

test('pausa de usuario + pestana oculta y vuelta: sigue pausado', () => {
  const s = createPauseState();
  s.toggleUser();
  s.setPlatform(R.HIDDEN, true);
  s.setPlatform(R.HIDDEN, false, { inGame: true });
  assert.equal(s.isPaused(), true);
  assert.deepEqual(s.reasons(), [R.USER]);
});

test('en partida, al despejarse la plataforma queda pausa de usuario (pide toque)', () => {
  const s = createPauseState();
  s.setPlatform(R.ROTATION, true);
  s.setPlatform(R.ROTATION, false, { inGame: true });
  assert.deepEqual(s.reasons(), [R.USER]);
});

test('fuera de partida (menu) despejar la plataforma no deja pausa pendiente', () => {
  const s = createPauseState();
  s.setPlatform(R.ROTATION, true);
  s.setPlatform(R.ROTATION, false, { inGame: false });
  assert.equal(s.isPaused(), false);
});

test('quitar una razon que no estaba no inventa pausa de usuario', () => {
  const s = createPauseState();
  s.setPlatform(R.HIDDEN, false, { inGame: true });
  assert.equal(s.isPaused(), false);
});

test('resumeUser solo quita la razon de usuario', () => {
  const s = createPauseState();
  s.toggleUser();
  s.setPlatform(R.ROTATION, true);
  s.resumeUser();
  assert.deepEqual(s.reasons(), [R.ROTATION]);
  assert.equal(s.isPaused(), true);
});

test('el toggle de usuario no reanuda si queda una razon de plataforma', () => {
  const s = createPauseState();
  s.setPlatform(R.ROTATION, true);
  s.toggleUser(); // agrega USER
  s.toggleUser(); // quita USER
  assert.equal(s.isPaused(), true);
});

test('sceneAction pausa una escena corriendo y reanuda solo si la pausamos', () => {
  assert.equal(sceneAction({ paused: true, running: true, scenePaused: false }), 'pause');
  assert.equal(sceneAction({ paused: true, running: false, scenePaused: true }), null);
  assert.equal(sceneAction({ paused: false, running: false, scenePaused: true }), 'resume');
  assert.equal(sceneAction({ paused: false, running: true, scenePaused: false }), null);
  // Pendiente: la escena todavia no corre (transicion); se aplicara al crearse.
  assert.equal(sceneAction({ paused: true, running: false, scenePaused: false }), null);
});
