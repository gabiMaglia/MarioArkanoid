export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

export const FONT_FAMILY = 'mario';

export const SCENES = {
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  MENU: 'MenuScene',
  GAME: 'GameScene',
  HUD: 'HudScene',
  GAME_OVER: 'GameOverScene',
  WIN: 'WinScene',
  PAUSE: 'PauseScene',
  OPTIONS: 'OptionsScene',
};

// Pedidos de pausa del jugador (HUD, teclado, overlay) hacia el controlador de pausa (game.events).
export const PAUSE_EVENTS = {
  TOGGLE: 'pause:toggle',
  RESUME: 'pause:resume',
};

// Claves del registry (estado global de la partida) y evento de la escena de juego.
export const REGISTRY = {
  SCORE: 'score',
  LIVES: 'lives',
  LEVEL: 'level',
  NEXT_LIFE_AT: 'nextLifeAt',
  PADDLE_WIDTH_MUL: 'paddleWidthMul',
};

export const RULES = {
  INITIAL_LIVES: 3,
  // Puntos entre vida extra y vida extra.
  LIFE_SCORE_STEP: 400,
  // Lo que cuesta reintentar el nivel desde Game Over.
  RESTART_PENALTY: 500,
};

export const PADDLE = {
  START_X: 400,
  Y: 550,
  SPEED: 700,
};

export const BALL = {
  // Pelota perdida: pasa de esta altura (el piso del mundo no rebota).
  LOST_Y: 590,
  // Rapidez progresiva (px/s): ver systems/speed.js.
  SPEED: { base: 420, perBrick: 2, perLevel: 30, cap: 650 },
  // Saque: desvio maximo respecto de la vertical.
  LAUNCH_SPREAD_DEG: 17,
  PADDLE_MAX_ANGLE_DEG: 60,
  SCALE: 1.2,
  // Textura 18x20: el cuerpo circular se centra en el frame.
  BODY_RADIUS: 9,
  BODY_OFFSET: { x: 0, y: 1 },
};

// Los drops (monedas incluidas) los define systems/powerUps.js; aca solo el ritmo de aparicion.
export const POWERUPS = {
  // Probabilidad de que un ladrillo roto suelte algo.
  DROP_CHANCE: 0.25,
};

export const TIMING = {
  BALL_LOST_PAUSE_MS: 950,
  LEVEL_CLEAR_PAUSE_MS: 500,
  FADE_IN_MS: 600,
  FADE_OUT_MS: 500,
};
