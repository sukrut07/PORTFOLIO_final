const hanger = document.querySelector('.lanyard');
const swing = hanger.querySelector('.badge-swing');
const card = hanger.querySelector('.badge-card');
const front = card.querySelector('.badge-front');
const back = card.querySelector('.badge-back');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let angle = 0;
let tilt = 0, velocity = 0, spin = 0;
let drag, moved, frame, last;
let pull = 0, rebound = 0, yaw = 0;
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

function paint() {
  hanger.style.transform = `rotate(${angle}rad)`;
  hanger.style.setProperty('--pull', pull + 'px');
  hanger.style.setProperty('--twist', yaw * 2.3 + 'rad');
  swing.style.transform = `rotate(${tilt-angle}rad) perspective(650px) rotateY(${yaw}rad)`;
  card.style.setProperty('--glint', (50 + tilt * 90) + '%');
}

function animate(now) {
  const dt = Math.min(.03, (now-last)/1000);
  last = now;
  if (!drag) {
    velocity += (Math.sin(now/860) * .68 - 23 * Math.sin(angle) - 3.5 * velocity) * dt;
    angle += velocity * dt;
    rebound += (-130 * pull - 13 * rebound) * dt;
    pull += rebound * dt;
  }
  yaw += (clamp(velocity * .14 + angle * .36, .48) - yaw) * dt * 8;
  spin += ((angle * .82 - tilt) * 59 - 6 * spin) * dt;
  tilt += spin * dt;
  paint();
  frame = requestAnimationFrame(animate);
}

function start() {
  cancelAnimationFrame(frame);
  if (reduced.matches) {
    angle = tilt = velocity = spin = pull = rebound = yaw = 0;
    paint();
  } else if (!document.hidden) {
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }
}

card.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('a')) return;
  const button = event.target.closest('button');
  if (!button) return;
  button.setPointerCapture(event.pointerId);
  const length = hanger.offsetHeight + card.offsetHeight / 2;
  drag = {id:event.pointerId, length, time:event.timeStamp,
    x:event.clientX, y:event.clientY,
    startX:-(length+pull)*Math.sin(angle), startY:(length+pull)*Math.cos(angle)};
  moved = false;
  velocity = rebound = 0;
};
card.onpointermove = event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!moved && Math.hypot(dx,dy) < 4) return;
  moved = true;
  const x = drag.startX + dx, y = drag.startY + dy;
  const next = clamp(Math.atan2(-x, Math.max(1,y)), 1.05);
  const extension = clamp(Math.hypot(x,y) - drag.length, hanger.offsetHeight * .44);
  const dt = Math.max(8,event.timeStamp-drag.time) / 1000;
  velocity = clamp((next-angle)/dt, 3);
  rebound = clamp((extension-pull)/dt, 230);
  pull = extension;
  angle = next;
  drag.time = event.timeStamp;
  if (reduced.matches) { tilt = angle; paint(); }
};
card.onlostpointercapture = event => {
  if (event.pointerId !== drag?.id) return;
  if (event.timeStamp - drag.time > 80) velocity = rebound = 0;
  drag = null;
  if (reduced.matches) start();
};
card.onclick = event => {
  if (!event.target.closest('button') || (event.detail && moved)) return;
  const flipped = card.classList.toggle('flipped');
  front.inert = flipped;
  back.inert = !flipped;
  if (event.detail === 0) (flipped ? back.querySelector('button') : front).focus({preventScroll:true});
};
document.addEventListener('visibilitychange', start);
reduced.addEventListener('change', start);
start();
