const banner = document.querySelector('#tree-banner');
const dialog = document.createElement('dialog');
dialog.id = 'garden-dialog';
dialog.setAttribute('aria-label', 'Garden Tree by MetalForge');
dialog.innerHTML = `
  <button type="button" aria-label="Close garden" class="garden-close">×</button>
  <div class="garden-tools">
    <div role="group" aria-label="Tree species"></div>
    <div role="group" aria-label="Season"></div>
  </div>`;
document.body.append(dialog);

const scene = document.createElement('div');
scene.className = 'garden-scene';
const settings = { species:'cherry', season:'winter', seed:107, controls:false, hint:false };
let tree;
async function mount() {
  try {
    // Module loading bypasses the bundle's automatic full-page demo.
    await import('./garden-tree.js');
    if (!scene.isConnected || tree) return;
    scene.replaceChildren();
    tree = window.MFTree.createTree(scene, settings, {maxDpr: navigator.hardwareConcurrency <= 4 ? 1 : 1.5});
    if (!tree) throw Error('WebGL unavailable');
  } catch (error) {
    console.warn(error);
    scene.textContent = 'Garden unavailable. Check WebGL 2 support and reload.';
  }
}
function button(parent, label, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.onclick = action;
  parent.append(el);
  return el;
}
function options(group, key, values) {
  for (const label of values) {
    const value = label.split(' ')[0].toLowerCase();
    const control = button(group, label, () => {
      settings[key] = value;
      tree?.set({[key]:value});
      for (const item of group.querySelectorAll('[aria-pressed]')) {
        item.setAttribute('aria-pressed', item === control);
      }
    });
    control.setAttribute('aria-pressed', settings[key] === value);
  }
}
const [species, seasons] = dialog.querySelectorAll('[role=group]');
options(species, 'species', ['Cherry','Maple','Pine','Weeping cherry','Ginkgo']);
options(seasons, 'season', ['Spring','Summer','Autumn','Winter']);
function regenerate() {
  settings.seed = (settings.seed + 1 + Math.floor(Math.random()*998)) % 999 || 999;
  tree?.set({seed:settings.seed});
}
button(seasons, 'New tree', regenerate);
function openGarden() {
  if (dialog.open) return;
  dialog.prepend(scene);
  dialog.showModal();
  mount();
}
window.addEventListener('open-garden', openGarden);
dialog.querySelector('.garden-close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onclose = () => {
  if (banner?.offsetWidth) banner.prepend(scene);
  else {
    tree?.dispose();
    tree = null;
    scene.remove();
  }
};
if (banner) {
  const expand = button(banner, 'Garden ↗', openGarden);
  expand.setAttribute('aria-haspopup','dialog');
  button(banner, 'New tree', regenerate);
  banner.style.containerType = 'inline-size';
  new ResizeObserver(() => {

    if (!dialog.open && banner.offsetWidth && !scene.isConnected) {
      banner.prepend(scene);
      mount();
    }
  }).observe(banner);
}
