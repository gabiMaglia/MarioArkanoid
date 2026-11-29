import { createOverlay } from './overlay.js';

// Vertical solo molesta en pantallas táctiles: en escritorio no avisamos.
function readPortrait() {
  const mm = window.matchMedia ? (q) => window.matchMedia(q).matches : null;
  const touch = mm
    ? mm('(pointer: coarse)') || mm('(hover: none)')
    : navigator.maxTouchPoints > 0;
  if (!touch) return false;
  if (mm) return mm('(orientation: portrait)');
  const type = window.screen?.orientation?.type;
  return type ? type.startsWith('portrait') : window.innerHeight > window.innerWidth;
}

export function watchOrientation(onChange) {
  const overlay = createOverlay('rotate-overlay', 'Girá el teléfono');
  let portrait = null;

  const update = () => {
    const now = readPortrait();
    if (now === portrait) return;
    portrait = now;
    if (now) overlay.show(); else overlay.hide();
    onChange(now);
  };

  const unsubs = [];
  const listen = (target, type) => {
    if (!target?.addEventListener) return;
    target.addEventListener(type, update);
    unsubs.push(() => target.removeEventListener(type, update));
  };
  listen(window, 'resize');
  listen(window, 'orientationchange');
  listen(window.screen?.orientation, 'change');
  if (window.matchMedia) listen(window.matchMedia('(orientation: portrait)'), 'change');

  update();
  return {
    isPortrait: () => portrait,
    destroy() { unsubs.forEach((fn) => fn()); overlay.destroy(); },
  };
}
