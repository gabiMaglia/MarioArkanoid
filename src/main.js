import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config/constants.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import HudScene from './scenes/HudScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import WinScene from './scenes/WinScene.js';
import OptionsScene from './scenes/OptionsScene.js';
import { initPlatform } from './platform/index.js';
import { SCENES } from './config/constants.js';

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'container',
  banner: false,
  backgroundColor: '#000000',
  scene: [BootScene, PreloadScene, MenuScene, GameScene, HudScene, GameOverScene, WinScene, OptionsScene],
  physics: { default: 'arcade' },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);

// Orientacion vertical / pestana oculta: pausa la partida; al volver pide un toque para seguir.
// Resolucion: factor 1 por ahora (resolutionFactor existe en platform pero no se usa; sin zoom por DPR).
let pausedByPlatform = false;
initPlatform(game, {
  onPause: () => {
    pausedByPlatform = game.scene.isActive(SCENES.GAME);
    if (pausedByPlatform) game.scene.pause(SCENES.GAME);
    game.sound.pauseAll();
  },
  onResume: () => {
    if (pausedByPlatform) game.scene.resume(SCENES.GAME);
    pausedByPlatform = false;
    game.sound.resumeAll();
  },
});

// Gancho para la prueba de humo: solo en desarrollo o con ?debug=1.
if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug')) {
  window.__game = game;
}
