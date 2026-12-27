let loading;

// The launcher stays outside the scrolling document and above the navigation dock.
const home = document.body.dataset.page === "home";
const overview = document.body.dataset.page === "portfolio";
const layer = document.createElement("aside");
layer.className = "six-widgets";
layer.setAttribute("aria-label", "Weather and animated widgets");
layer.innerHTML = `
  <button class="launcher" aria-label="Widgets" aria-expanded="true" aria-controls="widget-panel">
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" rx="2.5" fill="var(--accent)"/>
      <circle cx="18.5" cy="5.5" r="4.5" fill="var(--yellow)"/>
      <circle cx="5.5" cy="18.5" r="4.5" fill="var(--blue)"/>
      <rect x="14" y="14" width="9" height="9" rx="2.5" fill="#49d095"/>
    </svg>
  </button>
  <div id="widget-panel">
    <div class="widget-rail" id="widget-rail" role="group" aria-label="Select a widget to enlarge"></div>
  </div>`;
document.body.append(layer);
const launcher = layer.querySelector(".launcher");
const panel = launcher.nextElementSibling;
const rail = layer.querySelector(".widget-rail");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
let render, weather, clockTimer;
let drag, moved, selected, position, frame;
let wateredAt;
let elapsed = reduced.matches ? 3 : 0, last;
if (!home) try { position = JSON.parse(localStorage.getItem("widgetPosition")); } catch {}

function place(element, x, y) {
  element.style.left = Math.round(x) + "px";
  element.style.top = Math.round(y) + "px";
}

function layout() {
  const width = layer.clientWidth, height = layer.clientHeight;
  const inset = 8, gap = 5, handle = launcher.offsetWidth;
  const count = rail.children.length || 6;
  const compact = width < 780;
  const stage = document.querySelector(".portrait-stage");
  const room = stage ? Math.min(height, stage.clientHeight) : height;
  const maxSize = Math.floor((height - 2 * inset - gap * (count - 1)) / count);
  const preferred = compact ? Math.floor((room - 84) / count) : Math.round(room * .18);
  const size = Math.min(maxSize, compact ? 56 : 120, Math.max(30, preferred));
  const stack = size * count + gap * (count - 1);
  const topCorner = ["skills","certifications","achievements"].includes(document.body.dataset.page);
  const defaultX = topCorner ? width - handle - inset : home ? width - handle - 12 : width - inset - (compact ? handle : handle + size + inset);
  const searchSpace = document.querySelector('#project-gallery') ? 52 : 0;
  const defaultY = topCorner ? inset : home && stage
    ? stage.getBoundingClientRect().bottom + scrollY - handle - 10
    : stage ? stage.getBoundingClientRect().top + scrollY + inset + searchSpace : overview ? inset : 64;

  // Only the handle is constrained while dragging. The stack finds its own space.
  const x = Math.round(clamp(position ? position.x * width : defaultX, inset, width - handle - inset));
  const y = Math.round(clamp(position ? position.y * height : defaultY, inset, height - handle - inset));
  const bottom = y + handle / 2 > height / 2;
  const right = x + handle / 2 > width / 2;
  const verticalSpace = bottom ? y - inset : height - y - handle - inset;
  const vertical = (compact || position) && verticalSpace >= stack + inset;
  let railX, railY;
  if (vertical) {
    railX = x + (handle - size) / 2;
    railY = bottom ? y - stack - inset : y + handle + inset;
  } else {
    const toLeft = right && (compact || x + handle + 2 * inset + size > width);
    railX = toLeft ? x - size - inset : x + handle + inset;
    railY = bottom ? y + handle - stack : y;
  }
  railX = Math.round(clamp(railX, inset, width - size - inset));
  railY = Math.round(clamp(railY, inset, height - stack - inset));

  layer.style.setProperty("--tile", size + "px");
  layer.style.setProperty("--scale", size / 300);
  place(launcher, x, y);
  rail.style.gap = gap + "px";
  rail.style.translate = `${railX}px ${railY}px`;
  rail.style.transformOrigin = `${x + handle / 2 - railX}px ${y + handle / 2 - railY}px`;
  if (!selected) return;

  // Use the destination slot, even when the rail is still easing into place.
  const slotY = railY + selected.parentElement.offsetTop;
  const zoom = Math.min(336, width - size - 3 * inset, height - 2 * inset);
  const openLeft = railX + size / 2 > width / 2;
  const beside = openLeft ? railX - zoom - 12 : railX + size + 12;
  let targetX = clamp(beside, inset, width - zoom - inset);
  let targetY = clamp(slotY + (size - zoom) / 2, inset, height - zoom - inset);
  if (targetX < x + handle + inset && targetX + zoom > x - inset &&
      targetY < y + handle + inset && targetY + zoom > y - inset) {
    if (right && x >= zoom + 2 * inset) targetX = x - zoom - inset;
    else if (!right && width - x - handle >= zoom + 2 * inset) targetX = x + handle + inset;
    else if (verticalSpace >= zoom + inset) targetY = bottom ? y - zoom - inset : y + handle + inset;
  }
  selected.style.transform = `translate(${targetX - railX}px, ${targetY - slotY}px) scale(${zoom / 300})`;
}

function setExpanded(tile, expanded) {
  tile.setAttribute("aria-expanded", String(expanded));
  const toggle = tile.querySelector("#washer-toggle");
  if (!toggle) return;
  toggle.setAttribute("aria-expanded", String(expanded));
  if (!expanded && tile.contains(document.activeElement)) toggle.focus({preventScroll:true});
  tile.querySelector("#washer-controls").inert = !expanded;
}

