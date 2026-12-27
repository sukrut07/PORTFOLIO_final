import { memo, useMemo, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ProjectIndex } from './ProjectIndex';
import GooeyNav from './GooeyNav';
// Keep the shared gallery stylesheet in its original cascade order.
import './GhostFibers.css';
import './Folder.css';
import './SpotlightCard.css';
import './PatternWaves.css';
import './PixelSnow.css';
import './Experience.css';
import LetterGlitchEffect from './LetterGlitch';
import CircularCarousel from './CircularCarousel';
import { cover } from './covers';
import { catalog } from './catalog.mjs';
import './gallery.css';

import { categories } from './categories.mjs';

const noun = 'project';

const diagrams = PROJECT_DIAGRAMS;

const labels = {workflow:'Workflow diagram',architecture:'System architecture',sequence:'Sequence diagram'};

function Diagram({project,kind,onClose}) {
  const ref=useRef(null);
  const canvas=useRef(null);
  const zoom=useRef(1);
  function scale(factor,event){
    const panel=canvas.current;
    const rect=panel.getBoundingClientRect();
    const x=event ? event.clientX-rect.left : panel.clientWidth/2;
    const y=event ? event.clientY-rect.top : panel.clientHeight/2;
    const next=Math.max(1,Math.min(24,zoom.current*factor));
    const ratio=next/zoom.current;
    const left=(panel.scrollLeft+x)*ratio-x;
    const top=(panel.scrollTop+y)*ratio-y;
    zoom.current=next;
    panel.style.setProperty('--chart-size',next*100+'%');
    panel.classList.toggle('zoomed',next>1);
    panel.scrollTo(left,top);
  }
  useEffect(()=>{
    ref.current.showModal();
    const panel=canvas.current;
    function wheel(e){
      e.preventDefault();
      const units=e.deltaMode===1?16:e.deltaMode===2?panel.clientHeight:1;
      const delta=e.deltaY*units*(e.ctrlKey ? .01 : .0025);
      scale(Math.exp(-Math.max(-.6,Math.min(.6,delta))),e);
    }
    // Safari sends native gesture events for trackpad pinch.
    let previous=1;
    function pinch(e){
      e.preventDefault();
      if(e.type==='gesturechange')scale(e.scale/previous,e);
      previous=e.scale;
    }
    panel.addEventListener('wheel',wheel,{passive:false});
    panel.addEventListener('gesturestart',pinch,{passive:false});
    panel.addEventListener('gesturechange',pinch,{passive:false});
    return ()=>{
      panel.removeEventListener('wheel',wheel);
      panel.removeEventListener('gesturestart',pinch);
      panel.removeEventListener('gesturechange',pinch);
    };
  },[]);
  return <dialog className="study chart-window" ref={ref} aria-labelledby="chart-name" onClose={onClose}>
    <header>
      <div><small>{project.title}</small><h3 id="chart-name">{labels[kind]}</h3></div>
      <div className="chart-controls">
        <button aria-label="Zoom out" onClick={()=>scale(.8)}>−</button>
        <button className="zoom" aria-label="Zoom in" onClick={()=>scale(1.25)}>+</button>
        <button className="fit" onClick={()=>scale(0)}>Fit</button>
      </div>
      <button aria-label="Close diagram" onClick={()=>ref.current.close()}>×</button>
    </header>
    <div ref={canvas} tabIndex={0} className="canvas" aria-label="Scroll or pinch to zoom, drag to pan"
      onPointerDown={e=>{
        if(e.pointerType!=='mouse'||e.button!==0)return;
        const panel=e.currentTarget;
        panel.setPointerCapture(e.pointerId);
        const x=panel.scrollLeft+e.clientX,y=panel.scrollTop+e.clientY;
        panel.onpointermove=ev=>panel.scrollTo(x-ev.clientX,y-ev.clientY);
        panel.onlostpointercapture=()=>{panel.onpointermove=null};
      }}>
      <img draggable="false" src={'assets/project-diagrams/'+project.id+'-'+kind+'.svg?v=3'} alt={project.title+' '+labels[kind]}/>
    </div>
  </dialog>;
}

