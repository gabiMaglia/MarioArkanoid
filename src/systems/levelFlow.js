// Maquina de estados del nivel (pura, sin Phaser). Las transiciones invalidas se rechazan:
// asi dos eventos en el mismo paso (ultimo ladrillo + pelota perdida) no se pisan.
export const STATES = {
  READY: 'READY',
  PLAYING: 'PLAYING',
  BALL_LOST: 'BALL_LOST',
  LEVEL_CLEAR: 'LEVEL_CLEAR',
  GAME_OVER: 'GAME_OVER',
  WIN: 'WIN',
};

const ALLOWED = {
  [STATES.READY]: [STATES.PLAYING],
  [STATES.PLAYING]: [STATES.BALL_LOST, STATES.LEVEL_CLEAR],
  [STATES.BALL_LOST]: [STATES.READY, STATES.GAME_OVER],
  // READY = arranca el nivel siguiente (la escena se reinicia).
  [STATES.LEVEL_CLEAR]: [STATES.READY, STATES.WIN],
  [STATES.GAME_OVER]: [],
  [STATES.WIN]: [],
};

export function createStateMachine(initial = STATES.READY, onChange = () => {}) {
  let current = initial;
  return {
    get state() {
      return current;
    },
    is: (state) => current === state,
    can: (next) => ALLOWED[current].includes(next),
    transition(next) {
      if (!ALLOWED[current].includes(next)) return false;
      const previous = current;
      current = next;
      onChange(next, previous);
      return true;
    },
  };
}

export const afterBallLost = (livesLeft) => (livesLeft < 1 ? STATES.GAME_OVER : STATES.READY);

export const afterLevelClear = (hasNextLevel) => (hasNextLevel ? STATES.READY : STATES.WIN);
