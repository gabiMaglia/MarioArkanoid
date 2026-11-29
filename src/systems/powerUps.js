// Power-ups y monedas: logica pura (sin Phaser). El `state` plano se mapea al registry.

export const LIVES_MAX = 5;
export const COIN_POINTS = 50;
export const BIGUP_MULTIPLIER = 1.5;
export const BIGUP_DURATION_MS = 10_000;

export const POWERUP_DEFS = {
  bigUp: {
    id: 'bigUp',
    texture: 'bigUp',
    dropWeight: 25,
    durationMs: BIGUP_DURATION_MS,
    apply(state) {
      state.paddleWidthMul = BIGUP_MULTIPLIER;
    },
    revert(state) {
      state.paddleWidthMul = 1;
    },
  },
  oneUp: {
    id: 'oneUp',
    texture: '1Up',
    dropWeight: 15,
    durationMs: null,
    apply(state) {
      // Nunca resta: si ya hay mas vidas que el tope (p. ej. por puntaje), no cambia.
      state.lives = Math.max(state.lives, Math.min(LIVES_MAX, state.lives + 1));
    },
    revert() {},
  },
  coin: {
    id: 'coin',
    texture: 'coin',
    dropWeight: 60,
    durationMs: null,
    apply(state) {
      state.score += COIN_POINTS;
    },
    revert() {},
  },
};

/** Devuelve el id a soltar o null. `rng` es () => [0,1). */
export function rollDrop(rng, { dropChance }) {
  if (rng() >= dropChance) return null;
  const defs = Object.values(POWERUP_DEFS);
  const total = defs.reduce((sum, d) => sum + d.dropWeight, 0);
  let pick = rng() * total;
  for (const d of defs) {
    pick -= d.dropWeight;
    if (pick < 0) return d.id;
  }
  return defs[defs.length - 1].id;
}

export function createPowerUpManager({ state, now = () => Date.now() }) {
  const timed = new Map(); // id -> expiresAt

  function collect(id) {
    const def = POWERUP_DEFS[id];
    if (!def) throw new Error(`Power-up desconocido: ${id}`);
    def.apply(state);
    // Re-aplicar es idempotente: solo se renueva el vencimiento (no apila).
    if (def.durationMs != null) timed.set(id, now() + def.durationMs);
  }

  function tick(nowMs) {
    for (const [id, expiresAt] of timed) {
      if (nowMs >= expiresAt) {
        POWERUP_DEFS[id].revert(state);
        timed.delete(id);
      }
    }
  }

  function active() {
    return [...timed].map(([id, expiresAt]) => ({ id, expiresAt }));
  }

  function reset() {
    for (const id of timed.keys()) POWERUP_DEFS[id].revert(state);
    timed.clear();
  }

  return { collect, tick, active, reset };
}
