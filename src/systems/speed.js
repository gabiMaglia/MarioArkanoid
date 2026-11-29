// Progressive ball speed (px/s). Level is 1-based: level 1 adds no level bonus.
// Non-finite inputs count as 0; a NaN or +Infinity cap (the default) means "no cap" (never freeze the ball).
const num = (x) => (Number.isFinite(x) ? x : 0);

export function speedFor({ base, perBrick = 0, perLevel = 0, cap = Infinity, bricksBroken = 0, level = 1 }) {
  const raw = num(base) + num(perBrick) * Math.max(0, num(bricksBroken)) + num(perLevel) * Math.max(0, num(level) - 1);
  const c = Number.isNaN(cap) || cap === Infinity ? Infinity : Math.max(num(cap), 0);
  return Math.min(c, raw);
}
