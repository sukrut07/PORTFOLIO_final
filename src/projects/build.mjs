import { chromium } from 'playwright-core';
import { build, transform } from 'esbuild';
import { catalog } from './catalog.mjs';
import { detail } from './detail.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const evidence = JSON.parse(await readFile('evidence.json','utf8'));
const root = '../../public/assets/project-diagrams';
await mkdir(root,{recursive:true});
const resources = {};
const browser = process.argv.includes("--reuse-diagrams") ? null : await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'});
try {
  const page = await browser?.newPage({viewport:{width:1150,height:800}});
  await page?.addScriptTag({path:'node_modules/mermaid/dist/mermaid.min.js'});
  await page?.evaluate(()=>mermaid.initialize({
    startOnLoad:false,theme:'dark',fontFamily:'Arial, sans-serif',htmlLabels:false,
    flowchart:{htmlLabels:false,rankSpacing:40,nodeSpacing:32,curve:"basis",padding:12},
    sequence:{useMaxWidth:false,wrap:true,width:175,actorMargin:60,mirrorActors:false},
    themeCSS:'.cluster rect{fill:#15191c!important;stroke:#41484d!important}.cluster-label text{fill:#cdff39!important}.edgeLabel rect{fill:#15191c!important;opacity:1!important}.node rect{rx:7px;ry:7px}',
    themeVariables:{primaryColor:'#182010',primaryBorderColor:'#ceff00',lineColor:'#ceff00',
      primaryTextColor:'#ffffff',actorBkg:'#182010',actorBorder:'#ceff00',actorTextColor:'#fff',
      signalColor:'#ceff00',signalTextColor:'#fff',fontSize:'17px'}
  }));
  for(const p of catalog){
    const info=evidence[p.id] || {};
    const diagrams=detail(p);
    resources[p.id]={widths:{},charts:Object.keys(diagrams),github:info.publicUrl===p.github?p.github:null,
      preview:existsSync('../../public/assets/project-previews/'+p.id+'.jpg'),tools:info.tools||[]};
    for(const [key,src] of Object.entries(diagrams)){
      const svg=!page ? await readFile(`${root}/${p.id}-${key}.svg`,"utf8") : await page?.evaluate(async src=>{
        const {svg}=await mermaid.render('diagram',src);
        const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
        const el=doc.documentElement;
        if(el.localName!=='svg') throw Error('Invalid diagram '+src);
        el.removeAttribute('style');
        el.removeAttribute('width');
        el.removeAttribute('height');
        return new XMLSerializer().serializeToString(el);
      },src);
      resources[p.id].widths[key]=Math.ceil(Number(svg.match(/viewBox="([^"]+)"/)[1].split(' ')[2]));
      if(page) await writeFile(`${root}/${p.id}-${key}.svg`,svg);
    }
  }
} finally {await browser?.close()}
// Resolve all entries together so that React and animation dependencies are shared.
const result = await build({
  entryPoints:{
    'project-gallery':'gallery.jsx', 'experience-gallery':'ExperiencePage.jsx',
    'experience-heading':'experience-heading.jsx', 'contact-stack':'Contact.jsx',
    'about-bento':'About.jsx', 'skill-folders':'skillFolders.jsx',
    credentials:'Credentials.jsx', 'badge-wall':'BadgeBoard.jsx'
  },
  bundle:true, format:'esm', splitting:true, chunkNames:'chunks/[name]-[hash]',
  jsx:'automatic', minify:true, outdir:'../../public/assets', write:false,
  define:{PROJECT_DIAGRAMS:JSON.stringify(resources)}
});
await mkdir('../../public/assets/chunks',{recursive:true});
for (const file of result.outputFiles) {
  // Both galleries use project-gallery.css. Preserve the handcrafted badge-wall.css.
  if (file.path.endsWith('/experience-gallery.css')) continue;
  await writeFile(file.path.replace(/badge-wall\.css$/, 'badge-wall.peel.css'),file.contents);
}

// Let the HTML scanner discover static imports without waiting for each module.
// Contact and other dynamically imported tools stay on demand.
for (const name of ['projects','portfolio','qualifications','skills','certifications','participations','about']) {
  const path = '../../public/'+name+'.html';
  const html = (await readFile(path,'utf8')).replace(/  <!-- bundle preload -->[\s\S]*?  <!-- end preload -->\n/, '');
  const imports = new Set();
  for (const file of result.outputFiles) {
    const entry = file.path.split('/').pop();
    if (!entry.endsWith('.js') || !html.includes('src="assets/'+entry+'?')) continue;
    const version = html.split('src="assets/'+entry+'?')[1].split('"')[0];
    imports.add(entry+'?'+version);
    for (const [,chunk] of file.text.matchAll(/import(?:\{[^}]*\}from)?"\.\/(chunks\/chunk-[\w-]+\.js)"/g)) imports.add(chunk);
  }
  const links = [...imports].map(file=>'  <link rel="modulepreload" href="assets/'+file+'">').join('\n');
  await writeFile(path, html.replace('</head>', '  <!-- bundle preload -->\n'+links+'\n  <!-- end preload -->\n</head>'));
}

await build({entryPoints:['cover-worker.js'], bundle:true, format:'esm', minify:true,
  outfile:'../../public/assets/cover-worker.js'});

// Keep root-relative asset references and classic script bindings intact.
for (const [name, loader] of [['style','css'], ['script','js']]) {
  const source = await readFile('../'+name+'.'+loader, 'utf8');
  const {code} = await transform(source, {loader, minify:true});
  await writeFile('../../public/'+name+'.min.'+loader, code);
}
