import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInputIntent } from '../src/systems/inputIntent.js';

const CFG = { paddleMinX: 50, paddleMaxX: 750, keySpeed: 600, followLerp: 1 };
const NO_KEYS = { left: false, right: false, launch: false };
const NO_PTR = { active: false, x: 0, justDown: false, justUp: false, downTimeMs: 0, moved: false };
const frame = (o) => ({ dtMs: 16, keys: NO_KEYS, pointer: NO_PTR, paddleX: 400, ...o });
const ptr = (o) => ({ ...NO_PTR, ...o });
const keys = (o) => ({ ...NO_KEYS, ...o });

test('sin entrada: la paleta se queda donde esta', () => {
  const i = createInputIntent(CFG);
  assert.deepEqual(i.update(frame()), { targetX: 400, launch: false, pause: false });
});

test('teclado: mueve keySpeed * dt y respeta el clamp', () => {
  const i = createInputIntent(CFG);
  assert.equal(i.update(frame({ dtMs: 100, keys: keys({ right: true }) })).targetX, 460);
  assert.equal(i.update(frame({ dtMs: 100, keys: keys({ left: true }), paddleX: 460 })).targetX, 400);
  assert.equal(i.update(frame({ dtMs: 1000, keys: keys({ left: true }), paddleX: 60 })).targetX, 50);
  assert.equal(i.update(frame({ dtMs: 1000, keys: keys({ right: true }), paddleX: 740 })).targetX, 750);
});

test('teclado: dt variable da el mismo desplazamiento total', () => {
  const a = createInputIntent(CFG);
  const b = createInputIntent(CFG);
  let ax = 400;
  for (let n = 0; n < 10; n++) ax = a.update(frame({ dtMs: 10, keys: keys({ right: true }), paddleX: ax })).targetX;
  const bx = b.update(frame({ dtMs: 100, keys: keys({ right: true }) })).targetX;
  assert.ok(Math.abs(ax - bx) < 1e-9);
});

test('teclado: izquierda y derecha juntas se anulan', () => {
  const i = createInputIntent(CFG);
  assert.equal(i.update(frame({ keys: keys({ left: true, right: true }) })).targetX, 400);
});

test('arrastre relativo: no salta al dedo, usa el desplazamiento', () => {
  const i = createInputIntent(CFG);
  // El dedo toca lejos de la paleta (x=100): la paleta no se mueve.
  assert.equal(i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 100 }) })).targetX, 400);
  assert.equal(i.update(frame({ pointer: ptr({ active: true, x: 160, moved: true }) })).targetX, 460);
  assert.equal(i.update(frame({ pointer: ptr({ active: true, x: 40, moved: true }), paddleX: 460 })).targetX, 340);
});

test('arrastre relativo: clamp a los limites', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 100 }) }));
  assert.equal(i.update(frame({ pointer: ptr({ active: true, x: 900, moved: true }) })).targetX, 750);
  assert.equal(i.update(frame({ pointer: ptr({ active: true, x: -900, moved: true }) })).targetX, 50);
});

test('arrastre: followLerp < 1 suaviza sin pasarse del objetivo', () => {
  const i = createInputIntent({ ...CFG, followLerp: 0.5 });
  i.update(frame({ dtMs: 1000 / 60, pointer: ptr({ active: true, justDown: true, x: 100 }) }));
  const t = i.update(frame({ dtMs: 1000 / 60, pointer: ptr({ active: true, x: 200, moved: true }) })).targetX;
  assert.ok(t > 400 && t < 500);
});

test('tap corto (<200ms, <10px) lanza', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 300 }) }));
  const out = i.update(frame({ pointer: ptr({ justUp: true, x: 304, downTimeMs: 120 }) }));
  assert.equal(out.launch, true);
});

test('arrastre largo no lanza', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 300 }) }));
  i.update(frame({ pointer: ptr({ active: true, x: 360, moved: true }) }));
  const out = i.update(frame({ pointer: ptr({ justUp: true, x: 360, downTimeMs: 120 }) }));
  assert.equal(out.launch, false);
});

test('arrastre que vuelve al origen tampoco lanza (cuenta el recorrido maximo)', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 300 }) }));
  i.update(frame({ pointer: ptr({ active: true, x: 360, moved: true }) }));
  i.update(frame({ pointer: ptr({ active: true, x: 300, moved: true }) }));
  assert.equal(i.update(frame({ pointer: ptr({ justUp: true, x: 300, downTimeMs: 100 }) })).launch, false);
});

