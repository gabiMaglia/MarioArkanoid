# Arkanoid Upgrade

Juego tipo Arkanoid (rompe-ladrillos) hecho con [Phaser 4](https://phaser.io) y [Vite](https://vite.dev). Tiene menú, tres niveles con obstáculos (nubes móviles, cañones, barras de fuego), power-ups, puntaje y pantallas de game over y victoria. Está pensado para jugarse tanto en escritorio como en celular.

> El nombre definitivo del proyecto depende de una decisión pendiente sobre propiedad intelectual (ver [Assets y licencias](#assets-y-licencias)). "Arkanoid Upgrade" es un título provisional.

## Requisitos

- Node 24 (es la versión que usa el CI).
- npm (viene con Node).

## Primeros pasos

```bash
npm ci          # instala dependencias exactas del lockfile
npm run dev     # servidor de desarrollo con recarga en caliente
```

Para probarlo desde el celular en la misma red Wi-Fi:

```bash
npm run dev -- --host
```

Vite imprime una URL `Network:` (por ejemplo `http://192.168.x.x:5173`); abrila desde el celular.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm test` | Tests unitarios con `node --test` (carpeta `tests/`). |
| `npm run lint` | ESLint sobre todo el proyecto. |
| `npm run build` | Build de producción en `dist/`. |
| `npm run preview` | Sirve `dist/` localmente. |
| `npm run smoke` | Prueba de humo: sirve `dist/` y lo carga en Chromium headless. |

`npm run smoke` necesita un build previo (`npm run build`) y un Chromium instalado para `playwright-core`. La primera vez:

```bash
npx playwright-core install chromium
```

## Estructura de `src/`

- `main.js`: crea el juego Phaser y registra las escenas.
- `scenes/`: una clase por pantalla: `BootScene`, `PreloadScene`, `MenuScene`, `OptionsScene`, `GameScene`, `HudScene`, `PauseScene`, `GameOverScene`, `WinScene`.
- `systems/`: lógica del juego sin dependencia directa de la escena (rebotes, velocidad, reglas de pelota, power-ups, flujo de niveles, estado, entrada). La mayor parte es lógica pura y está cubierta por tests.
- `objects/`: objetos de juego (`Ball`, `Paddle`, `BrickField`, `PowerUpPickup`, `OptionList`, etc.) y `obstacles/` con los obstáculos.
- `platform/`: integración con el navegador: pantalla completa, orientación, visibilidad de la pestaña, pausa automática y resolución.
- `data/`: datos puros: `levels.js` (niveles), `bricks.js` (tipos de ladrillo) y `obstacleTypes.js`.
- `config/`: constantes y manifiesto de assets.

## Agregar un nivel nuevo (solo datos)

Un nivel es un objeto más en el arreglo `LEVELS` de `src/data/levels.js`. No hace falta tocar código:

```js
{
  background: { key: 'bgLevel1', x: 400, y: 300 },  // textura de fondo y posición
  paddle: { key: 'paddle1' },                        // textura de la paleta (y ajustes visuales opcionales)
  bounds: { x: 0, y: 0, width: 800, height: 600 },   // área de juego de la física
  grid: { x: 113, y: 100, cellW: 66, cellH: 44 },    // esquina de la grilla y tamaño de celda
  rows: ['3333333333', '2222222222', '1111111111'],  // un string por fila
  obstacles: [],                                     // { type, ...params } de data/obstacleTypes.js
}
```

- Cada carácter de `rows` es un tipo de ladrillo definido en `src/data/bricks.js` (`1` a `4`, con distinta resistencia y puntos) o `.` para una celda vacía.
- Si el nivel usa un fondo o una paleta nuevos, hay que registrar antes la textura en `src/config/assets.js` y poner el archivo en `public/assets/`.

## Controles

| Entrada | Acción |
|---|---|
| Mouse | La paleta sigue al cursor; clic para lanzar la pelota. |
| Touch | Arrastrar con un dedo para mover la paleta; tocar para lanzar. |
| Teclado | Flechas izquierda/derecha o `A`/`D` para mover; `Espacio` para lanzar. |
| Pausa | Botón `[ Pausa ]` del HUD, `P` o `Esc`. También se pausa sola al cambiar de pestaña, mandar la app a segundo plano o poner el celular en vertical; al volver pide un toque para continuar. |

El juego está pensado para el celular en horizontal.

## Deploy

- `.github/workflows/ci.yml`: en cada push y pull request corre `npm ci`, `lint`, `build`, `test` y el smoke test (Chromium headless, con caché).
- `.github/workflows/deploy.yml`: publica en GitHub Pages, pero **solo se dispara a mano** (`workflow_dispatch`); nunca con un push. Hace build, smoke test y despliegue. Para activarlo de verdad haría falta además habilitar Pages con fuente "GitHub Actions" y decidir el trigger.

El deploy solo se usa para la versión de portfolio descrita en la sección siguiente.

## Assets y licencias

Muchos de los assets actuales (imágenes, fuente, sonidos y logos en `public/assets/`) parecen ser de terceros, en particular de Nintendo, y no tenemos constancia de que haya permiso para usarlos. Existe un inventario interno de assets, mantenido fuera de este README, donde está pendiente revisar el origen y la licencia de cada uno.

Decisión del autor: el juego no se vende ni se distribuye. Se publica solo como pieza de portfolio («Así empezó todo», su primer proyecto), sin fines de lucro y con el aviso legal de abajo. Los sonidos nuevos que se agregan son originales o CC0, nunca extraídos de juegos de Nintendo.

### Creditos

Musica de los niveles (CC0, sin obligacion de atribucion; se acredita igual): *Happy Adventure (Loop)* de TinyWorlds, *Flowerbed Fields [Loop]* y *Sinister Abode* de Zane Little Music, todas de [OpenGameArt.org](https://opengameart.org). Detalle y fecha de verificacion en [ASSETS.md](ASSETS.md). Los efectos de ladrillo y rebote son originales, generados por codigo (Web Audio).

## Aviso legal

Proyecto personal sin fines de lucro, hecho con fines educativos y de portfolio. Mario, sus personajes, nombres, gráficos, fuentes y música son marcas registradas y propiedad de Nintendo (salvo lo indicado en Créditos). Este proyecto no está afiliado, patrocinado ni respaldado por Nintendo.
