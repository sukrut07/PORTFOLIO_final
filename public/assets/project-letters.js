const word = document.querySelector('#hero-title svg');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

word.addEventListener('pointerdown', event => {
  const letter = event.target;
  if (!letter.matches('path') || event.button !== 0 || letter.hasAttribute('data-dragging')) return;
  event.preventDefault();
  letter.setPointerCapture(event.pointerId);

  // Move a viewport-sized copy of the glyph above the gallery and fixed navigation.
  const origin = letter.getBoundingClientRect();
  const box = letter.getBBox();
  const overlay = document.createElementNS(word.namespaceURI, 'svg');
  overlay.classList.add('floating-letter');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('viewBox', [box.x, box.y, box.width, box.height].join(' '));
  for (const key of ['left', 'top', 'width', 'height']) overlay.style[key] = origin[key] + 'px';
  const copy = letter.cloneNode();
  copy.removeAttribute('transform');
  overlay.append(copy);
  document.body.append(overlay);
  letter.setAttribute('data-dragging', '');

  const listeners = new AbortController();
  const options = {signal: listeners.signal};
  function move(e) {
    if (e.pointerId !== event.pointerId) return;
    overlay.style.transform = `translate(${e.clientX - event.clientX}px, ${e.clientY - event.clientY}px)`;
  }
  function restore() {
    overlay.remove();
    letter.removeAttribute('data-dragging');
  }
  function release(e) {
    if (e.pointerId != null && e.pointerId !== event.pointerId) return;
    listeners.abort();
    if (letter.hasPointerCapture(event.pointerId)) letter.releasePointerCapture(event.pointerId);
    if (reducedMotion.matches || !overlay.style.transform || e.type !== 'pointerup') return restore();
    const home = letter.getBoundingClientRect();
    overlay.animate([
      {transform: overlay.style.transform},
      {transform: `translate(${home.left - origin.left}px, ${home.top - origin.top}px)`}
    ], {duration: 520, easing: 'cubic-bezier(.22, 1.35, .36, 1)'}).finished.then(restore, restore);
  }
  letter.addEventListener('pointermove', move, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    letter.addEventListener(type, release, options);
  }
  window.addEventListener('blur', release, options);
});
