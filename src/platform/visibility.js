// pagehide cubre iOS Safari, que no siempre dispara visibilitychange al cambiar de app.
export function watchVisibility({ onHidden, onVisible }) {
  const hidden = () => onHidden?.();
  const visible = () => onVisible?.();
  const onChange = () => (document.hidden ? hidden() : visible());
  const onPageShow = () => { if (!document.hidden) visible(); };

  document.addEventListener('visibilitychange', onChange);
  window.addEventListener('pagehide', hidden);
  window.addEventListener('pageshow', onPageShow);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
    window.removeEventListener('pagehide', hidden);
    window.removeEventListener('pageshow', onPageShow);
  };
}
