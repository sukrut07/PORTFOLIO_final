import {createRoot} from 'react-dom/client';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import Folder from './Folder';
import GhostFibers from './GhostFibers';
import TargetCursor from './TargetCursor';
import extras from './extraCredentials.json';
import './Credentials.css';

import {SiAnthropic,SiCisco,SiHp,SiInfosys,SiTcs,SiCodecademy,SiSamsung,SiNasa,SiIeee,SiAlgorand,SiHedera} from 'react-icons/si';

// Lower ranks appear first. Preserve the original order within each rank.
const issuers=[
  [/^AWS/, 'assets/issuer-logos/aws.svg', 1],
  [/^Google Cloud/, 'assets/skill-logos/google-cloud.svg', 2],
  [/^Cisco/, SiCisco, 3, '#44c7f4'],
  [/^OpenAI/, 'assets/issuer-logos/openai.svg', 3],
  [/^Anthropic/, SiAnthropic, 3],
  [/^IBM/, 'assets/issuer-logos/ibm.svg', 3],
  [/^Codecademy/, SiCodecademy, 3],
  [/^Infosys/, SiInfosys, 4, '#48bbff'],
  [/^HP LIFE/, SiHp, 4, '#36baff'],
  [/^TCS/, SiTcs, 4],
  [/^Samsung/, SiSamsung],
  [/^Adobe/, 'assets/issuer-logos/adobe.svg'],
  [/^NASA/, SiNasa],
  [/^IEEE/, SiIeee],
  [/^Algorand/, SiAlgorand],
  [/^The Hashgraph/, SiHedera],
  [/^upGrad/, 'upgrad'],
  [/^Simplilearn/, 'skillup']
];
function IssuerLogo({brand}){
  if(!brand) return null;
  const [,Mark,,color]=brand;
  if(typeof Mark!=='string') return <Mark aria-hidden="true" color={color || '#fff'}/>;
  if(!Mark.includes('/')){
    const source=Mark==='upgrad'?'cybersecurity_upgrad_cert':'database_mysql_cert_preview';
    return <span className={'wordmark-'+Mark} style={{backgroundImage:'url(assets/'+source+'.png)'}} aria-hidden="true"/>;
  }
  return <img alt="" src={Mark}/>;
}

