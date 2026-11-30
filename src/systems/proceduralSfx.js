import { GameState } from './GameState.js';
import { MAX_VOICES, SFX, createVoiceLimiter, jitter } from './sfxParams.js';

const limiters = Object.fromEntries(Object.entries(MAX_VOICES).map(([k, n]) => [k, createVoiceLimiter(n)]));
const noiseBuffers = new WeakMap();

// Usa el AudioContext de Phaser; con NoAudio/HTML5 o contexto suspendido no hace nada.
function usableContext(scene) {
  const ctx = scene.sound?.context;
  if (!ctx || typeof ctx.createOscillator !== 'function' || ctx.state !== 'running') return null;
  return ctx;
}

function noiseBuffer(ctx) {
  let buf = noiseBuffers.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.3), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buf);
  }
  return buf;
}

function voice(ctx, dest, p, pitch) {
  const t0 = ctx.currentTime;
  const t1 = t0 + p.dur;
  const env = (peak) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t1);
    g.connect(dest);
    return g;
  };

  if (p.noiseHz) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(p.noiseHz[0] * pitch, t0);
    filter.frequency.exponentialRampToValueAtTime(p.noiseHz[1] * pitch, t1);
    src.connect(filter).connect(env(p.noiseGain));
    src.start(t0);
    src.stop(t1);
  }

  const osc = ctx.createOscillator();
  osc.type = p.wave;
  osc.frequency.setValueAtTime(p.toneHz[0] * pitch, t0);
  osc.frequency.exponentialRampToValueAtTime(p.toneHz[1] * pitch, t1);
  osc.connect(env(p.toneGain));
  osc.start(t0);
  osc.stop(t1);
}

/** Efecto procedural; respeta la preferencia de Efectos y nunca lanza. */
export function playProcedural(scene, name) {
  try {
    if (!new GameState(scene.registry).sfxOn) return;
    const ctx = usableContext(scene);
    const p = SFX[name];
    if (!ctx || !p || !limiters[name].acquire(ctx.currentTime, p.dur)) return;
    voice(ctx, scene.sound.destination ?? ctx.destination, p, jitter());
  } catch {
    // El audio es accesorio: un fallo aqui nunca debe cortar la partida.
  }
}
