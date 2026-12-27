const controls = document.querySelector('.lanyard');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.createElement('div');
scene.className = 'lanyard-scene';
controls.before(scene);

async function init() {
  if (!reduced.matches) {
    try {
      const {mount} = await import('./lanyard-3d.js?v=103');
      const dispose = mount(scene, controls);
      if (dispose) {
        scene.firstChild.addEventListener('webglcontextlost', () => {
          dispose();
          fallback();
        }, {once:true});
        return;
      }
    } catch (error) {
      console.warn('Using lightweight badge', error);
    }
  }
  fallback();
}

function fallback() {
  scene.remove();
  import('./lanyard-fallback.js?v=2');
}
// Prepare the badge during the TV dive. Escape and WebGL failure skip the dive.
if (document.querySelector('#tv-intro:not([data-zooming])')) {
  const pending = new AbortController();
  const prepare = () => {
    pending.abort();
    init();
  };
  for (const event of ['hero-zoom', 'hero-enter'])
    window.addEventListener(event, prepare, {signal: pending.signal});
} else init();
