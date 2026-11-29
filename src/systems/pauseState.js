// Unica fuente de verdad de "pausado" (pura, sin Phaser): un conjunto de razones.
// El juego corre solo cuando no queda ninguna.
export const PAUSE_REASONS = { USER: 'user', ROTATION: 'rotation', HIDDEN: 'hidden' };

export function createPauseState() {
  const reasons = new Set();

  return {
    isPaused: () => reasons.size > 0,
    has: (reason) => reasons.has(reason),
    reasons: () => [...reasons],

    toggleUser() {
      if (reasons.has(PAUSE_REASONS.USER)) reasons.delete(PAUSE_REASONS.USER);
      else reasons.add(PAUSE_REASONS.USER);
    },

    resumeUser() {
      reasons.delete(PAUSE_REASONS.USER);
    },

    /**
     * Señal de plataforma (rotacion / pestaña). Si se despeja en plena partida queda una
     * pausa de usuario: el jugador vuelve con la pelota quieta y elige cuando seguir.
     */
    setPlatform(reason, active, { inGame = false } = {}) {
      if (active) {
        reasons.add(reason);
        return;
      }
      if (!reasons.delete(reason)) return;
      if (inGame) reasons.add(PAUSE_REASONS.USER);
    },
  };
}

/** Que hacerle a GameScene segun el estado. Si no corre todavia, la pausa queda pendiente. */
export function sceneAction({ paused, running, scenePaused }) {
  if (paused && running) return 'pause';
  if (!paused && scenePaused) return 'resume';
  return null;
}
