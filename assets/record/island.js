import { CHROME, KEYS, SHEEN_CHROME, SHEEN_DARK, TRACKS, drawDisc, fontsIn } from "./scene.js?v=3";

const stage = document.createElement("section");
stage.className = "record-island";
stage.setAttribute("aria-label", "Record Island");
const bars = '<span class="levels" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
const skip = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3v14l10-7zM14 3h2v14h-2z"/></svg>';
stage.innerHTML = `
  <button class="notch" aria-expanded="false" aria-controls="record-panel">
    <span class="vinyl"></span>${bars}
  </button>
  <div id="record-panel" inert>
    <div class="heading">
      <span class="state" role="status"></span>
      <button class="close-record" aria-label="Collapse player"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10L8 5L13 10" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>
    </div>
    <div class="deck">
      <button class="platter" aria-label="Pause record"><span class="vinyl"></span>
      <svg class="arm" viewBox="18 69 256 256" aria-hidden="true">
        <defs><linearGradient id="chrome-arm"><stop stop-color="#6e6e73"/><stop offset=".5" stop-color="#f2f2f7"/><stop offset="1" stop-color="#8e8e93"/></linearGradient></defs>
        <g data-part="arm" class="swing">
          <rect x="268" y="48" width="8" height="14" rx="2" fill="url(#chrome-arm)"/>
          <path d="M272 72L268 192L232 228" stroke="url(#chrome-arm)" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="220" y="222" width="20" height="9" rx="2" fill="url(#chrome-arm)" transform="rotate(-45 230 227)"/>
          <circle cx="272" cy="72" r="9" fill="#1c1c1e" stroke="url(#chrome-arm)" stroke-width="2"/>
          <circle cx="272" cy="72" r="3" fill="#d1d1d6"/>
        </g>
      </svg>
      </button>
      <div class="transport">
        <button class="previous" aria-label="Previous track">${skip}</button>
        <button class="play"><svg viewBox="0 0 20 20" aria-hidden="true"><path/></svg></button>
        <button class="next" aria-label="Next track">${skip}</button>
      </div>
    </div>
    <div class="queue">
      <div class="queue-heading">Queue <span class="count"></span>
        <button class="load" title="Add audio files to queue" aria-label="Add audio files to queue">+</button>
        <input type="file" accept="audio/*" multiple hidden>
      </div>
      <div class="tracks"></div>
      <div class="timeline">
        <input type="range" min="0" step="0.1" value="0" aria-label="Seek">
        <span class="elapsed"></span><span class="source"></span><span class="total"></span>
      </div>
    </div>
  </div>
  <span class="vinyl floating" hidden></span>`;
document.body.prepend(stage);
const find = selector => stage.querySelector(selector);
const notch = find(".notch");
const panel = find("#record-panel");
const platter = find(".platter");
const list = find(".tracks");
const seek = find("[type=range]");
const picker = find("[type=file]");
const floating = find(".floating");
const audio = new Audio();
audio.preload = "metadata";
const DISCS = Object.keys(CHROME);
const demos = KEYS.map(key => TRACKS[key]);
const blobUrls = new WeakMap();
let queue = demos.map(track => ({...track}));
let index = 0;
let playing = false;
let loadedTrack = null;
let elapsed = 0;
let last = performance.now();
let drag;
let failed = false;
const clock = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
const art = i => queue[i]?.disc || DISCS[i % DISCS.length];
const hasAudio = track => Boolean(track && (track.file || track.src));
function loadTrackSource(track) {
  if (!hasAudio(track) || loadedTrack === track) return;
  let url = track.src;
  if (track.file) {
    url = blobUrls.get(track.file);
    if (!url) {
      url = URL.createObjectURL(track.file);
      blobUrls.set(track.file, url);
    }
  }
  audio.pause();
  audio.src = url;
  loadedTrack = track;
}

