import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config/constants.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import HudScene from './scenes/HudScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import WinScene from './scenes/WinScene.js';

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'container',
  banner: false,
  backgroundColor: '#000000',
  scene: [BootScene, PreloadScene, MenuScene, GameScene, HudScene, GameOverScene, WinScene],
  physics: { default: 'arcade' },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);

// Gancho para la prueba de humo: solo en desarrollo o con ?debug=1.
if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug')) {
  window.__game = game;
}
