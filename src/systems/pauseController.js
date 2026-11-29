import Phaser from 'phaser';
import { PAUSE_EVENTS, SCENES } from '../config/constants.js';
import { PAUSE_REASONS, createPauseState, sceneAction } from './pauseState.js';

const { START, SLEEPING } = Phaser.Scenes;

/**
 * Adaptador Phaser de pauseState: aplica el estado a GameScene, al sonido y al overlay.
 * Si GameScene no corre (transicion, fundido) la pausa queda pendiente y se aplica en su CREATE.
 */
export function createPauseController(game) {
  const state = createPauseState();
  const gameScene = () => game.scene.getScene(SCENES.GAME);
  const inGame = () => {
    const status = gameScene()?.sys.settings.status;
    return status >= START && status <= SLEEPING;
  };

  const sync = () => {
    const gs = gameScene();
    if (!gs) return;
    const paused = state.isPaused();
    const action = sceneAction({ paused, running: gs.sys.isActive(), scenePaused: gs.sys.isPaused() });
    if (action === 'pause') game.scene.pause(SCENES.GAME);
    if (action === 'resume') {
      game.scene.resume(SCENES.GAME);
      gs.controls?.holdPause();
    }

    if (paused) game.sound.pauseAll();
    else game.sound.resumeAll();

    const showOverlay = paused && gs.sys.isPaused();
    const overlayOn = game.scene.isActive(SCENES.PAUSE);
    if (showOverlay && !overlayOn) game.scene.run(SCENES.PAUSE);
    if (!showOverlay && overlayOn) game.scene.stop(SCENES.PAUSE);
  };

  const attach = () => {
    const events = gameScene().sys.events;
    events.on(Phaser.Scenes.Events.CREATE, sync);
    // Al salir de la partida no se arrastra una pausa de usuario a la siguiente.
    events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
      state.resumeUser();
      sync();
    });
  };
  if (gameScene()) attach();
  else game.events.once(Phaser.Core.Events.READY, attach);

  game.events.on(PAUSE_EVENTS.TOGGLE, () => {
    if (!inGame()) return;
    state.toggleUser();
    sync();
  });
  game.events.on(PAUSE_EVENTS.RESUME, () => {
    state.resumeUser();
    sync();
  });

  const platform = (reason) => (active) => {
    state.setPlatform(reason, active, { inGame: inGame() });
    sync();
  };

  return {
    state,
    onPortrait: platform(PAUSE_REASONS.ROTATION),
    onHidden: platform(PAUSE_REASONS.HIDDEN),
  };
}
