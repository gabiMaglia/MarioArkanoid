// Progressive ball speed (px/s). Level is 1-based: level 1 adds no level bonus.
export function speedFor({ base, perBrick = 0, perLevel = 0, cap = Infinity, bricksBroken = 0, level = 1 }) {
  const raw = base + perBrick * Math.max(0, bricksBroken) + perLevel * Math.max(0, level - 1);
  return Math.min(cap, raw);
}
