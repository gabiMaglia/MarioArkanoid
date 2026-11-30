// Manifiesto unico de assets: se cargan una sola vez en PreloadScene.
// Las rutas son relativas a public/assets/ (el Loader usa setPath('assets/')).

export const FONT = { key: 'mario', url: 'fonts/SuperMario256.ttf', format: 'truetype' };

export const IMAGES = {
  menuBackground: 'images/startScene/startScreenbckGround.jpeg',
  logo: 'images/startScene/superMarioLogo.png',
  arkLogo: 'images/startScene/arkanoidLogo.png',
  selector: 'images/startScene/capeMarioSelector.png',
  gameOver: 'images/gameOverScene/gameOverRed.png',
  bgLevel1: 'images/levelScenes/level1/backGroundLVL1.jpg',
  bgLevel2: 'images/levelScenes/level2/backGroundLVL2.jpg',
  bgLevel3: 'images/levelScenes/level3/backGroundLVL3.jpg',
  paddle1: 'images/levelScenes/level1/nArk.png',
  paddle2: 'images/levelScenes/level2/level2Ark.png',
  cloud: 'images/levelScenes/level1/cloudLVL1.png',
  cannon: 'images/levelScenes/level2/canonball.png',
  bullet: 'images/levelScenes/level2/bullet.png',
  fireBar: 'images/levelScenes/level3/lvl3firetrap.png',
  // Claves exactas que usa el sistema de power-ups (T-024).
  bigUp: 'images/PowerUps/bigUp.png',
  '1Up': 'images/PowerUps/1Up.png',
  brick1: 'images/bricks/brick1.png',
  brick2: 'images/bricks/brick2.png',
  brick3Shard: 'images/bricks/brick3simple.png',
  brick4Shard: 'images/bricks/brick4simple.png',
};

export const SPRITESHEETS = {
  coin: { url: 'images/extra/coin.png', frameWidth: 58, frameHeight: 75 },
  fireball: { url: 'images/levelScenes/level1/fireball.png', frameWidth: 18, frameHeight: 20 },
  brick3: { url: 'images/bricks/brick3Sprite.png', frameWidth: 59, frameHeight: 38 },
  brick4: { url: 'images/bricks/brick4Sprite.png', frameWidth: 59, frameHeight: 38 },
};

export const AUDIO = {
  menuMusic: 'sounds/startMenuMusic.mp3',
  level1Music: 'sounds/level1Music.mp3',
  level2Music: 'sounds/level2Music.mp3',
  level3Music: 'sounds/level3Music.mp3',
  coin: 'sounds/coin.mp3',
  ballLost: 'sounds/ballLost.mp3',
};

// Animaciones globales (se crean una vez en PreloadScene).
export const ANIMS = {
  FIREBALL: 'fireball-spin',
  COIN: 'coin-spin',
};
