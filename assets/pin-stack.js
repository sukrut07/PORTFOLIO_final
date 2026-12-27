// Vanilla adaptation of the supplied ScrollStack depth and dimming effect.
const stack = document.querySelector('.pin-scroll');
const next = document.querySelector('.pin-next');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const day = 86400000;
const indiaTime = () => Date.now() + 19800000;
let cards = [], active = 0, loadedDay, timer;

function paint() {
  if (!cards.length || !stack.clientHeight) return;
  const height = stack.getBoundingClientRect().height;
  const progress = stack.scrollTop / height;
  active = Math.max(0, Math.min(cards.length - 1, Math.round(progress)));
  cards.forEach((card, i) => {
    const depth = reduced.matches ? 0 : Math.max(0, progress - i);
    const inset = depth * height;
    card.style.setProperty('--offset', reduced.matches ? '0px' : i*4+'%');
    card.style.transform = `translateY(${inset}px) scale(${Math.max(.8, 1 - depth * .05)})`;
    card.style.filter = 'brightness(' + Math.pow(.8, depth) + ')';
    card.inert = i !== active;
  });
  next.toggleAttribute('data-last',active === cards.length - 1);
  next.setAttribute('aria-label',active === cards.length - 1 ? 'First set of Pins' : 'Next set of Pins');
}

function go(index) {
  stack.scrollTo({top:index*stack.clientHeight,behavior:reduced.matches?'instant':'smooth'});
}
next.onclick = () => go((active+1)%cards.length);
stack.addEventListener('scroll',paint,{passive:true});
stack.addEventListener('keydown',event=>{
  const dir = {ArrowUp:-1,ArrowDown:1,PageUp:-1,PageDown:1}[event.key];
  if (!dir) return;
  event.preventDefault();
  stack.focus({preventScroll:true});
  go(Math.min(cards.length-1,Math.max(0,active+dir)));
});
reduced.addEventListener('change',paint);
new ResizeObserver(paint).observe(stack);

// Keep the menu stationary while the two outer panels scroll.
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

function render(pins) {
  cards = [];
  // Snap points occupy one panel each. Sticky cards share the full scroll range.
  for (let i=0;i+2<pins.length;i+=3) {
    const card = document.createElement('div');
    card.className = 'pin-card';
    const pin = pins[i+2];
    const a = document.createElement('a');
    a.href = pin.link;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', (pin.title || 'Saved Pin '+(i+3))+' · Open on Pinterest');
    const image = new Image();
    image.alt = '';
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => {image.onerror=null; image.src='assets/pokemon-wave.jpg'};
    image.src = pin.image;
    a.append(image);
    card.append(a);
    cards.push(card);
  }
  stack.replaceChildren(...cards.map(card => {
    const slot = document.createElement('div');
    slot.className = 'pin-slot';
    slot.append(card);
    return slot;
  }));
  stack.scrollTop = 0;
  next.hidden = cards.length < 2;
  paint();
}

async function refresh() {
  clearTimeout(timer);
  const today = Math.floor(indiaTime()/day);
  if (today !== loadedDay) {
    for (const url of ['/api/pins?day='+today, 'assets/pins.json']) {
      try {
        const response = await fetch(url);
        if (!response.ok) continue;
        const pins = await response.json();
        if (pins.length < 3) continue;
        // Advance by one full set each midnight, avoiding repeats on consecutive days.
        const start = (today * Math.min(9, Math.max(1, pins.length - 9))) % pins.length;
        render(pins.slice(start).concat(pins.slice(0,start)).slice(0,9));
        loadedDay = today;
        break;
      } catch { /* Use the saved public feed when the API is unavailable. */ }
    }
  }
  timer = setTimeout(refresh,loadedDay === today ? day - indiaTime()%day + 100 : 60000);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh()});
refresh();
