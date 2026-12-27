// Vanilla TextPressure interaction inspired by Juan Fuentes and React Bits.
const greeting = document.querySelector(".pressure-greeting");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const text = greeting.textContent;
const letters = Array.from(text, (char, index) => {
  const span = document.createElement("span");
  span.textContent = char;
  span.dataset.letter = char;
  if (index > text.indexOf(" ")) span.className = "serif";
  span.setAttribute("aria-hidden", "true");
  return span;
});
greeting.replaceChildren(...letters);

let pointer = null, ripple = null, visible = false, frame;
const pressure = letters.map(() => .5);

function draw(now) {
  const wave = ripple && (now - ripple.start) / 700;
  if (wave >= 1) ripple = null;
  letters.forEach((letter, i) => {
    const x = (i + .5) / letters.length;
    const idle = .7 + .18 * Math.sin(now * .0026 - i * .85);
    let target = idle;
    if (ripple) {
      const distance = Math.abs(x - ripple.x) - wave * 1.2;
      target = Math.max(target, Math.exp(-distance * distance * 60));
    }
    if (letter === pointer) target = 0;
    pressure[i] += (target - pressure[i]) * .23;
    const p = pressure[i];
    const width = Math.round(90 + 10 * p);
    const weight = Math.round(145 + 575 * p);
    letter.style.fontVariationSettings = letter.classList.contains("serif")
      ? `"wght" ${weight}, "SOFT" ${Math.round(p * 100)}`
      : `"wdth" ${width}, "wght" ${weight}, "slnt" ${(-10 * p).toFixed(1)}`;
  });
  frame = requestAnimationFrame(draw);
}

function sync() {
  cancelAnimationFrame(frame);
  if (reduced.matches) letters.forEach(letter => letter.style.removeProperty("font-variation-settings"));
  else if (visible) frame = requestAnimationFrame(draw);
}

function position(event) {
  const box = greeting.getBoundingClientRect();
  return (event.clientX - box.left) / box.width;
}
greeting.onpointerover = event => {
  if (event.pointerType !== "touch") pointer = event.target;
};
greeting.onpointerleave = () => { pointer = null; };
greeting.onclick = event => {
  ripple = {x:event.detail ? position(event) : .5, start:performance.now()};
};
reduced.addEventListener("change", sync);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(greeting);
