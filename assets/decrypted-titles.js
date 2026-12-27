const navigation = '.navbar .wordmark,.navbar .primary a,.navbar summary';
const titles = navigation + ',.sling-label,h1:not(#hero-title),h2,h3,h4,.preview strong,.journey strong,.beyond-card-title,.node-title';
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+';
const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
const running = new Map();
const observed = new WeakSet();
// Pair bright accents with darker versions for the light theme.
const palette = [
  ['#ff7775', '#b52735'], ['#f9e880', '#805900'], ['#929aff', '#4546bd'],
  ['#64dfac', '#096947'], ['#ce9bff', '#8032ae'], ['#72dafa', '#00658c'],
  ['#ffab68', '#994308'], ['#ff96cc', '#ac2464'], ['#bbeb72', '#486812'],
  ['#86baff', '#225aab']
];
const navOrder = ['home', 'projects', 'experience', 'about', 'summary', 'skills',
  'achievements', 'certifications', 'contact', 'wordmark'];
let nextColor = 0;
const measure = document.createElement('canvas').getContext('2d');

function reveal(title) {
  if (reduced.matches || running.has(title)) return;
  const glyphs = [];
  const originals = [];
  let source = title;
  if (title.matches('summary')) {
    source = [...title.children].find(label => label.getClientRects().length);
    if (!source) return;
  } else if (!title.matches(navigation)) {
    source = title.querySelector(':scope > span:not([aria-hidden])') || title;
  }
  for (const node of [...source.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) continue;
    const line = document.createElement('span');
    line.style.pointerEvents = 'none';
    for (const char of node.data) {
      if (/\s|↗/.test(char)) {
        line.append(char);
        continue;
      }
      const glyph = document.createElement('span');
      glyph.textContent = char;
      glyphs.push(glyph);
      line.append(glyph);
    }
    originals.push([line, node]);
    node.replaceWith(line);
  }
  if (!originals.length) return;

  // Fit wide substitutions like W or @ into narrow letter positions.
  const style = getComputedStyle(source);
  measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const widths = Array.from(chars, char => measure.measureText(char).width);
  const slots = glyphs.map(glyph => glyph.getBoundingClientRect().width);

  let timer;
  function finish() {
    clearTimeout(timer);
    for (const [line, node] of originals) line.replaceWith(node);
    running.delete(title);
  }
  running.set(title, finish);
  let step = 0;
  function tick() {
    if (step >= glyphs.length || !title.isConnected) return finish();
    if (step) glyphs[step - 1].removeAttribute('data-cipher');
    for (let i = step; i < glyphs.length; i++) {
      if (step < 10 || i - step < 10) {
        const index = Math.floor(Math.random() * chars.length);
        glyphs[i].dataset.cipher = chars[index];
        glyphs[i].style.setProperty('--fit', Math.min(1, slots[i] * .92 / widths[index]));
      }
    }
    step++;
    timer = setTimeout(tick, 60);
  }
  tick();
}

const viewport = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) reveal(entry.target);
    else running.get(entry.target)?.();
  }
}, {threshold: .15});

function register(title) {
  if (observed.has(title)) return;
  observed.add(title);
  const key = title.dataset.nav || (title.matches('summary') ? 'summary' : title.classList[0]);
  const index = title.matches('.sling-label') ? 1 : title.matches(navigation) ? navOrder.indexOf(key) : nextColor++ % palette.length;
  if (index >= 0) {
    const [dark, light] = palette[index];
    title.style.setProperty('--cipher-dark', dark);
    title.style.setProperty('--cipher-light', light);
  }
  viewport.observe(title);
  if (title.matches('.sling-label')) {
    title.parentElement.addEventListener('pointerenter', () => reveal(title));
    title.parentElement.addEventListener('focusin', () => reveal(title));
  }
  if (title.matches(navigation)) {
    title.addEventListener('focus', () => {
      if (title.matches(':focus-visible')) reveal(title);
    });
  }
  title.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') reveal(title);
  });
}

document.querySelectorAll(titles).forEach(register);
// Project filters, skills and case studies insert new content after page load.
new MutationObserver(records => {
  for (const record of records) {
    for (const node of record.addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE || node.closest('[data-cipher]') || record.target.closest(titles)) continue;
      if (node.matches(titles)) register(node);
      node.querySelectorAll(titles).forEach(register);
    }
  }
}).observe(document.body, {childList:true, subtree:true});
reduced.addEventListener('change', () => running.forEach(stop => stop()));
