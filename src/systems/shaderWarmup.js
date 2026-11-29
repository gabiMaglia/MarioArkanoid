// Phaser 4 compila una variante del shader de sprites por cada cantidad de texturas
// distintas en un lote (1TexCount ... 16TexCount), recien la primera vez que aparece.
// En juego eso pasa al romper un ladrillo (esquirlas + pickup suman texturas) y el
// compilado sincronico congela el frame (10 ms a >1 s medidos en Metal/ANGLE).
// Compilarlas todas durante la carga saca ese costo del juego.
// Depende de internals de Phaser 4.2.1 (BatchHandlerQuad); revisar al actualizar Phaser.

/** @returns {number} cantidad de variantes preparadas (0 con Canvas). */
export function warmBatchShaders(renderer) {
  const node = renderer?.renderNodes?.getNode?.('BatchHandlerQuad');
  if (!node?.programManager) return 0;
  // maxTexturesPerBatch ya refleja autoMobileTextures (1 en movil).
  const max = node.maxTexturesPerBatch;
  for (let count = 1; count <= max; count++) {
    node.finalizeTextureCount(count);
    node.programManager.getCurrentProgramSuite();
  }
  return max;
}
