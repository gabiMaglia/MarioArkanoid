// Anti-stall helpers. Pure: no Phaser, no DOM. Arcade convention: +y is down.
const RAD = Math.PI / 180;

/**
 * Keeps the angle from the horizontal inside [minDeg, 90 - minDeg], so the ball is
 * never almost horizontal (endless side-to-side) nor almost vertical (endless column).
 * Preserves |v| and the signs of vx/vy (a zero component takes the positive sign).
 */
export function enforceMinAngle({ vx, vy }, minDeg = 15) {
  const m = Math.hypot(vx, vy);
  if (m === 0) return { vx, vy };
  const sx = vx < 0 ? -1 : 1;
  const sy = vy < 0 ? -1 : 1;
  const min = minDeg * RAD;
  const a = Math.min(Math.PI / 2 - min, Math.max(min, Math.atan2(Math.abs(vy), Math.abs(vx))));
  return { vx: sx * m * Math.cos(a), vy: sy * m * Math.sin(a) };
}

/**
 * Counts bounces off walls/obstacles with no paddle or brick contact in between.
 * onBounce(v) returns null normally, or a slightly rotated velocity (same |v|) once the
 * count exceeds maxRepeats; the count then restarts. onContact() resets it.
 */
export function createStallDetector({ maxRepeats = 8, nudgeDeg = 7 } = {}) {
  let count = 0;
  let dir = 1;
  return {
    onBounce({ vx, vy }) {
      count += 1;
      if (count <= maxRepeats) return null;
      count = 0;
      dir = -dir; // alternate so repeated nudges don't drift one way
      const a = nudgeDeg * RAD * dir;
      const nudged = {
        vx: vx * Math.cos(a) - vy * Math.sin(a),
        vy: vx * Math.sin(a) + vy * Math.cos(a),
      };
      return enforceMinAngle(nudged);
    },
    onContact() {
      count = 0;
    },
    get count() {
      return count;
    },
  };
}
