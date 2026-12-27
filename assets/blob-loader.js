// Keep palette controls usable while Three.js loads on first interaction.
const box = document.querySelector('.blob-box');
const palette = box.querySelector('.blob-palette');
const dots = palette.querySelectorAll('button');
for (const dot of dots) dot.style.setProperty('--tint', dot.value);
palette.hidden = false;
palette.onclick = event => {
  const dot = event.target.closest('button');
  if (dot) for (const other of dots) other.setAttribute('aria-pressed', String(other === dot));
};
const pending = new AbortController();
let loading, move, press;
function warm(event) {
  if (event.type === 'pointermove') move = event;
  if (event.type === 'pointerdown') press = event;
  loading ??= import('./blob-cursor.js?v=102').then(() => {
    pending.abort();
    if (box.matches(':hover') || press) {
      for (const e of [press, move]) {
        if (e?.target === box) box.dispatchEvent(new PointerEvent(e.type, e));
      }
    }
    move = press = null;
  }).catch(error => {
    loading = null;
    console.warn(error);
  });
}
for (const type of ['pointerenter','pointermove','pointerdown','focusin'])
  box.addEventListener(type, warm, {signal:pending.signal, passive:true});
for (const type of ['pointercancel','pointerup'])
  window.addEventListener(type, () => { press = null; }, {signal:pending.signal});