function Details({project:p, onClose}) {
  const dialog = useRef(null);
  const [chart,setChart] = useState(null);
  const data = diagrams[p.id];
  useEffect(() => { dialog.current.showModal(); }, []);
  return <>
    <dialog className="study" ref={dialog} onClose={onClose} aria-labelledby="study-title"
      onClick={e=>{if(e.target===dialog.current) dialog.current.close();}}>
      <article>
        <div className="study-toolbar">
          <span>Project overview</span>
          <button type="button" className="dismiss" aria-label={'Close '+noun} onClick={()=>dialog.current.close()}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3L13 13M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <div className="study-grid">
          <section className="study-intro">
            <h2 id="study-title">{p.title}</h2>
            <p>{p.description}</p>
            {p.award && <p className="award">★ {p.award}</p>}
            <div className="study-links">
              {data.github && <a href={data.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
              {p.demo && <a className="demo" href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
            </div>
          </section>
          <section className={'study-stack'+(data.preview?'':' wide')}>
            <h3>Tools &amp; technologies</h3>
            <ul>{[...new Set([...p.stack,...data.tools])].map(tool=><li key={tool}>{tool}</li>)}</ul>
          </section>
          {data.preview && <section className="study-preview">
            <img src={'assets/project-previews/'+p.id+'.jpg'} alt={p.title+' landing page'}/>
          </section>}
          <section className="workflows">
            <h3>View diagrammatic workflows</h3>
            {data.charts.map((kind,i)=><button key={kind} onClick={()=>setChart(kind)}>
              <small>0{i+1}</small>View {labels[kind].toLowerCase()}<span aria-hidden="true">↗</span>
            </button>)}
          </section>
        </div>
      </article>
    </dialog>
    {chart && <Diagram project={p} kind={chart} onClose={()=>setChart(null)}/>}
  </>;
}

// Carousel selection changes should not rebuild the background or its color array.
const LetterGlitch = memo(LetterGlitchEffect);
const glitchColors = ['#ffffff','#61dca3'];

function Gallery({slides}){
  const [filter,setFilter] = useState('all');
  const [query,setQuery] = useState('');
  const [parent, projectId] = filter.split('/');
  const category = categories.findIndex(c=>c.id===parent);
  const selectedProject = projectId && slides.find(project=>project.id===projectId);
  function updateFilter(value, text){
    if(value===filter && text===query) return;
    setFilter(value);
    setQuery(text);
    setActive(0);
  }
  const [active,setActive] = useState(0);
  const [selected,setSelected] = useState(null);
  const controls = useRef(null);
  const [browsing,setBrowsing] = useState(false);
  const words = query.trim().toLowerCase().split(/\s+/);
  const shown = useMemo(() => slides.filter(p=>{
    if (parent!=='all' && !p.categories.includes(parent)) return false;
    if (selectedProject && selectedProject.id !== p.id) return false;
    if (!query.trim()) return true;
    const text = [p.title,p.id,p.summary,p.description,p.award,...p.scope,...p.stack,
      ...p.categories.map(id=>categories.find(c=>c.id===id).label.replaceAll(' ',''))].join(' ').toLowerCase();
    return words.every(word=>text.includes(word));
  }), [slides, parent, selectedProject, query]);
  return <>
    <LetterGlitch glitchColors={glitchColors} glitchAmount={0.5} speed={1}
      flow={0.5} clickEffect="tear" baseColor="#ffffff" fontSize={14} spacing={0.6}
      density={0.9} baseOpacity={0.28} smooth edgeFade={0} centerFade={0}
      interactive cursorRadius={140} intro lightMode={false}/>
    <ProjectIndex noun={noun} categories={categories} filter={filter} query={query} count={shown.length}
      open={browsing} setOpen={setBrowsing} onFilter={value=>updateFilter(value,query)}
      onSearch={text=>updateFilter(filter,text)}/>
    <div className="showcase">
      {shown.length ? <CircularCarousel noun={noun} key={JSON.stringify([filter,query])} controls={controls} items={shown}
        preset="cylinder" intro={browsing || query ? 'none' : 'rise'} cardWidth={220} aspectRatio={1} speed={14}
        captions={false} gap={25} tilt={-5} curve={1} perspective={2500}
        autoplay={selected||browsing||shown.length===1?'off':'drift'} interval={3} direction="left"
        momentum={0.6} snap pauseOnHover focusOnClick draggable parallax={0.3}
        stretch={0.5} fadeColor="#000000" depthFade={0.55} innerShade={0.6} cornerRadius={12}
        onChange={setActive} onItemClick={setSelected}/> :
        <div className="no-projects" role="status">No matching {noun}s.
          <button onClick={()=>updateFilter('all','')}>Clear filters</button>
        </div>}
    </div>
    <div className="browse">
      {selectedProject && <button className="clear-subgroup" aria-label={'Clear '+selectedProject.title}
        onClick={()=>updateFilter(parent,query)}>{selectedProject.title} ×</button>}
      {shown.length>0 && <div className="project-transport">
        <button disabled={shown.length===1} aria-label={'Previous '+noun} onClick={()=>controls.current.stepBy(-1)}>←</button>
        <span>{String(active+1).padStart(2,'0')} / {shown.length}</span>
        <button disabled={shown.length===1} aria-label={'Next '+noun} onClick={()=>controls.current.stepBy(1)}>→</button>
      </div>}
    </div>
    <div className="catalog-bar">
      <GooeyNav items={categories} activeIndex={category} frame={false} color="#ceff00" activeTextColor="#000"
        onChange={i=>updateFilter(categories[i].id || 'all','')} />
    </div>
    {selected && <Details project={selected} onClose={()=>setSelected(null)}/>}
  </>;
}

const root = createRoot(document.getElementById('project-gallery'));
async function preparePrints() {
  if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
    let worker;
    try {
      worker = new Worker('assets/cover-worker.js?v=103', {type:'module'});
      const prints = await new Promise((resolve,reject) => {
        worker.onerror = reject;
        worker.onmessage = ({data}) => data ? resolve(data) : reject();
        worker.postMessage(catalog.map(({title,summary,award}) => ({title,summary,award})));
      });
      return catalog.map((project,i) => ({...project, src: URL.createObjectURL(prints[i])}));
    } catch {
      // Older browsers may lack font loading or canvas support in workers.
    } finally {
      worker?.terminate();
    }
  }
  await document.fonts.load('400 48px Manrope').catch(()=>{});
  // Limit concurrent canvas allocations and yield between groups of prints.
  const slides = [];
  for (let start = 0; start < catalog.length; start += 6) {
    const batch = catalog.slice(start, start + 6);
    slides.push(...await Promise.all(batch.map(async (project, i) => ({
      ...project, src: await cover(project, start + i)
    }))));
  }
  return slides;
}
preparePrints().then(slides => root.render(<Gallery slides={slides}/>));