// A small export of the first disc covers the 26px notch without loading
// three fonts or printing every full-size record on every navigation.
stage.style.setProperty('--' + art(0), 'url("assets/record/notch.webp")');
let fonts;
const requested = new Set();
function prepareDisc(disc) {
  if (requested.has(disc)) return;
  requested.add(disc);
  fonts ??= fontsIn();
  fonts.then(() => stage.style.setProperty('--' + disc, 'url("' + drawDisc(disc) + '")'));
}
function prepareDeck() {
  prepareDisc(art(index));
  for (let i = 0; i < queue.length; i++) prepareDisc(art(i));
}
notch.addEventListener('pointerenter', prepareDeck, {once:true});
notch.addEventListener('focus', prepareDeck, {once:true});
function cover(node, i) {
  const style = art(i);
  node.style.backgroundImage = "var(--" + style + ")";
  node.style.setProperty("--sheen", CHROME[style] ? SHEEN_CHROME : SHEEN_DARK);
}

function buildList() {
  find(".count").textContent = queue.length + (queue.length === 1 ? " track" : " tracks");
  list.replaceChildren(...queue.map((track, i) => {
    const row = document.createElement("button");
    row.className = "track";
    row.dataset.index = i;
    row.innerHTML = `<span class="vinyl"></span><span class="info"><strong></strong><small></small></span>
      <span class="time"></span>${bars}`;
    cover(row.firstChild, i);
    row.querySelector("strong").textContent = track.title;
    row.querySelector("small").textContent = track.artist;
    row.querySelector(".time").textContent = track.duration || "";
    row.title = track.title + " · Select or drag onto the turntable";
    row.onclick = () => i === index ? togglePlay() : select(i);
    return row;
  }));
}

