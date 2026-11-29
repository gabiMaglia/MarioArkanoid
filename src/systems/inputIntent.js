// Logica pura de control de la paleta (sin Phaser): teclado + arrastre relativo + tap.
// El adaptador (InputController) solo traduce el estado de Phaser a estos datos.

export const TAP_MAX_MS = 200;
export const TAP_MAX_PX = 10;
const FRAME_MS = 1000 / 60;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createInputIntent({ paddleMinX, paddleMaxX, keySpeed, followLerp = 1 }) {
  let minX = paddleMinX;
  let maxX = paddleMaxX;
  let dragging = false;
  let startX = 0; // donde apoyo el dedo (para medir el tap)
  let maxTravel = 0;
  let anchorPointerX = 0; // referencia del arrastre relativo
  let anchorPaddleX = 0;
  let lastSource = null; // 'key' | 'pointer'
  let prevKeyActive = false;
  let prevLaunch = false;
  let prevPause = false;

  const fit = (x) => clamp(x, minX, maxX);

  function update({ dtMs, keys, pointer, paddleX }) {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const keyActive = dir !== 0;
    let launch = false;

    if (pointer.justDown) {
      dragging = true;
      startX = anchorPointerX = pointer.x;
      anchorPaddleX = paddleX;
      maxTravel = 0;
    }
    if (dragging) maxTravel = Math.max(maxTravel, Math.abs(pointer.x - startX));
    if (pointer.justUp) {
      launch = dragging && pointer.downTimeMs < TAP_MAX_MS && maxTravel < TAP_MAX_PX;
      dragging = false;
    }
    // Mouse de escritorio: la paleta sigue al cursor sin clic (decision de producto).
    // Touch: arrastre relativo, solo mientras el dedo esta apoyado.
    const mouse = Boolean(pointer.mouse);
    const pointerActive = !mouse && dragging && pointer.active;
    const pointerMoved = mouse ? pointer.moved : pointerActive && pointer.moved;

    // Gana la entrada mas reciente; el puntero empata a favor del dedo.
    if (keyActive && !prevKeyActive) lastSource = 'key';
    if (pointerMoved) lastSource = 'pointer';
    if (lastSource === 'key' && !keyActive) lastSource = pointerActive ? 'pointer' : null;
    if (lastSource === 'pointer' && !mouse && !pointerActive) lastSource = keyActive ? 'key' : null;
    if (lastSource === null) lastSource = keyActive ? 'key' : pointerActive ? 'pointer' : null;

    let targetX = paddleX;
    if (lastSource === 'key') {
      targetX = fit(paddleX + (dir * keySpeed * dtMs) / 1000);
      // Re-ancla el dedo para que al retomarlo no salte la paleta.
      if (pointerActive) {
        anchorPointerX = pointer.x;
        anchorPaddleX = targetX;
      }
    } else if (lastSource === 'pointer') {
      const desired = mouse ? fit(pointer.x) : fit(anchorPaddleX + (pointer.x - anchorPointerX));
      const k = 1 - Math.pow(1 - followLerp, dtMs / FRAME_MS);
      targetX = fit(paddleX + (desired - paddleX) * clamp(k, 0, 1));
    }

    if (keys.launch && !prevLaunch) launch = true;
    const pause = Boolean(keys.pause) && !prevPause;
    prevKeyActive = keyActive;
    prevLaunch = Boolean(keys.launch);
    prevPause = Boolean(keys.pause);

    return { targetX, launch, pause };
  }

  /** Los limites dependen del ancho de la paleta, que cambia con los power-ups. */
  function setLimits(min, max) {
    minX = min;
    maxX = max;
  }

  /** Tras reanudar con P/ESC: esa misma pulsacion (aun apretada) no debe volver a pausar. */
  function holdPause() {
    prevPause = true;
  }

  return { update, setLimits, holdPause };
}
