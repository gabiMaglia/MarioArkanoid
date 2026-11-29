// Overlay DOM de texto plano (sin arte). Se crea una vez y se reutiliza.
export function createOverlay(id, text) {
  const el = document.createElement('div');
  el.id = id;
  el.className = 'platform-overlay';
  el.hidden = true;
  el.setAttribute('role', 'alert');
  el.textContent = text;
  document.body.appendChild(el);
  return {
    el,
    show: () => { el.hidden = false; },
    hide: () => { el.hidden = true; },
    destroy: () => el.remove(),
  };
}
