import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STATES, afterBallLost, afterLevelClear, createStateMachine } from '../src/systems/levelFlow.js';

test('arranca en READY', () => {
  assert.equal(createStateMachine().state, STATES.READY);
});

test('recorrido completo: READY > PLAYING > BALL_LOST > READY > PLAYING > LEVEL_CLEAR > WIN', () => {
  const m = createStateMachine();
  for (const next of [
    STATES.PLAYING,
    STATES.BALL_LOST,
    STATES.READY,
    STATES.PLAYING,
    STATES.LEVEL_CLEAR,
    STATES.WIN,
  ]) {
    assert.equal(m.transition(next), true, next);
    assert.equal(m.state, next);
  }
});

test('BALL_LOST puede terminar en GAME_OVER', () => {
  const m = createStateMachine(STATES.BALL_LOST);
  assert.equal(m.transition(STATES.GAME_OVER), true);
});

test('transiciones invalidas se rechazan y no cambian el estado', () => {
  const m = createStateMachine();
  assert.equal(m.transition(STATES.BALL_LOST), false); // no se pierde la pelota pegada
  assert.equal(m.transition(STATES.LEVEL_CLEAR), false);
  assert.equal(m.state, STATES.READY);
});

test('no hay doble LEVEL_CLEAR ni doble BALL_LOST (dos eventos en el mismo paso)', () => {
  const m = createStateMachine(STATES.PLAYING);
  assert.equal(m.transition(STATES.LEVEL_CLEAR), true);
  assert.equal(m.transition(STATES.LEVEL_CLEAR), false);
  assert.equal(m.transition(STATES.BALL_LOST), false); // pelota perdida con el nivel ya completo
  const n = createStateMachine(STATES.PLAYING);
  assert.equal(n.transition(STATES.BALL_LOST), true);
  assert.equal(n.transition(STATES.BALL_LOST), false);
  assert.equal(n.transition(STATES.LEVEL_CLEAR), false);
});

test('GAME_OVER y WIN son finales', () => {
  for (const final of [STATES.GAME_OVER, STATES.WIN]) {
    const m = createStateMachine(final);
    for (const s of Object.values(STATES)) assert.equal(m.can(s), false);
  }
});

test('onChange recibe (nuevo, anterior) solo en transiciones validas', () => {
  const seen = [];
  const m = createStateMachine(STATES.READY, (to, from) => seen.push([from, to]));
  m.transition(STATES.LEVEL_CLEAR);
  m.transition(STATES.PLAYING);
  assert.deepEqual(seen, [[STATES.READY, STATES.PLAYING]]);
});

test('despues de perder la pelota: game over solo sin vidas', () => {
  assert.equal(afterBallLost(0), STATES.GAME_OVER);
  assert.equal(afterBallLost(1), STATES.READY);
});

test('despues de completar el nivel: siguiente nivel o victoria', () => {
  assert.equal(afterLevelClear(true), STATES.READY);
  assert.equal(afterLevelClear(false), STATES.WIN);
});
