// Inspired by Can Tastemel's cube interaction for lambda.ai — https://cantastemel.com
const canvas = document.querySelector('.cube-field');
const stage = canvas.parentElement;
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const faces = [
  [0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1],
  [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]
];
const points = Array.from({length:8}, () => [0, 0]);
let cells, width, height, pitch, pointer, wave, frame, last;
let waitingForHero = !!document.querySelector('#tv-intro');
if(waitingForHero) window.addEventListener('hero-settled',()=>{
  waitingForHero=false;
  refresh();
},{once:true});
let visible = false, time = 0;

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  pitch = Math.min(width, height) / 10;
  const cols = Math.ceil(width / pitch), rows = Math.ceil(height / pitch);
  cells = Array.from({length:cols * rows}, (_, i) => ({
    x: width / 2 + (i % cols - (cols - 1) / 2) * pitch,
    y: height / 2 + (Math.floor(i / cols) - (rows - 1) / 2) * pitch,
    tilt: 0, velocity: 0
  }));
  wave = pointer = null;
  refresh();
}

// Rotate the eight corners once, then draw only the camera-facing sides.
function cube(x, y, angle, glow) {
  const half = pitch * .41;
  if (Math.abs(angle) < .001 && !glow) {
    ctx.fillStyle = '#0b0b0c';
    ctx.strokeStyle = 'rgba(255,255,255,.38)';
    ctx.fillRect(x-half, y-half, half*2, half*2);
    ctx.strokeRect(x-half, y-half, half*2, half*2);
    return;
  }
  const c = Math.cos(angle), s = Math.sin(angle);
  const u = Math.cos(angle * .8), v = Math.sin(angle * .8);
  for (let i = 0; i < 8; i++) {
    const a = i & 1 ? half : -half;
    const b = i & 2 ? half : -half;
    const z = i & 4 ? half : -half;
    points[i][0] = x + a * c + z * s;
    points[i][1] = y + b * u - (z * c - a * s) * v;
  }
  ctx.strokeStyle = '#fff';
  for (const face of faces) {
    const a = points[face[0]], b = points[face[1]], d = points[face[2]], e = points[face[3]];
    const area = (b[0]-a[0])*(e[1]-a[1]) - (b[1]-a[1])*(e[0]-a[0]);
    if (area <= .001) continue;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.lineTo(...d);
    ctx.lineTo(...e);
    ctx.closePath();
    const shade = 1 - .6 * (1 - area / (4 * half * half));
    const tone = Math.round((11 + 244 * glow) * shade);
    ctx.fillStyle = `rgb(${tone},${tone},${Math.min(255,tone+1)})`;
    ctx.fill();
    ctx.globalAlpha = .38 + .62 * Math.min(1, Math.abs(angle) * 1.5 + glow);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function draw(now) {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  time += dt;
  ctx.clearRect(0, 0, width, height);
  const focus = pointer || {
    x: width * (.5 + .44 * Math.cos(time * .6)),
    y: height * (.5 + .34 * Math.sin(time * 1.15))
  };
  for (const cell of cells) {
    const {x,y} = cell;
    const distance = Math.hypot(x - focus.x, y - focus.y) / pitch;
    const brush = Math.max(0, 1 - distance / 3);
    const ripple = wave ? Math.max(0, 1 - Math.abs(Math.hypot(x-wave.x,y-wave.y) / pitch - (time-wave.start)*12)) : 0;
    const intro = Math.max(0, 1 - Math.abs(time * 3 - x / width * 2 - 1));
    const target = Math.max(brush, ripple, intro * .8) * Math.PI / 4;
    cell.velocity += ((target - cell.tilt) * 195 - 17 * cell.velocity) * dt;
    cell.tilt += cell.velocity * dt;
    if (reduced.matches) cell.tilt = cell.velocity = 0;
    cube(x, y, cell.tilt, ripple);
  }
  if (wave && (time-wave.start)*12 > Math.hypot(width,height)/pitch + 1) wave = null;
  if (!waitingForHero && !reduced.matches) frame = requestAnimationFrame(draw);
}

function refresh() {
  cancelAnimationFrame(frame);
  wave = null;
  last = performance.now();
  if (visible && cells && !document.hidden) frame = requestAnimationFrame(draw);
}

function position(event) {
  const bounds = canvas.getBoundingClientRect();
  return {x:event.clientX - bounds.left, y:event.clientY - bounds.top};
}
stage.addEventListener('pointermove', event => { pointer = position(event); });
stage.addEventListener('pointerleave', () => { pointer = null; });
stage.addEventListener('click', event => {
  if (!reduced.matches && !event.target.closest('a,button,svg')) {
    wave = {...position(event), start:time};
  }
});
new ResizeObserver(resize).observe(stage);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refresh();
}).observe(stage);
reduced.addEventListener('change', refresh);
document.addEventListener('visibilitychange', refresh);
