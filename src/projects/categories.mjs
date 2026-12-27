import { catalog } from './catalog.mjs';

function category(id, label) {
  const projects = catalog
    .filter(project => project.categories.includes(id))
    .sort((a, b) => a.title.localeCompare(b.title, 'en'));
  const entries = projects.map(project => ({
    value:id + '/' + project.id, label:project.title, projectId:project.id
  }));
  const children = [{value:id, label:'All ' + label}];
  if (id === 'extra') {
    const games = new Set(['axiom_gameplay', 'godot_platformer', 'gravity', 'playpong', 'starfall']);
    children.push({
      value:'extra/games', label:'Games',
      children:entries.filter(entry => games.has(entry.projectId))
    }, ...entries.filter(entry => !games.has(entry.projectId)));
  } else {
    children.push(...entries);
  }
  return {id, label, children};
}

export const categories = [
  {id:'all', value:'all', label:'All'},
  category('ai', 'AI / ML'),
  category('stack', 'Full Stack'),
  category('vision', 'Vision'),
  category('tools', 'Tools'),
  category('extra', 'Extra')
];
