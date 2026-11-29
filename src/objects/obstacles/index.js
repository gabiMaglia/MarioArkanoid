import { OBSTACLE_TYPES as T } from '../../data/obstacleTypes.js';
import BulletCannon from './BulletCannon.js';
import CloudBorder from './CloudBorder.js';
import FireBar from './FireBar.js';
import MovingCloud from './MovingCloud.js';

const BY_TYPE = {
  [T.MOVING_CLOUD]: MovingCloud,
  [T.BULLET_CANNON]: BulletCannon,
  [T.FIRE_BAR]: FireBar,
  [T.CLOUD_BORDER]: CloudBorder,
};

/** Fabrica de obstaculos a partir de las definiciones de data/levels.js. */
export function createObstacle(scene, { type, ...params }) {
  const Obstacle = BY_TYPE[type];
  if (!Obstacle) throw new Error(`Obstaculo desconocido: "${type}"`);
  return new Obstacle(scene, params);
}
