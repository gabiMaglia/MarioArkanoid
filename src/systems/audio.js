import { GameState } from './GameState.js';

/** Efecto de sonido que respeta la preferencia de Efectos. */
export function playSfx(scene, key, config) {
  if (!new GameState(scene.registry).sfxOn) return;
  scene.sound.play(key, config);
}
