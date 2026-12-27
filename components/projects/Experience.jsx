import {roleDetails} from './roleDetails';
import GhostFibers from './GhostFibers';
import Lenis from "lenis";
import {gsap} from "gsap";
import {useLayoutEffect, useEffect, useMemo, useRef, useState} from 'react';
import Folder from './Folder';
import SpotlightCard from './SpotlightCard';
import PatternWaves from './PatternWaves';
import PixelSnow from './PixelSnow';
import './Experience.css';

const logos = {
  'founding-engineer':'obliq.png',
  'intern-vled-labs':'vled.svg',
  'management-ecell':'ecell.png?v=2',
  'junior-animator':'vertex.png',
  'analyst-vankadel':'vankadel.svg',
  'member-amd':'amd.svg',
  'ambassador-launched':'launched.svg',
  'training-cisco':'cisco.svg',
  'apprentice-nsri':'nsri.svg',
  'contributor-osci':'osci.png',
  'open-source-swoc':'swoc.svg'
};
const openCardScale = 1.24;
const groups = [
  ['Internships','#3B82F6',['founding-engineer','intern-vled-labs']],
  ['Professional roles','#EF4444',['analyst-vankadel','member-amd','ambassador-launched']],
  ['College clubs','#FACC15',['management-ecell','junior-animator']],
  ['Open source','#16A34A',['contributor-osci','open-source-swoc']],
  ['Apprenticeships & training','#F97316',['training-cisco','apprentice-nsri']]
];
const shortNames = {
  'intern-vled-labs':'VLED Labs',
  'training-cisco':'Cisco',
  'contributor-osci':'OSCI',
  'open-source-swoc':'SWOC',
  'apprentice-nsri':'NSRI',
  'member-amd':'AMD',
  'ambassador-launched':'LaunchED'
};
function record(id){
  const role=window.careerTimelineItems?.find(item=>item.id===id);
  if(!role) return null;
  const company=role.organization.split(/ · | × | \(/)[0];
  return {...role,company,logo:logos[id] && 'assets/role-logos/'+logos[id],short:shortNames[id]||company};
}

function Logo({item}){
  return item.logo ? <img className={'org-logo '+item.id} src={item.logo} alt="" draggable="false"/> : <span className="org-logo" aria-hidden="true">↗</span>;
}
function Paper({item}){
  return <div className="role-paper">
    <strong>{item.short}</strong><Logo item={item}/>
    <span>{item.title}</span><small>{item.date} ↗</small>
  </div>;
}
function RoleCard({item,source,color,onClose}){
  const dialog=useRef(null);
  const dismiss=useRef(null);
  const details=roleDetails[item.id];
  useLayoutEffect(()=>{
    const panel=dialog.current;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const content=panel.querySelector('.role-content');
    const preview=panel.querySelector('.role-preview');
    const origin=source?.getBoundingClientRect();
    panel.showModal();
    const transformFrom=rect=>{
      const box=panel.getBoundingClientRect();
      const x=rect.left+rect.width/2-box.left-box.width/2;
      const y=rect.top+rect.height/2-box.top-box.height/2;
      return `translate(${x}px,${y}px) scale(${rect.width/box.width},${rect.height/box.height})`;
    };
    const animate=origin?.width && panel.animate && !reduced.matches;
    let grow,fade,paper,closing=false;
    if(animate){
      source.classList.add('role-origin');
      paper=preview.animate([{opacity:1},{opacity:0}],{duration:175,easing:'ease-out'});
      grow=panel.animate([{transform:transformFrom(origin)},{transform:'none'}],
        {duration:460,easing:'cubic-bezier(.2,.78,.16,1)'});
      fade=content.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
        {duration:280,delay:120,fill:'backwards',easing:'ease-out'});
    }
    dismiss.current=()=>{
      if(closing)return;
      closing=true;
      if(!animate || reduced.matches || !source.isConnected)return panel.close();
      const current=getComputedStyle(panel).transform;
      const opacity=getComputedStyle(content).opacity;
      const previewOpacity=getComputedStyle(preview).opacity;
      paper.cancel();
      paper=preview.animate([{opacity:previewOpacity},{opacity:0,offset:.55},{opacity:1}],
        {duration:300,fill:'forwards'});
      grow.cancel();
      fade.cancel();
      panel.classList.add('returning');
      fade=content.animate([{opacity},{opacity:0}],{duration:130,fill:'forwards'});
      grow=panel.animate([{transform:current},{transform:transformFrom(source.getBoundingClientRect())}],
        {duration:300,easing:'cubic-bezier(.45,0,.22,1)',fill:'forwards'});
      grow.onfinish=()=>panel.close();
    };
    return ()=>{
      paper?.cancel();
      grow?.cancel();
      fade?.cancel();
      source?.classList.remove('role-origin');
      source?.focus({preventScroll:true});
    };
  },[source]);
  const link=item.link||{url:'https://www.linkedin.com/in/sukrut-dusane-b44813386/details/experience/',label:'LinkedIn'};
  return <dialog className="role-dialog" ref={dialog} aria-labelledby="company-title" onClose={onClose}
    style={{'--role-color':color}}
    onCancel={event=>{event.preventDefault();dismiss.current()}}
    onClick={e=>{if(e.target===dialog.current)dismiss.current()}}>
    <div className="role-preview" aria-hidden="true"><Paper item={item}/></div>
    <button type="button" className="role-close" aria-label="Close details" onClick={()=>dismiss.current()}>×</button>
    <div className="role-scroll" tabIndex={0} aria-label="Experience details">
      <SpotlightCard theme="light" spotlightColor={color} intensity={0.12} spotlightSize={240}
        softness={0.7} shape="circle" borderGlow={0.6} proximity={80} smoothing={0.3} grain={0} ambient={false} flare>
        <div className="role-content">
          <div className="role-brand"><Logo item={item}/><div>
            <h2 id="company-title">{item.organization.split(' · ')[0]}</h2>
            <p className="role-term">{[item.date,item.mode].filter(Boolean).join(' · ')}</p>
          </div></div>
          <h3>{item.title}</h3>
          <p>{details.role}</p>
          <h4>My contributions</h4>
          <ul>{details.contributions.map(line=><li key={line}>{line}</li>)}</ul>
          <h4>Job-ready skills</h4>
          <dl>{details.skills.map(([skill,example])=><div key={skill}><dt>{skill}</dt><dd>{example}</dd></div>)}</dl>
          <div className="role-tags">{item.tags.map(t=><span key={t}>{t}</span>)}</div>
          <a href={link.url} target={link.url.startsWith('https')?'_blank':undefined} rel="noreferrer">{link.label} ↗</a>
        </div>
      </SpotlightCard>
    </div>
  </dialog>;
}
export default function Experience({directory}){
  const [active,setActive]=useState(null);
  const [selected,setSelected]=useState(null);
  const [size,setSize]=useState(1);
  const [cardScale,setCardScale]=useState(1);
  const grid=useRef(null);
  const layout=useRef(null), toggle=useRef(null), pane=useRef(null);
  const [expanded,setExpanded]=useState(false);

  useLayoutEffect(()=>{
    const motion=gsap.matchMedia();
    let stopScroll;
    motion.add({reduce:'(prefers-reduced-motion: reduce)',all:'all'},context=>{
      const duration=context.conditions.reduce ? 0 : .42;
      const [top,middle,bottom]=toggle.current.children;
      const animation=gsap.timeline({defaults:{ease:'power3.inOut',duration}});
      animation.to(layout.current,{'--reveal':expanded?1:0},0)
        .to(top,{y:expanded?6:0,rotation:expanded?45:0},0)
        .to(middle,{scaleX:expanded?0:1},0)
        .to(bottom,{y:expanded?-6:0,rotation:expanded?-45:0},0)
        .to(pane.current,{autoAlpha:expanded?1:0,x:expanded?0:-20,duration:duration*.7},0);
      if(!expanded || !duration) return;
      animation.fromTo(pane.current.querySelectorAll('li'),{opacity:0,x:-10},
        {opacity:1,x:0,duration:.28,stagger:.032,ease:'power2.out'},.14);
      const scroll=new Lenis({wrapper:pane.current,content:pane.current.firstElementChild,lerp:.12});
      const tick=time=>scroll.raf(time*1000);
      gsap.ticker.add(tick);
      stopScroll=()=>{gsap.ticker.remove(tick);scroll.destroy();stopScroll=null};
      return stopScroll;
    });
    // Preserve current transforms so a rapid toggle reverses smoothly.
    return ()=>{stopScroll?.();motion.kill(false)};
  },[expanded]);
  useEffect(()=>{
    const observer=new ResizeObserver(([{contentRect:{width,height}}])=>{
      const cols=width<480?1:width<705?2:3;
      const scale=Math.min(1.3,width/cols/315,Math.max(.88,(height-52)/440));
      setSize(scale);
      // Reserve room for the gap and the tilted outer corners.
      setCardScale(Math.min(openCardScale,(width/scale-40)/363));
    });
    observer.observe(grid.current);
    return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{
    if(!active || directory) return;
    const browser=grid.current.parentElement;
    const slot=grid.current.querySelector('.folder-slot[data-active=true]');
    const center=slot.offsetTop+slot.offsetHeight/2;
    const clearance=165*size;
    const top=Math.min(center-clearance,Math.max(browser.scrollTop,center+80*size-browser.clientHeight));
    browser.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },[active,directory,size]);

  const folders=useMemo(()=>directory?.folders || groups.map(([label,color,ids])=>{
    const items=ids.map(record).filter(Boolean).map(item=>({...item,content:<Paper item={item}/>}));
    return {label,color,items};
  }).filter(f=>f.items.length),[]);
  return <>
    {document.body.dataset.page==='certifications' ? (
      <GhostFibers glowColor="#8b5cf6" lineColor="#dfd1fc" secondaryColor="#6f4ac5"
        layers={3} threads={72} fiberStyle="dots" hoverEffect="focus" pulseOnClick />
    ) : document.body.dataset.page==='about' ?
      <PatternWaves preset="silk" color="#ffffff" backgroundColor="#0b0b0c"
        fade="edges" interactive cursorSize={50} cursorStrength={0.6}
        pattern="dot" wave="silk" spacing={9} markSize={0.95} depth={0.95}
        light={0} shine={0.8} contrast={1.2} speed={0.35} scale={1} direction={20}
        opacity={0.8} fadeSize={0.5} characters=".:-=+*#%@" intro paused={false}/> :
    <PixelSnow
      color="#ffffff"
      variant="snowflake"
      density={0.5}
      speed={1}
      wind={0.25}
      flakeSize={1}
      pixelSize={3}
      glow={0.8}
      mouseInteraction
      sway={0.5}
      twinkle={0.35}
      accumulate={false}
      depth={0.6}
      brightness={1}
      fade={0}
      opacity={0.405}
      intro
      lightMode={false}
    />}
    <div className="experience-layout" ref={layout}>
      <div className="role-tools">
        <button className="timeline-toggle" type="button" ref={toggle}
          aria-label={(expanded?'Close ':'Open ')+(directory?'section menu':'experience timeline')}
          aria-controls="career-panel" aria-expanded={expanded}
          onClick={()=>setExpanded(value=>!value)}>
          <i/><i/><i/>
        </button>
        <span>{active||directory?.title||'Experience'} <small>/ {active?'Choose a card':'Open a folder'}</small></span>
      </div>
      <div className="career-clip">
        <div id="career-panel" ref={pane} inert={!expanded} onKeyDown={event=>{
          if(event.key==='Escape'){setExpanded(false);toggle.current.focus()}
        }}>
      <ol className="career-list" aria-label={directory?'Section links':'Experience timeline'}>
        {directory ? directory.entries.map(entry=>
          <li key={entry.title}>
            <button type="button" onClick={entry.open}><strong>{entry.title}</strong></button>
          </li>) :
        window.linkedinOrder.map(record).filter(Boolean).map(item=>
          <li key={item.id} data-completed={/–\s+\w+ \d{4}$/.test(item.date)}>
            <button type="button" aria-haspopup="dialog" onClick={()=>setSelected(item)}>
              <small>{item.date}</small>
              <strong>{item.title}</strong>
              <span>{item.logo && <Logo item={item}/>}{item.organization.split(' · ')[0]}</span>
            </button>
          </li>
        )}
      </ol>
        </div>
      </div>
    <div className="role-browser">
      <div className="folder-grid" ref={grid}>
        {folders.map(({label,color,items})=><div key={label} className="folder-slot" data-active={active===label}>
          <Folder label={label} items={items} mode="flap" variant="solid" layout={directory ? "compact" : "spread"} openCardScale={directory ? undefined : items.length===3 ? cardScale : openCardScale} color={color}
            paperColor="#ffffff" tabPosition="right" openOn="click" size={size} frost={0.25} tilt={0.5}
            speed={1} bounce={0.4} peek intro draggable zoomOnClick={!!directory} theme="dark"
            open={active===label} closeOnOutsideClick={!selected}
            onOpenChange={open=>setActive(old=>open?label:old===label?null:old)}
            onItemClick={directory ? item=>item.open() : (item,index,source)=>setSelected({item,source,color})}/>
        </div>)}
      </div>
    </div>
    </div>
    {selected && <RoleCard {...selected} onClose={()=>setSelected(null)}/>}
  </>;
}
