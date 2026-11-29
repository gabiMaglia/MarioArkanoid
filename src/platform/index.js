import './platform.css';
import { watchOrientation } from './orientation.js';
import { watchVisibility } from './visibility.js';
import { createOverlay } from './overlay.js';
import { nextMode, onTap } from './pauseLogic.js';

export { canFullscreen, toggle as toggleFullscreen } from './fullscreen.js';
export { resolutionConfig, resolutionFactor } from './resolution.js';

export function initPlatform(game, { onPause, onResume } = {}) {
  const tapOverlay = createOverlay('resume-overlay', 'Tocá para continuar');
  const state = { portrait: false, hidden: document.hidden, mode: 'playing' };

  const apply = (mode) => {
    const prev = state.mode;
    state.mode = mode;
    if (mode === prev) return;
    if (mode === 'paused') { tapOverlay.hide(); onPause?.(); }
    if (mode === 'awaiting-tap') tapOverlay.show();
    if (mode === 'playing') { tapOverlay.hide(); onResume?.(); }
  };
  const evaluate = () => apply(nextMode(state.mode, state));

  const orientation = watchOrientation((portrait) => { state.portrait = portrait; evaluate(); });
  const stopVisibility = watchVisibility({
    onHidden: () => { state.hidden = true; evaluate(); },
    onVisible: () => { state.hidden = false; evaluate(); },
  });
  tapOverlay.el.addEventListener('pointerup', () => apply(onTap(state.mode)));

  return {
    game,
    destroy() { orientation.destroy(); stopVisibility(); tapOverlay.destroy(); },
  };
}
