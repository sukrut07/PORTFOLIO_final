const heading = document.querySelector("#hero-title");
const name = heading.querySelector(".name-text").textContent;
const clip = heading.querySelector("clipPath");
const button = heading.querySelector(".name-reel");
const video = button.querySelector("video");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const stage = heading.closest(".portrait-stage");
let visible = false;
let paused = reduced.matches;
let revealed = false;
let behindTV = !!document.querySelector('#tv-intro');
window.addEventListener('hero-enter', () => {
  behindTV = false;
  if (visible) sync();
}, {once:true});

// Use the same video coordinates for the greeting and the name.
const greeting = heading.querySelector(".hero-greeting");
const nameLine = heading.querySelector(".name-text");
const style = getComputedStyle(heading);
const font = `${style.fontWeight} 100px ${style.fontFamily}`;
const tracking = 100 * parseFloat(style.letterSpacing) / parseFloat(style.fontSize);
await Promise.allSettled([document.fonts.load(font, name), greeting && document.fonts.load("400 100px Geist", greeting.textContent)]);

const measure = document.createElement("canvas").getContext("2d");
measure.font = font;
measure.letterSpacing = tracking + "px";
const width = measure.measureText(name).width - tracking;
const intro = document.createElementNS(clip.namespaceURI, "text");
if (greeting) {
  intro.textContent = greeting.textContent;
  intro.style.font = '400 100px Geist, sans-serif';
  clip.append(intro);
}
let lineTransform;

function alignMask() {
  const bounds = heading.getBoundingClientRect();
  const bottom = nameLine.getBoundingClientRect();
  const em = parseFloat(style.fontSize);
  if (greeting) {
    const top = greeting.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(greeting).fontSize);
    const x = (top.left - bounds.left) / bounds.width;
    const y = (top.top - bounds.top + size * .78) / bounds.height;
    intro.setAttribute("transform", `translate(${x} ${y}) scale(${size / 100 / bounds.width} ${size / 100 / bounds.height})`);
  }
  lineTransform = `translate(0 ${(bottom.top - bounds.top) / bounds.height}) scale(${1/width} ${em / bounds.height / 100})`;
  paint();
}


const letters = Array.from(name, (char, i) => {
  const node = document.createElementNS(clip.namespaceURI, "text");
  node.textContent = char;
  const left = measure.measureText(name.slice(0, i + 1)).width - measure.measureText(char).width;
  clip.append(node);
  return () => {
    node.setAttribute("transform", `${lineTransform} translate(${left} 74)`);
  };
});

const motion = window.gsap;
const paint = () => letters.forEach(draw => draw());
alignMask();
new ResizeObserver(alignMask).observe(heading);
function sync() {
  if (visible && !behindTV && !revealed) {
    revealed = true;
    heading.classList.add("masked");
    button.hidden = false;
  }
  button.setAttribute("aria-label", (paused ? "Play" : "Pause") + (greeting ? " name animation" : " title animation"));
  if (behindTV || !visible || paused || document.hidden) video.pause();
  else video.play().catch(error => {
    if (error.name === "NotAllowedError") {
      paused = true;
      sync();
    }
  });
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(heading);

button.onclick = () => { paused = !paused; sync(); };
video.onerror = () => {
  button.hidden = true;
  heading.classList.remove("masked");
  heading.classList.add("name-fallback");
};
document.addEventListener("visibilitychange", sync);
reduced.onchange = () => {
  paused = reduced.matches;
  if (paused) {
    motion?.killTweensOf(video);
    motion?.set(video, { x: 0, y: 0 });
  }
  sync();
};

if (motion) {
  const moveX = motion.quickTo(video, "x", { duration: .8, ease: "power3.out" });
  const moveY = motion.quickTo(video, "y", { duration: .8, ease: "power3.out" });
  stage.addEventListener("pointermove", e => {
    if (paused || reduced.matches || e.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    moveX(((e.clientX - rect.left) / rect.width - .5) * 26);
    moveY(((e.clientY - rect.top) / rect.height - .5) * Math.min(18, button.clientHeight * .24));
  });
  stage.addEventListener("pointerleave", () => {
    if (!reduced.matches) { moveX(0); moveY(0); }
  });
}
