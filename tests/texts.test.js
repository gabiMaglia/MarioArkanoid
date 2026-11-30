import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HUD_TEXT, PAUSE_TEXT, DISCLAIMER_SHORT } from '../src/config/texts.js';

// SuperMario256.ttf (cmap revisado con fontTools): ASCII imprimible salvo & ` { } ~;
// sin tildes, ñ, ¿, ¡ ni raya. Lo que falta cae en otra fuente y se ve roto.
const FONT_SAFE = /^[\x20-\x25\x27-\x5f\x61-\x7a\x7c]*$/;

test('HUD en español', () => {
  assert.deepEqual(HUD_TEXT, {
    lives: 'Vidas: ',
    level: 'Nivel: ',
    score: 'Puntos: ',
    fullscreen: '[ Pantalla completa ]',
    pause: '[ Pausa ]',
  });
  assert.equal(PAUSE_TEXT, 'PAUSA - toca o P para seguir');
});

test('todos los textos usan solo glifos de la fuente del juego', () => {
  for (const text of [...Object.values(HUD_TEXT), PAUSE_TEXT]) {
    assert.match(text, FONT_SAFE, `glifo fuera de la fuente en "${text}"`);
  }
});

// El aviso de IP usa fuente del sistema (con tildes y ©), no SuperMario256.
test('el aviso corto de derechos nombra a Nintendo y declara que no es comercial', () => {
  assert.match(DISCLAIMER_SHORT, /Nintendo/);
  assert.match(DISCLAIMER_SHORT, /sin fines de lucro/);
});
