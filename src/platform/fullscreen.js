// El Scale Manager de Phaser ya resuelve los prefijos (webkit/moz/ms) en
// device.fullscreen. iPhone Safari no expone la API: available=false y no hacemos nada.
export function canFullscreen(game) {
  return Boolean(game?.device?.fullscreen?.available);
}

export function toggle(game) {
  if (!canFullscreen(game)) return false;
  game.scale.toggleFullscreen();
  return true;
}
