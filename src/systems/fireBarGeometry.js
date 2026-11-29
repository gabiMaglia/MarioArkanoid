// Geometria pura de la barra de fuego (sin Phaser): testeable con node --test.

const EPS = 0.5; // separacion extra para que el frame siguiente no re-detecte el choque

/** Circulos a lo largo de la barra; el primero esta en el pivote y el ultimo en la punta. */
export function fireBarCircles({ pivotX, pivotY, angleRad, length, count, radius }) {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const out = [];
  for (let i = 0; i < count; i++) {
    const d = count > 1 ? (length * i) / (count - 1) : length;
    out.push({ x: pivotX + cos * d, y: pivotY + sin * d, r: radius });
  }
  return out;
}

/**
 * Rebota la pelota contra un circulo solido.
 * - Refleja respecto de la normal solo si la pelota se acerca (evita doble rebote).
 * - Siempre empuja afuera si hay solape (pushX/pushY a sumar a la posicion).
 * - Conserva el modulo de la velocidad; con `omega` (rad/s, pivote en pivotX/pivotY)
 *   suma la velocidad tangencial de la barra y renormaliza al modulo original.
 */
export function reflectOffCircle({
  ballX, ballY, vx, vy, cx, cy, r, ballR,
  omega = 0, pivotX = 0, pivotY = 0,
}) {
  const dx = ballX - cx;
  const dy = ballY - cy;
  const dist = Math.hypot(dx, dy);
  const minDist = r + ballR;
  if (dist >= minDist) return { vx, vy, hit: false, pushX: 0, pushY: 0 };

  const speed = Math.hypot(vx, vy);
  // Centros coincidentes: la normal sale opuesta a la velocidad.
  const nx = dist > 0 ? dx / dist : speed > 0 ? -vx / speed : 0;
  const ny = dist > 0 ? dy / dist : speed > 0 ? -vy / speed : -1;
  const push = minDist - dist + EPS;
  const pushX = nx * push;
  const pushY = ny * push;

  // Velocidad del punto de la barra: omega x (c - pivote).
  const sx = -omega * (cy - pivotY);
  const sy = omega * (cx - pivotX);
  const rvx = vx - sx;
  const rvy = vy - sy;
  const vn = rvx * nx + rvy * ny;
  if (vn >= 0) return { vx, vy, hit: false, pushX, pushY };

  let outX = rvx - 2 * vn * nx + sx;
  let outY = rvy - 2 * vn * ny + sy;
  const outSpeed = Math.hypot(outX, outY);
  if (outSpeed > 0 && speed > 0) {
    outX = (outX / outSpeed) * speed;
    outY = (outY / outSpeed) * speed;
  }
  return { vx: outX, vy: outY, hit: true, pushX, pushY };
}
