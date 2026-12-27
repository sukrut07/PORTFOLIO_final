// Vanilla adaptation of the supplied PulseHeart animation.
const heart = document.querySelector('.pulse-heart');
const pill = heart.querySelector('.pulse-heart__pill');
const glyph = heart.querySelector('path');
const digits = heart.querySelector('.pulse-heart__count');
const description = heart.querySelector('.pulse-heart__sr');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const format = new Intl.NumberFormat('en-US').format;
const seed = Number(digits.textContent.replaceAll(',', ''));
const vote = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
const storageKey = 'portfolio:heart-total:v2';
let liked = false;
let count = seed;
let frame, swell = 0;
let shared = false;

function show(animate = false) {
  const from = digits.dataset.value || format(seed);
  const to = format(count);
  heart.dataset.liked = String(liked);
  description.textContent = to + ' likes';
  if (from === to) return;
  digits.dataset.value = to;
  if (!animate || reduced.matches) {
    digits.textContent = to;
    return;
  }
  let i = 0;
  while (from[i] === to[i]) i++;
  const roll = document.createElement('span');
  const up = count > Number(from.replaceAll(',', ''));
  const suffixes = [from.slice(i), to.slice(i)];
  roll.textContent = (up ? suffixes : suffixes.reverse()).join('\n');
  digits.replaceChildren(from.slice(0, i), roll);
  const motion = roll.animate({transform:['translateY(0)', 'translateY(-1em)']}, {
    duration:350, direction:up ? 'normal' : 'reverse', easing:'cubic-bezier(.23,1,.32,1)', fill:'both'
  });
  motion.onfinish = () => { if (roll.isConnected) digits.textContent = to; };
}

function pulse(animate) {
  cancelAnimationFrame(frame);
  const initial = swell;
  const start = performance.now();
  let swapped = false;
  function tick(now) {
    const t = animate && !reduced.matches ? Math.min(1, Math.max(0, now - start) / 560) : 1;
    const u = (t - 1) / .6;
    swell = t < .4 ? 1 - (1 - initial) * (1 - t / .4) ** 3 : -2.7 * u ** 3 - 1.7 * u ** 2;
    glyph.setAttribute('transform', 'translate(12 12) scale(' + (1 - .7 * swell) + ') translate(-12 -12)');
    pill.style.transform = 'scale(' + (1 - .03 * swell) + ')';
    if (!swapped && t >= .4) {
      swapped = true;
      show(animate);
    }
    if (t < 1) frame = requestAnimationFrame(tick);
    else {
      frame = null;
      glyph.removeAttribute('transform');
      pill.style.transform = '';
      show();
    }
  }
  tick(start);
}

async function request(options) {
  const response = await fetch('/api/hearts', {cache:'no-store', ...options});
  if (!response.ok) throw Error('Counter unavailable');
  const data = await response.json();
  if (!Number.isSafeInteger(data.count)) throw Error('Invalid count');
  return data.count;
}
function localCount() {
  try { return Math.max(seed, Number(localStorage.getItem(storageKey)) || seed); }
  catch { return count - Number(liked); }
}
// Serialize changes so a fast second click cannot be overtaken by the first.
let pending = request().then(value => {
  shared = true;
  count = value + Number(liked);
}).catch(() => {
  count = localCount() + Number(liked);
}).finally(() => { if (!frame) show(); });

heart.onclick = event => {
  liked = !liked;
  const next = liked;
  count += liked ? 1 : -1;
  heart.setAttribute('aria-pressed', String(liked));
  pulse(event.detail !== 0);
  pending = pending.then(async () => {
    if (shared) {
      const saved = await request({
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({vote, liked:next}), keepalive:true
      });
      if (liked === next) count = saved;
    } else {
      const saved = Math.max(seed, localCount() + (next ? 1 : -1));
      try { localStorage.setItem(storageKey, saved); } catch { return; }
      if (liked === next) count = saved;
    }
    if (!frame) show();
  }).catch(() => {
    if (liked !== next) return;
    liked = !next;
    count += liked ? 1 : -1;
    heart.setAttribute('aria-pressed', String(liked));
    pulse(false);
    description.textContent = 'Could not save the like. Please try again.';
  });
};
