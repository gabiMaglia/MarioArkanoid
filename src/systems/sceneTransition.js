import Phaser from 'phaser';
import { TIMING } from '../config/constants.js';

/** Fundido a negro y cambio de escena al terminar. Ignora llamadas repetidas mientras dura. */
export function fadeTo(scene, key, data, duration = TIMING.FADE_OUT_MS) {
  if (scene.isLeaving) return;
  scene.isLeaving = true;
  scene.cameras.main.fadeOut(duration, 0, 0, 0);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
    scene.scene.start(key, data);
  });
}
