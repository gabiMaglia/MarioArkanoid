// Lógica pura de pausa: sin DOM, testeable con node:test.
// modos: 'playing' | 'paused' | 'awaiting-tap'

export function nextMode(mode, { portrait, hidden }) {
  if (portrait || hidden) return 'paused';
  // Se despejó la causa: no reanudamos solos, pedimos un tap.
  if (mode === 'paused') return 'awaiting-tap';
  return mode;
}

export function onTap(mode) {
  return mode === 'awaiting-tap' ? 'playing' : mode;
}

// Factor de nitidez: DPR redondeado hacia arriba, entre 1 y 2.
export function dprFactor(dpr) {
  const n = Number(dpr);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(2, Math.ceil(n));
}
