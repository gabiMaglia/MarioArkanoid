// Pure paddle-bounce math. Arcade convention: +x right, +y DOWN, so "up" is negative vy.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Velocity after the ball hits the paddle. Angle is measured from the vertical:
 * center -> straight up, edges -> +-maxAngleDeg. Always returns |v| === speed, vy <= 0.
 */
export function paddleBounce({ hitX, paddleX, paddleWidth, speed, maxAngleDeg = 60 }) {
  const s = Number.isFinite(speed) ? Math.abs(speed) : 0;
  // Bad geometry/angle input: fall back to a straight-up bounce instead of propagating NaN.
  if (!Number.isFinite(hitX) || !Number.isFinite(paddleX) || !Number.isFinite(maxAngleDeg)) {
    return { vx: 0, vy: -s + 0 };
  }
  const maxDeg = clamp(maxAngleDeg, 1, 85);
  const half = paddleWidth / 2;
  // Hits outside the paddle (ball center past the edge) are clamped to the edge angle.
  const t = half > 0 ? clamp((hitX - paddleX) / half, -1, 1) : 0;
  const a = (t * maxDeg * Math.PI) / 180;
  // "+ 0" normalizes -0 so f(-t) === -f(t) holds under Object.is.
  return { vx: s * Math.sin(a) + 0, vy: -s * Math.cos(a) + 0 };
}
