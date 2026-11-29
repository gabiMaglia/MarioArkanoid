import { createInputIntent } from './inputIntent.js';
import { uiGuard } from './uiGuard.js';

/**
 * Adaptador fino Phaser 4 -> inputIntent. Un puntero "dueño" por gesto:
 * los toques extra (segundo dedo) se ignoran para no pelear con el arrastre.
 */
export class InputController {
  /** `bounds` = area de juego del nivel ({ x, width }); los limites de la paleta salen de su ancho real. */
  constructor(scene, { bounds, keySpeed = 700, followLerp = 1 }) {
    this.scene = scene;
    this.bounds = bounds;
    this.intent = createInputIntent({ paddleMinX: bounds.x, paddleMaxX: bounds.x + bounds.width, keySpeed, followLerp });

    const input = scene.input;
    if (input.manager.pointersTotal < 2) input.addPointer(1); // multitouch: un dedo extra, no mas
    // Sin esto el navegador scrollea/hace zoom mientras se arrastra.
    this.canvas = scene.game.canvas;
    this.prevTouchAction = this.canvas.style.touchAction;
    this.canvas.style.touchAction = 'none';

    this.keys = input.keyboard.addKeys('LEFT,RIGHT,A,D,SPACE,P,ESC');
    input.keyboard.addCapture('LEFT,RIGHT,SPACE');

    // Por evento y no por isDown: una pulsacion rapida (bajar y soltar en el mismo frame) tambien cuenta.
    this.pausePressed = false;
    this.onPauseKey = (event) => {
      if (!event.repeat) this.pausePressed = true;
    };
    input.keyboard.on('keydown-P', this.onPauseKey);
    input.keyboard.on('keydown-ESC', this.onPauseKey);

    this.owner = null; // pointer.id que manda
    this.p = { active: false, mouse: false, x: 0, justDown: false, justUp: false, downTimeMs: 0, moved: false };
    this.downAt = 0;

    this.onDown = (pointer) => {
      if (uiGuard.consume(pointer.id)) return; // toque sobre un boton del HUD
      if (this.owner !== null) return; // el mouse es id 0: nunca usar truthiness
      this.owner = pointer.id;
      this.p.mouse = !pointer.wasTouch;
      this.downAt = scene.time.now;
      this.p.justDown = true;
      this.p.active = true;
      this.p.x = pointer.x;
    };
    this.onMove = (pointer) => {
      if (!pointer.wasTouch && (this.owner === null || pointer.id === this.owner)) {
        // Mouse: sigue al cursor aunque no haya clic.
        this.p.mouse = true;
        this.p.moved = true;
        this.p.x = pointer.x;
        return;
      }
      if (pointer.id !== this.owner) return;
      if (pointer.x !== this.p.x) this.p.moved = true;
      this.p.x = pointer.x;
    };
    this.onUp = (pointer) => {
      if (pointer.id !== this.owner) return;
      this.owner = null;
      this.p.justUp = true;
      this.p.active = false;
      this.p.x = pointer.x;
      this.p.downTimeMs = scene.time.now - this.downAt;
    };

    input.on('pointerdown', this.onDown);
    input.on('pointermove', this.onMove);
    input.on('pointerup', this.onUp);
    input.on('pointerupoutside', this.onUp);
    scene.events.once('shutdown', this.destroy, this);
  }

  /** Llamar una vez por frame desde Scene.update. Devuelve { targetX, launch, pause }. */
  update(dtMs, paddle) {
    const { keys, p } = this;
    const half = paddle.displayWidth / 2;
    this.intent.setLimits(this.bounds.x + half, this.bounds.x + this.bounds.width - half);
    const paddleX = paddle.x;
    const pausePressed = this.pausePressed;
    this.pausePressed = false;
    const out = this.intent.update({
      dtMs,
      paddleX,
      keys: {
        left: keys.LEFT.isDown || keys.A.isDown,
        right: keys.RIGHT.isDown || keys.D.isDown,
        launch: keys.SPACE.isDown,
        pause: pausePressed,
      },
      pointer: { ...p },
    });
    // Los flags de flanco viven un solo frame.
    p.justDown = p.justUp = p.moved = false;
    return out;
  }

  /** Al reanudar: descarta pulsaciones viejas y la tecla aun apretada no vuelve a pausar. */
  holdPause() {
    this.pausePressed = false;
    this.intent.holdPause();
  }

  destroy() {
    const input = this.scene.input;
    input.off('pointerdown', this.onDown);
    input.off('pointermove', this.onMove);
    input.off('pointerup', this.onUp);
    input.off('pointerupoutside', this.onUp);
    input.keyboard?.off('keydown-P', this.onPauseKey);
    input.keyboard?.off('keydown-ESC', this.onPauseKey);
    input.keyboard?.removeCapture('LEFT,RIGHT,SPACE');
    for (const k of Object.values(this.keys)) input.keyboard?.removeKey(k);
    this.canvas.style.touchAction = this.prevTouchAction;
  }
}
