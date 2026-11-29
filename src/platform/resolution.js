import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';
import { dprFactor } from './pauseLogic.js';

// Phaser 4 no tiene `resolution` a nivel de juego: la nitidez se logra con un
// buffer más grande (width/height * factor) y cámaras con setZoom(factor).
export function resolutionFactor(dpr = globalThis.devicePixelRatio) {
  return dprFactor(dpr);
}

export function resolutionConfig(dpr) {
  const f = resolutionFactor(dpr);
  return { width: GAME_WIDTH * f, height: GAME_HEIGHT * f };
}