function progress() {
  const duration = queue[index].length || 0;
  seek.disabled = !duration;
  seek.max = duration;
  seek.value = elapsed;
  seek.style.setProperty("--progress", (duration ? 100 * elapsed / duration : 0) + "%");
  seek.setAttribute("aria-valuetext", clock(elapsed) + " of " + clock(duration));
  find(".elapsed").textContent = clock(elapsed);
  find(".total").textContent = clock(duration);
}
function update() {
  syncTimer();
  const track = queue[index];
  stage.classList.toggle("spinning", playing);
  notch.setAttribute("aria-label", "Open record player · " + track.title);
  find(".state").textContent = failed ? "Cannot play file" : playing ? "Now spinning" : "Paused";
  find(".source").textContent = track.file ? "Added track" : track.src ? "On demand" : "Silent demo";
  find(".play path").setAttribute("d", playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 2v16l13-8z");
  for (const button of [platter, find(".play")]) {
    button.setAttribute("aria-label", (playing ? "Pause " : "Play ") + track.title);
  }
  for (const node of [notch.firstElementChild, platter.firstElementChild]) cover(node, index);
  Array.from(list.children).forEach((row, i) => {
    row.setAttribute("aria-current", String(i === index));
    row.querySelector(".time").textContent = queue[i].duration || "";
  });
  progress();
}
function setPlaying(value) {
  playing = value;
  last = performance.now();
  failed = false;
  const track = queue[index];
  if (value && hasAudio(track)) {
    const needLoad = loadedTrack !== track;
    loadTrackSource(track);
    if (needLoad && elapsed > 0) {
      const seekTo = elapsed;
      const syncStart = () => {
        if (loadedTrack === track && Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(seekTo, audio.duration);
        }
      };
      if (audio.readyState >= 1) syncStart();
      else audio.addEventListener("loadedmetadata", syncStart, {once:true});
    }
    const current = audio.src;
    audio.play().catch(error => {
      if (error.name === "AbortError" || current !== audio.src) return;
      failed = true;
      playing = false;
      update();
    });
  } else audio.pause();
  update();
}
function togglePlay() { setPlaying(!playing); }
function select(i) {
  index = (i + queue.length) % queue.length;
  elapsed = 0;
  prepareDisc(art(index));
  const track = queue[index];
  if (hasAudio(track)) loadTrackSource(track);
  else {
    audio.pause();
    loadedTrack = null;
  }
  setPlaying(true);
  const row = list.children[index];
  if (row.offsetTop < list.scrollTop || row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = row.offsetTop;
  }
}
audio.onloadedmetadata = () => {
  if (!Number.isFinite(audio.duration)) return;
  const track = queue[index];
  if (loadedTrack !== track) return;
  Object.assign(track, {length:audio.duration, duration:clock(audio.duration)});
  update();
};
audio.onended = () => select(index + 1);
find(".load").onclick = () => picker.click();
picker.onchange = () => {
  if (!picker.files.length) return;
  const start = queue.length;
  const added = Array.from(picker.files, (file, i) => ({
    file,
    title: file.name.replace(/\.[^.]+$/, ""),
    artist: "Added audio",
    disc: DISCS[(start + i) % DISCS.length]
  }));
  queue = queue.concat(added);
  picker.value = "";
  buildList();
  prepareDeck();
  select(start);
};

find(".previous").onclick = () => select(index - 1);
find(".next").onclick = () => select(index + 1);
find(".play").onclick = platter.onclick = togglePlay;
seek.oninput = () => {
  elapsed = seek.valueAsNumber;
  last = performance.now();
  const track = queue[index];
  if (hasAudio(track) && loadedTrack === track && audio.readyState >= 1) audio.currentTime = elapsed;
  progress();
};
// Built-in and added audio tracks advance via the media clock; silent demos fall back to a timer.
let timer;
function syncTimer() {
  clearTimeout(timer);
  if (!playing || document.hidden) return;
  const track = queue[index];
  if (panel.inert && hasAudio(track)) return; // audio.onended advances audio tracks
  const delay = panel.inert ? Math.max(1, ((track.length || 0) - elapsed)*1000) : 250;
  timer = setTimeout(advance, delay);
}
function advance() {
  if (!playing) return;
  const now = performance.now();
  const track = queue[index];
  if (hasAudio(track)) elapsed = loadedTrack === track ? audio.currentTime : elapsed;
  else elapsed += (now - last) / 1000;
  last = now;
  if (!hasAudio(track) && elapsed >= (track.length || 0)) select(index + 1);
  else {
    if (!panel.inert) progress();
    syncTimer();
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else advance();
});

function overPlatter(e) {
  const rect = platter.getBoundingClientRect();
  return Math.hypot(e.clientX - rect.x - rect.width/2, e.clientY - rect.y - rect.height/2) <= rect.width/2;
}
list.onpointerdown = e => {
  const row = e.target.closest(".track");
  if (!row || !e.isPrimary || e.button !== 0) return;
  drag = {row, id:e.pointerId, x:e.clientX, y:e.clientY, lifted:false};
  row.setPointerCapture(e.pointerId);
};
list.onpointermove = e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.lifted) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.lifted = true;
    cover(floating, Number(drag.row.dataset.index));
    floating.hidden = false;
    stage.classList.add("lifting");
  }
  const box = stage.getBoundingClientRect();
  floating.style.left = e.clientX - box.left + "px";
  floating.style.top = e.clientY - box.top + "px";
  platter.classList.toggle("target", overPlatter(e));
};
function finishDrag(e) {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const {row, lifted} = drag;
  drag = null;
  floating.hidden = true;
  stage.classList.remove("lifting");
  platter.classList.remove("target");
  if (lifted && e?.type === "pointerup") {
    // Suppress the synthetic click after a drop, including cancelled drops.
    const block = event => event.stopImmediatePropagation();
    row.addEventListener("click", block, {capture:true, once:true});
    setTimeout(() => row.removeEventListener("click", block, true), 0);
    if (overPlatter(e)) select(Number(row.dataset.index));
  }
}
list.onpointerup = list.onpointercancel = list.onlostpointercapture = finishDrag;

function expand(open, restoreFocus = true) {
  finishDrag();
  stage.classList.toggle("expanded", open);
  notch.setAttribute("aria-expanded", String(open));
  notch.inert = open;
  panel.inert = !open;
  advance();
  if (open) {
    prepareDeck();
    progress();
    find(".close-record").focus({preventScroll:true});
  } else if (restoreFocus) notch.focus({preventScroll:true});
}
notch.onclick = () => expand(true);
find(".close-record").onclick = () => expand(false);
function dismissOutside(event) {
  if (!panel.inert && !event.composedPath().includes(stage)) expand(false, false);
}
// Capture before other widgets handle their own gestures. Click covers keyboard activation.
document.addEventListener("pointerdown", dismissOutside, true);
document.addEventListener("click", dismissOutside, true);
document.addEventListener("keydown", e => {
  if (!panel.inert && e.key === "Escape") expand(false);
});
buildList();
update();
