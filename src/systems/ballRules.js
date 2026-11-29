import { enforceMinAngle } from './antiStall.js';

const setLength = ({ vx, vy }, speed) => {
  const m = Math.hypot(vx, vy);
  return m > 0 ? { vx: (vx / m) * speed, vy: (vy / m) * speed } : { vx: 0, vy: 0 };
};

/**
 * Velocidad de la pelota tras un golpe que NO es la paleta.
 * kind 'contact' (ladrillo): reinicia el detector de trabas.
 * kind 'wall' (pared/obstaculo): lo alimenta y puede devolver un empujon.
 * Siempre vuelve a la rapidez `speed` (la fisica de Arcade no la garantiza).
 */
export function reshapeAfterHit(v, speed, stall, kind) {
  let out = enforceMinAngle(v);
  if (kind === 'contact') {
    stall.onContact();
  } else {
    out = stall.onBounce(out) ?? out;
  }
  return setLength(out, speed);
}
