// Decisiones puras de la carga diferida de musica (sin Phaser): que se precarga y que se pide despues.

/** Pistas de nivel que NO se precargan: solo la del nivel 1 viaja en la carga inicial. */
export function deferredMusicKeys(levels) {
  return levels.slice(1).map((l) => l.music);
}

/** Entradas de AUDIO que PreloadScene debe cargar ya (todo menos la musica diferida). */
export function audioToPreload(audio, levels) {
  const deferred = new Set(deferredMusicKeys(levels));
  return Object.entries(audio).filter(([key]) => !deferred.has(key));
}

/** Pista a pedir en segundo plano al empezar `levelNumber`: la del siguiente nivel, si existe y falta. */
export function prefetchKey(levels, levelNumber, isCached) {
  const next = levels[levelNumber]?.music;
  return next && !isCached(next) ? next : null;
}

/** Que hacer con la musica del nivel al crearlo. */
export function musicAction({ cached, musicOn }) {
  if (!musicOn) return 'none';
  return cached ? 'play' : 'load';
}

/** Al terminar una carga diferida: suena solo si la escena sigue viva, es el mismo nivel y la musica esta activa. */
export function shouldStartLoaded({ alive, sameLevel, musicOn }) {
  return alive && sameLevel && musicOn;
}
