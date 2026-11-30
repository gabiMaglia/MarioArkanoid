// Parametros y throttle de los efectos procedurales (logica pura, sin Web Audio).

export const SFX = {
  // Ladrillo roto: chasquido de ruido filtrado + cuerpo de onda cuadrada que cae de tono.
  brickBreak: { dur: 0.2, noiseHz: [3200, 500], noiseGain: 0.16, toneHz: [420, 90], toneGain: 0.1, wave: 'square' },
  // Golpe sin romper: mas corto, agudo y suave.
  brickHit: { dur: 0.07, noiseHz: [2600, 1200], noiseGain: 0.05, toneHz: [360, 240], toneGain: 0.04, wave: 'square' },
  // Rebotes: blip de triangulo, bajo y corto para no cansar.
  paddle: { dur: 0.06, noiseHz: null, noiseGain: 0, toneHz: [330, 300], toneGain: 0.06, wave: 'triangle' },
  wall: { dur: 0.05, noiseHz: null, noiseGain: 0, toneHz: [250, 230], toneGain: 0.04, wave: 'triangle' },
};

// Maximo de voces simultaneas por efecto (multibola / rafagas).
export const MAX_VOICES = { brickBreak: 3, brickHit: 2, paddle: 2, wall: 2 };

/** Variacion de tono +-6% para que las repeticiones no suenen a metralleta. */
export function jitter(rand = Math.random) {
  return 0.94 + rand() * 0.12;
}

/** Control de polifonia: acquire() devuelve false si ya hay `max` voces vivas. */
export function createVoiceLimiter(max) {
  let ends = [];
  return {
    acquire(now, dur) {
      ends = ends.filter((t) => t > now);
      if (ends.length >= max) return false;
      ends.push(now + dur);
      return true;
    },
  };
}