test('toque largo (>=200ms) sin moverse no lanza', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 300 }) }));
  assert.equal(i.update(frame({ pointer: ptr({ justUp: true, x: 300, downTimeMs: 200 }) })).launch, false);
});

test('launch por teclado solo en el flanco de subida', () => {
  const i = createInputIntent(CFG);
  assert.equal(i.update(frame({ keys: keys({ launch: true }) })).launch, true);
  assert.equal(i.update(frame({ keys: keys({ launch: true }) })).launch, false);
  i.update(frame());
  assert.equal(i.update(frame({ keys: keys({ launch: true }) })).launch, true);
});

test('gana la entrada mas reciente: teclado nuevo sobre dedo apoyado', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 100 }) }));
  i.update(frame({ pointer: ptr({ active: true, x: 150, moved: true }) })); // target 450
  const out = i.update(frame({ dtMs: 100, paddleX: 450, pointer: ptr({ active: true, x: 150 }), keys: keys({ left: true }) }));
  assert.equal(out.targetX, 390); // teclado, el dedo quieto no lo pisa
  const still = i.update(frame({ dtMs: 100, paddleX: 390, pointer: ptr({ active: true, x: 150 }), keys: keys({ left: true }) }));
  assert.equal(still.targetX, 330);
});

test('gana la entrada mas reciente: el dedo se mueve despues y retoma sin salto', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ active: true, justDown: true, x: 100 }) }));
  i.update(frame({ dtMs: 100, paddleX: 400, pointer: ptr({ active: true, x: 100 }), keys: keys({ right: true }) })); // 460
  const out = i.update(frame({ paddleX: 460, pointer: ptr({ active: true, x: 120, moved: true }), keys: keys({ right: true }) }));
  assert.equal(out.targetX, 480); // 460 + 20 de dedo, no vuelve a 400+20
});

test('pause por flanco de tecla', () => {
  const i = createInputIntent(CFG);
  assert.equal(i.update(frame({ keys: keys({ pause: true }) })).pause, true);
  assert.equal(i.update(frame({ keys: keys({ pause: true }) })).pause, false);
});

test('mouse de escritorio: la paleta sigue al cursor sin clic', () => {
  const i = createInputIntent(CFG);
  const out = i.update(frame({ pointer: ptr({ mouse: true, x: 300, moved: true }) }));
  assert.equal(out.targetX, 300);
  assert.equal(out.launch, false);
});

test('mouse: sin movimiento no se mueve, y respeta el clamp', () => {
  const i = createInputIntent(CFG);
  assert.equal(i.update(frame({ pointer: ptr({ mouse: true, x: 10 }) })).targetX, 400);
  assert.equal(i.update(frame({ pointer: ptr({ mouse: true, x: 10, moved: true }) })).targetX, 50);
  assert.equal(i.update(frame({ pointer: ptr({ mouse: true, x: 790, moved: true }), paddleX: 50 })).targetX, 750);
});

test('mouse: el teclado toma el control y al soltar la paleta no salta al cursor', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ mouse: true, x: 300, moved: true }), paddleX: 300 }));
  const k = i.update(frame({ dtMs: 100, keys: keys({ right: true }), pointer: ptr({ mouse: true, x: 300 }), paddleX: 300 }));
  assert.equal(k.targetX, 360);
  const rest = i.update(frame({ pointer: ptr({ mouse: true, x: 300 }), paddleX: 360 }));
  assert.equal(rest.targetX, 360);
});

test('mouse: clic corto lanza', () => {
  const i = createInputIntent(CFG);
  i.update(frame({ pointer: ptr({ mouse: true, active: true, x: 300, justDown: true }) }));
  const up = i.update(frame({ pointer: ptr({ mouse: true, x: 300, justUp: true, downTimeMs: 80 }) }));
  assert.equal(up.launch, true);
});

test('setLimits cambia el clamp en caliente (paleta mas ancha)', () => {
  const i = createInputIntent(CFG);
  i.setLimits(100, 700);
  assert.equal(i.update(frame({ pointer: ptr({ mouse: true, x: 20, moved: true }) })).targetX, 100);
});

test('holdPause: la tecla que reanudo no vuelve a pausar hasta soltarla', () => {
  const i = createInputIntent(CFG);
  i.holdPause();
  assert.equal(i.update(frame({ keys: keys({ pause: true }) })).pause, false);
  assert.equal(i.update(frame({ keys: keys({ pause: false }) })).pause, false);
  assert.equal(i.update(frame({ keys: keys({ pause: true }) })).pause, true);
});
