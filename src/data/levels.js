import { OBSTACLE_TYPES as T } from './obstacleTypes.js';

// Cada nivel es solo datos: agregar uno nuevo no toca codigo.
//   music:      clave de AUDIO con la musica de fondo en loop
//   background: textura y posicion del fondo (recortada a la zona visible de 800x600)
//   paddle:     textura y ajustes visuales de la paleta
//   bounds:     area de juego de la fisica (el borde inferior siempre queda abierto)
//   grid:       esquina superior izquierda de la grilla de ladrillos y tamano de celda
//   rows:       un string por fila; cada caracter es un tipo de ladrillo (ver data/bricks.js) o '.'
//   obstacles:  { type, ...params } resueltos por la fabrica de objects/obstacles

const FULL_SCREEN = { x: 0, y: 0, width: 800, height: 600 };
const CELL = { cellW: 66, cellH: 44 };

export const LEVELS = [
  {
    music: 'level1Music',
    background: { key: 'bgLevel1', x: 400, y: 300 },
    paddle: { key: 'paddle1' },
    bounds: FULL_SCREEN,
    grid: { x: 113, y: 100, ...CELL },
    rows: ['3333333333', '2222222222', '1111111111'],
    obstacles: [
      { type: T.MOVING_CLOUD, x: 70, y: 404, minX: 70, maxX: 270, speed: 40 },
      { type: T.MOVING_CLOUD, x: 730, y: 300, minX: 530, maxX: 730, speed: -40 },
    ],
  },
  {
    music: 'level2Music',
    background: { key: 'bgLevel2', x: 400, y: 300 },
    paddle: { key: 'paddle2', scale: 0.5, flipY: true, alpha: 0.85 },
    // Las nubes de los bordes son decorado; la fisica usa estos limites (T-020 los refinara).
    bounds: { x: 38, y: 70, width: 724, height: 530 },
    grid: { x: 106, y: 100, ...CELL },
    rows: ['3333333333', '2222222222', '1111111111'],
    obstacles: [
      {
        type: T.CLOUD_BORDER,
        lines: [
          { x: 50, y: 55, count: 19, stepX: 38.9, stepY: 0 },
          { x: 22, y: 88, count: 11, stepX: 0, stepY: 38.9 },
          { x: 778, y: 88, count: 11, stepX: 0, stepY: 38.9 },
        ],
      },
      { type: T.BULLET_CANNON, x: 27, y: 380, direction: 1 },
      { type: T.BULLET_CANNON, x: 772, y: 260, direction: -1 },
    ],
  },
  {
    music: 'level3Music',
    background: { key: 'bgLevel3', x: 400, y: 292 },
    paddle: { key: 'paddle1' },
    bounds: FULL_SCREEN,
    grid: { x: 106, y: 100, ...CELL },
    rows: ['4444444444', '3333333333', '2222222222', '1111111111'],
    obstacles: [
      { type: T.FIRE_BAR, x: 120, y: 320, angle: 55, spin: 50 },
      { type: T.FIRE_BAR, x: 655, y: 370, angle: 55, spin: 50 },
    ],
  },
];
