const reduced = matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.flowing-menu > *').forEach(row => {
  const label = document.createElement('span');
  label.className = 'flow-menu-label';
  label.textContent = row.textContent;
  const band = document.createElement('span');
  band.className = 'flow-band';
  band.setAttribute('aria-hidden','true');
  const track = document.createElement('span');
  track.className = 'flow-track';
  const part = document.createElement('span');
  const logo = document.getElementById(row.dataset.logo + '-icon').cloneNode(true);
  logo.removeAttribute('id');
  part.append(label.textContent, logo);
  for (let i=0; i<10; i++) track.append(part.cloneNode(true));
  band.append(track);
  row.replaceChildren(label,band);

  // One repeat travels at 60 pixels per second, including after a resize.
  new ResizeObserver(([entry]) => {
    track.style.setProperty('--pace', entry.contentRect.width/60 + 's');
  }).observe(track.firstChild);

  function follow(event) {
    if (reduced.matches || event.pointerType === 'touch') return;
    const box = row.getBoundingClientRect();
    const y = event.clientY - box.top - box.height/2;
    band.style.setProperty('--from', y < 0 ? '0%' : '100%');
    track.style.setProperty('--lift', y*.25+'px');
    track.style.setProperty('--push', (event.clientX-box.left-box.width/2)*.4+'px');
  }
  row.addEventListener('pointermove',follow);
  row.addEventListener('pointerleave',follow);
});
