// Pointer-driven adaptation of the supplied SlingButton.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function setupSling(root, openGame) {
  const pad = root.querySelector('button');
  const arrow = pad.querySelector('svg');
  const fx = root.querySelector('.sling-fx');
  const arc = fx.querySelector('.charge');
  const hot = fx.querySelector('.hot');
  const band = fx.querySelector('.band');
  let grip, settling = false;

  function paint(x, y, progress) {
    const dist = Math.hypot(x, y);
    const angle = Math.atan2(y, x);
    const offset = Math.acos(Math.min(1, 8.5 / (dist || 1)));
    const path = [angle + offset, angle - offset].map(a => {
      const c = Math.cos(a), s = Math.sin(a);
      return 'M' + (24.5*c) + ',' + (24.5*s) + 'L' + (x+16*c) + ',' + (y+16*s);
    }).join('');
    for (const line of [band, hot]) line.setAttribute('d', path);
    hot.style.opacity = progress;
    fx.style.opacity = Math.min(1, dist / 8);
    arc.setAttribute('stroke-dasharray', progress + ' ' + (1-progress));
    arc.setAttribute('stroke-dashoffset', progress/2);
    arc.setAttribute('transform', 'rotate(' + (angle*180/Math.PI+180) + ')');
    root.classList.toggle('armed', progress === 1);
    pad.style.translate = x + 'px ' + y + 'px';
    arrow.style.rotate = dist > 3 ? (angle-Math.PI/2) + 'rad' : '';
  }

  function burst(angle) {
    for (let i=0; i<14; i++) {
      const dot = document.createElement('i');
      dot.className = 'sling-dot';
      root.append(dot);
      const a = angle + (Math.random()-.5) * Math.PI/3;
      const distance = i ? 34 + Math.random()*76 : 120;
      const end = 'translate(' + Math.cos(a)*distance + 'px,' + Math.sin(a)*distance + 'px) scale(.2)';
      dot.animate([{opacity:1,transform:'none'},{opacity:0,transform:end}],
        {duration:300,easing:'ease-out'}).onfinish = () => dot.remove();
    }
  }

  function settle(x, y, progress, fire) {
    settling = true;
    const duration = Math.max(75, Math.hypot(x,y)/2600*1000 + 50);
    const start = performance.now();
    let launched = false;
    function step(now) {
      const t = reduce.matches ? 1 : Math.min(1,(now-start)/duration);
      const scale = Math.cos(t*Math.PI) * (1-t);
      paint(x*scale, y*scale, progress*Math.abs(scale));
      if (fire && !launched && t >= .5) {
        launched = true;
        if (!reduce.matches) burst(x || y ? Math.atan2(-y,-x) : -Math.PI/2);
      }
      if (t < 1) requestAnimationFrame(step);
      else {
        root.classList.remove('pulling');
        settling = false;
        if (fire) openGame();
      }
    }
    requestAnimationFrame(step);
  }

  pad.onpointerdown = e => {
    if (grip || settling || e.button !== 0 || !e.isPrimary) return;
    grip = {id:e.pointerId, startX:e.clientX, startY:e.clientY, x:0, y:0, progress:0};
    pad.setPointerCapture(e.pointerId);
    root.classList.add('pulling');
  };
  function pull(e) {
    if (grip?.id !== e.pointerId) return;
    const x = e.clientX-grip.startX, y = e.clientY-grip.startY;
    const d = Math.hypot(x,y);
    // Keep a full pull reachable even when aiming toward a nearby screen edge.
    const roomX = x < 0 ? grip.startX : innerWidth - grip.startX;
    const roomY = y < 0 ? grip.startY : innerHeight - grip.startY;
    const limit = Math.max(48, Math.min(160,
      x ? (roomX - 8) * d / Math.abs(x) : Infinity,
      y ? (roomY - 8) * d / Math.abs(y) : Infinity));
    grip.progress = Math.min(1, d / limit);
    const ratio = Math.min(1, limit / (d || 1));
    grip.x = x * ratio;
    grip.y = y * ratio;
    paint(grip.x,grip.y,grip.progress);
  }
  function release(e) {
    if (!grip || (e && e.pointerId !== grip.id)) return;
    const up = e?.type === 'pointerup';
    if (up) pull(e);
    const {id,x,y,progress} = grip;
    grip = null;
    if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
    settle(x,y,progress,up && progress === 1);
  }
  pad.onpointermove = pull;
  pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = release;
  pad.onkeydown = e => { if (e.key === 'Escape') release(); };
}
