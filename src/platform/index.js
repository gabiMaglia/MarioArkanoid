import './platform.css';
import { watchOrientation } from './orientation.js';
import { watchVisibility } from './visibility.js';

export { canFullscreen, toggle as toggleFullscreen } from './fullscreen.js';
export { resolutionConfig, resolutionFactor } from './resolution.js';

// Solo reporta señales crudas; qué significa "pausado" lo decide systems/pauseState.js.
export function initPlatform(game, { onPortrait, onHidden } = {}) {
  const orientation = watchOrientation((portrait) => onPortrait?.(portrait));
  const stopVisibility = watchVisibility({
    onHidden: () => onHidden?.(true),
    onVisible: () => onHidden?.(false),
  });
  if (document.hidden) onHidden?.(true);

  return {
    game,
    destroy() { orientation.destroy(); stopVisibility(); },
  };
}
