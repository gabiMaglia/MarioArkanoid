// Lógica pura de plataforma: sin DOM, testeable con node:test.
// (El estado de pausa vive en systems/pauseState.js.)

// Factor de nitidez: DPR redondeado hacia arriba, entre 1 y 2.
export function dprFactor(dpr) {
  const n = Number(dpr);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(2, Math.ceil(n));
}