function select(tile) {
  const previous = selected;
  if (previous) {
    setExpanded(previous, false);
    previous.style.removeProperty("transform");
  }
  selected = tile === previous ? null : tile;
  if (selected) {
    setExpanded(selected, true);
    layout();
    if (selected === rail.querySelector('.tile')) weather();
  }
}

function playback() {
  cancelAnimationFrame(frame);
  clearTimeout(clockTimer);
  if (!render || document.hidden || panel.inert) return;
  last = performance.now();
  render(elapsed, wateredAt);
  if (!reduced.matches) frame = requestAnimationFrame(tick);
  else clockTimer = setTimeout(playback, 1000 - Date.now() % 1000);
}

function tick(now) {
  if (now > last) {
    elapsed += (now - last) / 1000;
    last = now;
    render(elapsed, wateredAt);
  }
  frame = requestAnimationFrame(tick);
}

async function refreshStreak() {
  if (panel.inert || document.hidden) return;
  const count = rail.querySelector('#eN');
  if (!count) return;
  const tile = count.closest('button');
  try {
    const response = await fetch('/api/streak', {signal: AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error();
    const {days} = await response.json();
    if (!Number.isSafeInteger(days) || days < 0) throw new Error();
    const unit = document.createElement('small');
    unit.textContent = days === 1 ? ' day' : ' days';
    count.replaceChildren(String(days), unit);
    tile.setAttribute('aria-label', 'GitHub streak, ' + count.textContent);
  } catch {
    count.textContent = '–';
    tile.setAttribute('aria-label', 'GitHub streak unavailable');
  }
}

async function initWidgets() {
  const [{createSixWidgets}, {localWeather}] = await Promise.all([
    import('./demo.js?v=6'), import('./weather.js?v=1')
  ]);
  render = createSixWidgets(rail, playback);
  const names = ["Local weather — use my location","Departures","Monstera","Local time","GitHub streak","Washer"];
rail.querySelectorAll(".w").forEach((card,i) => {
  const slot = document.createElement("div");
  slot.className = "widget-slot";
  const tile = document.createElement(i === 5 ? "div" : "button");
  tile.className = "tile";
  tile.setAttribute("aria-label",names[i]);
  tile.setAttribute("aria-expanded","false");
  card.replaceWith(slot);
  slot.append(tile);
  tile.append(card);
  if (i === 0) weather = localWeather(tile, playback);
  if (i === 5) {
    card.querySelector("#washer-toggle").onclick = () => select(tile);
    return;
  }
  tile.onclick = event => {
    if (selected === tile && event.target.closest("#cBtn")) {
      wateredAt = elapsed;
      playback();
    } else select(tile);
  };
});

  layout();
  playback();
  refreshStreak();
  setInterval(refreshStreak, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', refreshStreak);
}

launcher.onpointerdown = e => {
  if (e.button || !e.isPrimary) return;
  e.preventDefault();
  launcher.focus({preventScroll:true});
  moved = false;
  select(null);
  drag = {x:e.clientX,y:e.clientY,left:launcher.offsetLeft,top:launcher.offsetTop};
  launcher.setPointerCapture(e.pointerId);
};
launcher.onpointermove = launcher.onpointerup = e => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!moved && Math.hypot(dx,dy) < 5) return;
  moved = true;
  position = {x:(drag.left + dx)/layer.clientWidth,y:(drag.top + dy)/layer.clientHeight};
  layout();
};
launcher.onlostpointercapture = () => {
  drag = null;
  if (moved) {
    position = {x:launcher.offsetLeft/layer.clientWidth,y:launcher.offsetTop/layer.clientHeight};
    if (!home) try { localStorage.setItem("widgetPosition",JSON.stringify(position)); } catch {}
  }
};
function setCollapsed(collapsed) {
  if (collapsed) select(null);
  panel.inert = collapsed;
  if (!collapsed && render) refreshStreak();
  if (!collapsed && !render) loading ??= initWidgets().catch(error => {
    loading = null;
    console.error(error);
    setCollapsed(true);
  });
  launcher.setAttribute("aria-expanded", String(!collapsed));
  launcher.setAttribute("aria-label", collapsed ? "Show widgets" : "Hide widgets");
  playback();
}

launcher.onclick = e => {
  if (moved && e.detail) return;
  setCollapsed(!panel.inert);
  if (!home) try { localStorage.setItem("widgetsCollapsed", String(panel.inert)); } catch {}
};
launcher.onkeydown = e => {
  if (e.key === "Home") {
    e.preventDefault();
    position = null;
    if (!home) try { localStorage.removeItem("widgetPosition"); } catch {}
    layout();
    return;
  }
  const delta = {ArrowUp:[0,-20], ArrowDown:[0,20], ArrowLeft:[-20,0], ArrowRight:[20,0]}[e.key];
  if (!delta) return;
  e.preventDefault();
  select(null);
  position = {x:(launcher.offsetLeft + delta[0])/layer.clientWidth, y:(launcher.offsetTop + delta[1])/layer.clientHeight};
  layout();
};
document.addEventListener("pointerdown",e => {
  if (selected && !layer.contains(e.target)) select(null);
});
document.addEventListener("keydown",e => {
  if (selected && e.key === "Escape") select(null);
});
reduced.addEventListener("change", playback);
document.addEventListener("visibilitychange",playback);
const observer = new ResizeObserver(layout);
observer.observe(layer);
const stage = document.querySelector(".portrait-stage");
if (stage) observer.observe(stage);
layout();
let collapsed = home || overview || document.body.dataset.page === "achievements" || Boolean(document.querySelector('#project-gallery'));
if (!home) try {
  const saved = localStorage.getItem("widgetsCollapsed");
  if (saved !== null) collapsed = saved === "true";
} catch {}
setCollapsed(collapsed);
