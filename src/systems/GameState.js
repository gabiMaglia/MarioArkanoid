import { REGISTRY, RULES } from '../config/constants.js';
import { LIVES_MAX } from './powerUps.js';
import { Preferences } from './preferences.js';

const HIGH_SCORE_KEY = 'marioark.highscore';

// Unico lugar del juego que toca localStorage (solo el record), siempre con try/catch.
function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Estado de la partida sobre una "store" con get/set (el registry de Phaser).
 * No importa Phaser, asi se prueba con node:test.
 */
export class GameState {
  constructor(store, storage = defaultStorage()) {
    this.store = store;
    this.storage = storage;
    this.prefs = new Preferences(storage);
  }

  get musicOn() {
    return this.prefs.read().music;
  }

  get sfxOn() {
    return this.prefs.read().sfx;
  }

  setMusic(on) {
    this.prefs.set('music', on);
  }

  setSfx(on) {
    this.prefs.set('sfx', on);
  }

  get score() {
    return this.store.get(REGISTRY.SCORE) ?? 0;
  }

  get lives() {
    return this.store.get(REGISTRY.LIVES) ?? RULES.INITIAL_LIVES;
  }

  get level() {
    return this.store.get(REGISTRY.LEVEL) ?? 1;
  }

  get nextLifeAt() {
    return this.store.get(REGISTRY.NEXT_LIFE_AT) ?? RULES.LIFE_SCORE_STEP;
  }

  reset() {
    this.store.set(REGISTRY.SCORE, 0);
    this.store.set(REGISTRY.LIVES, RULES.INITIAL_LIVES);
    this.store.set(REGISTRY.LEVEL, 1);
    this.store.set(REGISTRY.NEXT_LIFE_AT, RULES.LIFE_SCORE_STEP);
    this.store.set(REGISTRY.PADDLE_WIDTH_MUL, 1);
  }

  get paddleWidthMul() {
    return this.store.get(REGISTRY.PADDLE_WIDTH_MUL) ?? 1;
  }

  setPaddleWidthMul(mul) {
    this.store.set(REGISTRY.PADDLE_WIDTH_MUL, mul);
  }

  setLives(lives) {
    this.store.set(REGISTRY.LIVES, Math.max(0, lives));
  }

  /** Vista mutable que espera systems/powerUps.js; cada escritura pasa por las reglas de GameState. */
  asPowerUpState() {
    const gs = this;
    return {
      get score() {
        return gs.score;
      },
      set score(value) {
        gs.addScore(value - gs.score);
      },
      get lives() {
        return gs.lives;
      },
      set lives(value) {
        gs.setLives(value);
      },
      get paddleWidthMul() {
        return gs.paddleWidthMul;
      },
      set paddleWidthMul(value) {
        gs.setPaddleWidthMul(value);
      },
    };
  }

  /** Suma puntos (nunca negativos) y devuelve cuantas vidas extra se otorgaron. */
  addScore(points) {
    const gained = Math.max(0, points);
    const score = this.score + gained;
    this.store.set(REGISTRY.SCORE, score);

    // El umbral solo avanza: cada multiplo de LIFE_SCORE_STEP da una vida una unica vez.
    let threshold = this.nextLifeAt;
    let extra = 0;
    while (score >= threshold) {
      extra += 1;
      threshold += RULES.LIFE_SCORE_STEP;
    }
    if (extra > 0) {
      this.store.set(REGISTRY.NEXT_LIFE_AT, threshold);
      // Mismo tope que el 1Up (LIVES_MAX); nunca baja vidas que ya se tenian.
      this.store.set(REGISTRY.LIVES, Math.max(this.lives, Math.min(LIVES_MAX, this.lives + extra)));
    }
    return extra;
  }

  penalize(points) {
    this.store.set(REGISTRY.SCORE, Math.max(0, this.score - Math.max(0, points)));
  }

  /** Resta una vida (piso en 0) y devuelve las que quedan. */
  loseLife() {
    const lives = Math.max(0, this.lives - 1);
    this.store.set(REGISTRY.LIVES, lives);
    return lives;
  }

  setLevel(level) {
    this.store.set(REGISTRY.LEVEL, level);
  }

  /** Reintento desde Game Over: vidas completas y penalizacion de puntaje (el umbral de vida no retrocede). */
  restartLevel() {
    this.store.set(REGISTRY.LIVES, RULES.INITIAL_LIVES);
    this.penalize(RULES.RESTART_PENALTY);
  }

  get highScore() {
    try {
      const value = Number(this.storage?.getItem(HIGH_SCORE_KEY));
      return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    } catch {
      return 0;
    }
  }

  clearHighScore() {
    try {
      this.storage?.removeItem(HIGH_SCORE_KEY);
    } catch {
      // storage bloqueado: nada que borrar.
    }
  }

  /** Guarda el record si se supera. Devuelve true si hubo record nuevo. */
  commitHighScore(score) {
    if (score <= this.highScore) return false;
    try {
      this.storage?.setItem(HIGH_SCORE_KEY, String(score));
    } catch {
      // storage bloqueado: el record queda solo en esta sesion.
    }
    return true;
  }
}
