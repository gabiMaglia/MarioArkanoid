// Los botones del HUD y los controles de la partida comparten el mismo puntero:
// el boton avisa aca para que ese toque no lance la pelota ni mueva la paleta.
// La reclamacion caduca rapido: si nadie la consume no debe tragarse un toque posterior.
const TTL_MS = 100;
let guardedId = null;
let claimedAt = 0;

export const uiGuard = {
  claim(pointerId, now = Date.now()) {
    guardedId = pointerId;
    claimedAt = now;
  },
  /** true una sola vez si el puntero fue reclamado por la UI hace poco. */
  consume(pointerId, now = Date.now()) {
    const hit = guardedId === pointerId && now - claimedAt <= TTL_MS;
    if (guardedId === pointerId) guardedId = null;
    return hit;
  },
};
