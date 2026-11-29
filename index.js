import StartScene from './scenes/startScene.js'
import GameOverScene from './scenes/gameOver.js'
import {Level1} from './scenes/Levels/level1.js'
import {Level2} from './scenes/Levels/level2.js'
import {Level3} from './scenes/Levels/level3.js'
import WinScene from './scenes/winScene.js'

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'container',
    scene: [StartScene, Level1, GameOverScene,  Level2,  Level3, WinScene],
    physics: {
      default: 'arcade',
      arcade: {
        // debug: true,
        // debugShowBody: true,
        // debugShowStaticBody: true
      }
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
      
    },
    audio: {
      disableWebAudio: false
    }
  }
  
  // Sin esperar la fuente, el primer texto se dibuja con la fuente de respaldo
  document.fonts.load('20px mario')
    .catch(() => {})
    .then(() => new Phaser.Game(config));