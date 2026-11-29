import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config/constants.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import HudScene from './scenes/HudScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import WinScene from './scenes/WinScene.js';
import PauseScene from './scenes/PauseScene.js';
import OptionsScene from './scenes/OptionsScene.js';
import { initPlatform } from './platform/index.js';
import { createPauseController } from './systems/pauseController.js';

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'container',
  banner: false,
  backgroundColor: '#000000',
  scene: [BootScene, PreloadScene, MenuScene, GameScene, HudScene, GameOverScene, WinScene, PauseScene, OptionsScene],
  physics: { default: 'arcade' },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);

// Pausa unificada (usuario, rotacion, pestaña oculta): ver systems/pauseState.js.
// Resolucion: factor 1 por ahora (resolutionFactor existe en platform pero no se usa; sin zoom por DPR).
const pause = createPauseController(game);
initPlatform(game, { onPortrait: pause.onPortrait, onHidden: pause.onHidden });

// Gancho para la prueba de humo: solo en desarrollo o con ?debug=1.
if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug')) {
  window.__game = game;
  window.__pause = pause.state;
}