const archive=document.querySelector('#course-records').content;
const courses=Array.from(archive.querySelectorAll('[data-cert-src]'),card=>{
  const {certSrc:src,certDoc:doc,certTitle:title,certMeta:meta}=card.dataset;
  const group=card.closest('section').getAttribute('aria-labelledby').slice(4);
  return {src,doc,title,meta,group,summary:card.querySelector('.compact-cert-meta').textContent.trim(),
    category:/badge/i.test(src)?'Skill badge':/Exam Prep/.test(title)?'Exam preparation':'Certificate'};
});
const groups=[
  ['hack','Hackathons','#4889fb'],['comp','Competitions','#ff655d'],
  ['ai','AI & GenAI','#ffd04c'],['ml','ML & Data','#36cb86'],
  ['prog','Programming','#ab87ff'],['cloud','Cloud & Skills','#ff97c6']
].map(([id,label,color])=>{
  const items=[...courses,...extras].filter(item=>item.group===id).map(item=>({
    ...item,alt:item.title,brand:issuers.find(([pattern])=>pattern.test(item.meta))
  }));
  if(id!=='hack' && id!=='comp'){
    items.sort((a,b)=>(a.brand?.[2]??5)-(b.brand?.[2]??5));
  }
  const papers=[1,2].map(()=>({title:label,content:<span aria-hidden="true"/>}));
  return {id,label,color,items,papers};
});
const gallery=document.getElementById('project-gallery');
function fromHash(){return groups.find(g=>location.hash==='#cat-'+g.id)}
function Viewer({group,back}){
  const grid=useRef(null);
  const dialog=useRef(null);
  const [record,setRecord]=useState(null);
  useLayoutEffect(()=>{
    grid.current.focus({preventScroll:true});
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting);
      visible.forEach(({target},i)=>{
        target.style.animationDelay=i*65+'ms';
        target.classList.add('in-view');
        observer.unobserve(target);
      });
    },{root:grid.current});
    Array.from(grid.current.children).forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{
    if(record) dialog.current.showModal();
  },[record]);
  return <div className="credential-viewer">
    <header><span>{group.label}</span>
      <div className="credential-nav">
        <button className="cursor-target" aria-label="Back to folders" onClick={back}>←</button>
      </div>
    </header>
    <div className="award-grid" ref={grid} tabIndex={-1} aria-label={group.label} role="region">
      {group.items.map(item=>{
        const [issuer,date]=item.meta.split(' • ');
        return <button key={item.doc || item.title} className="award-card cursor-target"
          aria-label={'View '+item.title+', '+item.meta+(item.win?', '+item.category:'')} aria-haspopup="dialog" onClick={()=>setRecord(item)}>
          <span className="award-row">
            {item.brand && <span className="issuer-name"><IssuerLogo brand={item.brand}/></span>}
            <span><b>{issuer}</b><time>{date.split(' ').pop()}</time></span>
          </span>
          {item.win && <span className="win-star" aria-hidden="true" title={item.category}>★</span>}
          <strong>{item.title}</strong>
          <span className="award-summary">{item.summary}</span>
          {item.src && <span className="award-preview"><img loading="lazy" src={item.src} alt=""/></span>}
        </button>
      })}
    </div>
    <dialog className="award-dialog" ref={dialog} aria-labelledby="award-title" onClose={()=>setRecord(null)}
      onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}>
      {record && <div>
        <button autoFocus className="award-x" aria-label="Close preview" onClick={()=>dialog.current.close()}>×</button>
        <b className="issuer-name">{record.win && <span className="win-star" aria-hidden="true">★</span>}<IssuerLogo brand={record.brand}/>{record.category}</b>
        {/* Certificate title stays readable during the page heading animation. */}<div role="heading" aria-level="2" id="award-title">{record.title}</div>
        <p>{record.meta}</p><p>{record.summary}</p>
        {record.src && <img alt={record.title} src={record.src}/>}
        {record.doc && <div className="award-links">
          {record.organizerDoc && <a href={record.organizerDoc} target="_blank" rel="noopener noreferrer">Organizer PDF ↗</a>}
          <a href={record.doc} target="_blank" rel="noopener noreferrer">Open original {/\.pdf$/i.test(record.doc)?'PDF':'image'} ↗</a>
        </div>}
      </div>}
    </dialog>
  </div>
}
function Credentials(){
  const [active,setActive]=useState(fromHash);
  const [rect,resize]=useState({width:gallery.clientWidth,height:gallery.clientHeight});
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>resize(entry.contentRect));
    observer.observe(gallery);
    return ()=>observer.disconnect();
  },[]);
  function choose(group){
    history.replaceState(null,'',location.pathname+location.search+(group?'#cat-'+group.id:''));
    setActive(group);
    if(!group) requestAnimationFrame(()=>document.getElementById('tray-'+active.id)?.querySelector('.folder-stage').focus({preventScroll:true}));
  }
  useEffect(()=>{
    const change=()=>setActive(fromHash());
    const escape=e=>{if(active && e.key==='Escape' && !e.defaultPrevented && !document.querySelector(".award-dialog[open]") && !document.querySelector('.modal:not([hidden])'))choose(null)};
    window.addEventListener('hashchange',change);
    window.addEventListener('keydown',escape);
    return ()=>{window.removeEventListener('hashchange',change);window.removeEventListener('keydown',escape)};
  },[active]);
  const cols=rect.width<710 && rect.height>420?2:3;
  const rows=groups.length/cols;
  const width=Math.min(rect.width,1170);
  const cell=rect.height/rows;
  const size=Math.max(.3,Math.min(1,width/cols/292,(cell-42)/213));
  return <>
    <TargetCursor container={gallery} targetSelector=".folder-stage, .cursor-target" cursorColorOnTarget="#ffffff"/>
    <GhostFibers glowColor="#8b5cf6" lineColor="#dfd1fc" secondaryColor="#6f4ac5"/>
    <div className="credential-desk" data-viewing={!!active} style={{'--accent-folder':active?.color}}>
      {groups.map((group,i)=>{
        const selected=active===group;
        const x=(rect.width-width)/2+width*(i%cols+.5)/cols;
        const y=cell*(Math.floor(i/cols)+.5)-12;
        return <div className="credential-tray" key={group.id} id={'tray-'+group.id}
          data-selected={selected} inert={!!active && !selected}
          style={{left:selected?32:x,top:selected?32:y,'--mini':Math.min(1,39/(224*size)),'--tint':group.color}}>
          <Folder label={group.label} items={group.papers} size={size} color={group.color} mode="flap"
            layout="compact" tabPosition="right" theme="dark" peek intro draggable={false} zoomOnClick={false}
            open={false} onOpenChange={()=>choose(selected?null:group)} onItemClick={()=>choose(selected?null:group)}/>
          <div className="tray-label">{group.label}</div>
        </div>
      })}
      {active && <Viewer key={active.id} group={active} back={()=>choose(null)}/>}
    </div>
  </>
}
createRoot(gallery).render(<Credentials/>);
