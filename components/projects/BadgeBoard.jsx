import profileBadges from './profileBadges.json';
import {defaults,palette} from './passSettings.js';
import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import BadgeFolder from './BadgeFolder';
import TearTicket from './TearTicket';
import Particles from './BadgeParticles';
import PatternWaves from './PatternWaves';

createRoot(document.getElementById('badge-waves')).render(
  <PatternWaves preset="silk" color="#ffffff" backgroundColor="#0b0b0c"
    fade="edges" interactive cursorSize={50} cursorStrength={0.6}
    pattern="dot" wave="silk" spacing={9} markSize={0.95} depth={0.95}
    light={0} shine={0.8} contrast={1.2} speed={0.35} scale={1}
    direction={20} opacity={1} fadeSize={0.5} characters=".:-=+*#%@"
    intro paused={false}/>
);

const canvas=document.querySelector('#badge-data');
const host=canvas.parentElement;

const dialog=document.querySelector('#badge-preview');
const existing=Array.from(canvas.content.querySelectorAll('a'),a=>({
  src:a.href, thumb:a.querySelector('img').src, name:a.querySelector('img').alt,
  issuer:a.parentElement.getAttribute('aria-label'), link:a.dataset.source
}));
const winter=existing.find(b=>b.src.endsWith('/67.png'));
const additions=profileBadges.map(({file,...badge})=>({
  ...badge,src:`assets/badges/profile/${file}.webp`,thumb:`assets/badges/profile/${file}-thumb.webp`
}));
const groups=[
  ['AWS','#ffbe58','Amazon Web Services'],['MongoDB','#74e4ae'],['Oracle','#ff897e'],['GitHub','#c2acff'],
  ['Google Cloud','#88c6ff'],['Cisco','#74e5ed'],['OpenAI','#f4a7d6','OpenAI Academy'],['IBM','#f5df76']
].map(([label,color,issuer=label])=>({
  label,color,items:[...existing,...additions].filter(b=>b!==winter && (label==='IBM'?b.issuer.startsWith('IBM'):b.issuer===issuer))
}));

function badgeSerial(seed){
  let h=2166136261;
  for(let i=0;i<seed.length;i++){
    h^=seed.charCodeAt(i);
    h=Math.imul(h,16777619);
  }
  const n=((h>>>0)%900000)+100000;
  return String(n);
}

function TicketBarcode({seed}){
  const code=badgeSerial(seed);
  // Deterministic Code-128 style bar/gap weights seeded from the badge identifier
  let s=Number(code)*2654435761>>>0;
  const next=()=>{s=(s*1664525+1013904223)>>>0;return s};
  const bars=[];
  let x=0;
  const push=(w,draw)=>{if(draw)bars.push([x,w]);x+=w};
  // Quiet start guard
  push(2,true);push(1.4,false);push(1.2,true);push(2.2,false);
  while(x<116){
    const w=1+(next()%3===0?2.1:next()%2===0?1.35:0.9);
    const gap=0.95+(next()%3)*0.85;
    if(x+w>118)break;
    push(w,true);
    push(gap,false);
  }
  // End guard
  push(1.2,true);push(1.4,false);push(2,true);
  return <div className="badge-barcode" aria-hidden="true">
    <svg viewBox={`0 0 ${x.toFixed(1)} 34`} preserveAspectRatio="none" shapeRendering="crispEdges">
      {bars.map(([bx,bw],i)=><rect key={i} x={bx} y="0" width={bw} height="34" fill="currentColor"/>)}
    </svg>
    <span>{code.split('').join(' ')}</span>
  </div>;
}

function displayIssuer(raw){
  if(!raw)return'Verified';
  if(raw==='IBM digital stickers')return'IBM Digital';
  return raw;
}

const ticketRoot=createRoot(dialog.querySelector('.ticket-slot'));
let closing;
function preview(b){
  const issuer=displayIssuer(b.issuer);
  const seed=b.link||b.src||b.name;
  const metaLine=b.link?'Verified credential':'Digital badge';
  dialog.setAttribute('aria-label',b.name);
  dialog.showModal();
  ticketRoot.render(<TearTicket image={b.src} imageAlt={b.name}
    width={500} height={272} stubSize={164} radius={16} imageRadius={10}
    artInset={10} artSpan={0.785} holes={12} holeSize={5.5} notch={3.5}
    rotate={2.5} ambientStage scrim={false}
    background="#19191c" stubBackground="#19191c"
    borderColor="rgba(255,255,255,0.11)" borderWidth={1}
    onTear={()=>{closing=setTimeout(()=>dialog.close(),650)}}
    stub={<div className="badge-stub">
      <div className="badge-stub__head">
        <strong>{issuer}</strong>
        <span className="badge-stub__meta">{metaLine}</span>
        <span className="badge-stub__hint">Tear off →</span>
      </div>
      <TicketBarcode seed={seed}/>
    </div>}>
    <div className="ticket-caption">
      <span className="ticket-caption__title" title={b.name}>{b.name}</span>
      {b.link
        ? <a href={b.link} target="_blank" rel="noopener noreferrer">Verify ↗</a>
        : <span className="ticket-caption__tag">Credential</span>}
    </div>
  </TearTicket>);
}
dialog.onclick=e=>{if(e.target===dialog || e.target.closest('button'))dialog.close()};
dialog.onclose=()=>{clearTimeout(closing);ticketRoot.render(null)};

// The reel moves under cord tension while both strap ends stay pinned at the top.
const handle = document.createElement('button');
handle.type='button';
handle.setAttribute('aria-label',winter.name);
handle.setAttribute('aria-haspopup','dialog');
handle.className='winter-pass';
handle.innerHTML='<img alt="" draggable="false"><i></i>';
handle.firstChild.src=winter.thumb;
const rig=document.createElement('div');
rig.className='winter-rig';
rig.setAttribute('aria-hidden','true');
rig.innerHTML='<b>SWOC</b><b>SWOC</b><i></i><span></span>';
const cord=rig.querySelector('i');
const straps=rig.querySelectorAll('b');
const reel=rig.querySelector('span');
let rx=0,ry=0,rvx=0,rvy=0,pull;
function wakeRig(){
  if(tick)return;
  last=performance.now();
  tick=requestAnimationFrame(swing);
}
host.append(rig,handle);
const settings=defaults();
rig.style.setProperty('--strap',palette(settings,'dark').lanyard);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pivot,height,drop,reelY,strapUnit,grab,tick,last,wBox,hBox;
let x=0,y=0,vx=0,vy=0,angle=0,spin=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function positionPass(){
  const tilt=reduced.matches?0:clamp(-vx/65,-19,19);
  const dy=drop+y-reelY-ry;
  rig.style.transform=`translate3d(${rx}px,${ry}px,0)`;
  straps.forEach((strap,i)=>{
    const anchorX=(i?1:-1)*reelY*Math.tan(29*Math.PI/180);
    const rotation=Math.atan2(-reelY-ry,anchorX-rx);
    // Extend only when the exposed strap would otherwise end below the top edge.
    const length=Math.hypot(anchorX-rx,reelY+ry);
    const stretch=Math.max(1,(length+strapUnit*.3)/(7.05*strapUnit));
    strap.style.transform=`translateY(50%) rotate(${rotation}rad) scaleX(${stretch})`;
  });
  const twist=rx/reelY*.48+Math.atan2(x-rx,dy)*.12;
  reel.style.transform=`rotate(${twist}rad)`;
  cord.style.transform='rotate('+Math.atan2(rx-x,dy)+'rad) scaleY('+Math.hypot(x-rx,dy)+')';
  handle.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'rad) perspective(550px) rotateY('+tilt+'deg)';
  handle.lastChild.style.setProperty('--shine',clamp(40*angle+tilt*2,-42,42)+'%');
}
function swing(now){
  tick=0;
  const dt=clamp((now-last)/1000,.001,.033);
  last=now;
  // Short substeps keep the reel stable on slower displays.
  for(let t=dt;t>0;t-=1/120){
    const step=Math.min(t,1/120);
    // Limit the pull to the available slack. The reel responds faster than the pass.
    const tension=Math.hypot(x,Math.max(0,y));
    const force=reelY/(reelY*2+tension);
    const tx=pull ? pull.x : .38*x*force;
    const ty=pull ? pull.y : (.17*y-.08*Math.abs(x))*force;
    rvx+=step*(340*(tx-rx)-12*rvx);
    rvy+=step*(480*(ty-ry)-16*rvy);
    rx+=rvx*step;
    ry+=rvy*step;
    if(grab)continue;
    vx-=step*(settings.gravity*2.8*(x-rx)+6*vx);
    vy-=step*(140*(y-ry)+settings.reelBrake*1.7*vy);
    x+=vx*step;
    y+=vy*step;
    const lean=clamp(-vx/(height*8)-x/(height*5),-.42,.42);
    spin+=step*((lean-angle)*125-7*spin);
    angle+=spin*step;
    const safe=height*(.37+Math.abs(Math.sin(angle)));
    const bounded=clamp(x,safe-pivot,Math.max(0,wBox-pivot-safe));
    if(bounded!==x)vx*= -.22;
    x=bounded;
    y=clamp(y,-drop*.22,hBox-drop-height);
  }
  const reelMotion=Math.abs(rx)+Math.abs(ry)+Math.abs(rvx)+Math.abs(rvy);
  if(reduced.matches || (!grab && !pull && reelMotion+Math.abs(x)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)+height*(Math.abs(angle)+Math.abs(spin))<.35)){
    rx=ry=rvx=rvy=0;
    x=y=vx=vy=angle=spin=0;
  }else tick=requestAnimationFrame(swing);
  positionPass();
}
rig.onpointerenter=e=>{
  if(reduced.matches || pull || grab || e.pointerType==='touch')return;
  rvx+=(e.clientX<pivot?1:-1)*reelY*2;
  wakeRig();
};
rig.onpointerdown=e=>{
  if(reduced.matches || e.button!==0 || grab || pull)return;
  rig.setPointerCapture(e.pointerId);
  pull={id:e.pointerId,left:e.clientX-rx,top:e.clientY-ry,x:rx,y:ry};
  rvy+=reelY*1.6;
  wakeRig();
};
rig.onpointermove=e=>{
  if(pull?.id!==e.pointerId)return;
  pull.x=clamp(e.clientX-pull.left,-reelY*.43,reelY*.43);
  pull.y=clamp(e.clientY-pull.top,-reelY*.2,reelY*.25);
};
rig.onpointerup=rig.onpointercancel=rig.onlostpointercapture=e=>{
  if(pull?.id===e.pointerId)pull=null;
};
handle.onpointerdown=e=>{
  if(e.button!==0||grab||pull)return;
  handle.setPointerCapture(e.pointerId);
  grab={id:e.pointerId,x:e.clientX-x,y:e.clientY-y,startX:x,startY:y,time:e.timeStamp};
  vx=vy=spin=0;
};
handle.onpointermove=e=>{
  if(grab?.id!==e.pointerId)return;
  const dt=Math.max(.008,(e.timeStamp-grab.time)/1000);
  grab.time=e.timeStamp;
  const px=x,py=y;
  x=clamp(e.clientX-grab.x,height*.61-pivot,Math.max(0,wBox-pivot-height*.61));
  y=clamp(e.clientY-grab.y,-drop*.25,hBox-drop-height*1.06);
  if(Math.hypot(x-grab.startX,y-grab.startY)>3)grab.moved=true;
  vx=.55*vx+.45*(x-px)/dt;
  vy=.55*vy+.45*(y-py)/dt;
  angle=reduced.matches?0:clamp(-Math.atan2(x,drop+y+height)*.22-vx/(height*55),-.23,.23);
  if(reduced.matches)positionPass();
  else wakeRig();
};
handle.onpointerup=handle.onlostpointercapture=handle.onpointercancel=e=>{
  if(grab?.id!==e.pointerId)return;
  if(!grab.moved && e.type==='pointerup')preview(winter);
  if(e.timeStamp-grab.time>65)vx=vy=0;
  grab=null;
  wakeRig();
};
handle.onclick=e=>{if(e.detail===0)preview(winter)};

// Sample the ellipse by arc length to keep neighbouring badges evenly spaced.
function orbit(count,w,h){
  const rx=Math.min(w*.39,h*.87),ry=Math.min(h*.37,w*.68);
  const path=[];
  let length=0;
  for(let i=0;i<=360;i++){
    const t=i*Math.PI/180;
    const x=rx*Math.sin(t),y=-ry*Math.cos(t);
    if(i)length+=Math.hypot(x-path[i-1].x,y-path[i-1].y);
    path.push({x,y,length});
  }
  const size=Math.floor(Math.min(119,w*.19,h*.205,length/count*.65));
  const positions=Array.from({length:count},(_,i)=>{
    const {x,y}=path.find(p=>p.length>=length*i/count);
    return {x,y:y-size/2,r:Math.sin(i*4)*4};
  });
  return {size,positions};
}

function Gallery({w,h}){
  const [active,setActive]=useState(null);
  const narrow=w<h;
  const cols=narrow?2:4;
  const areaW=narrow?w:w-height*.95-22;
  const areaH=narrow?h-height-drop-8:h;
  const cx=areaW/2,cy=h-areaH/2;
  const pitch=Math.min(areaW/cols,236),step=Math.min(areaH/(8/cols),196);
  const width=Math.floor(Math.min(156,pitch*.64,step*.86));
  return <>
    <Particles paused={reduced.matches}/>
    <div className="badge-desk" data-browsing={active!==null?'':undefined}
      onClick={e=>{if(e.target===e.currentTarget)setActive(null)}}
      onKeyDown={e=>{if(e.key==='Escape')setActive(null)}}>
      {groups.map(({label,color,items},i)=>{
        const open=active===i;
        const left=cx+(open?0:(i%cols-(cols-1)/2)*pitch);
        const top=cy+(open?0:(Math.floor(i/cols)-(8/cols-1)/2)*step);
        return <div key={label} className="badge-position" data-active={open?'':undefined}
          style={{transform:'translate('+left+'px,'+top+'px) translate(-50%,-50%)'}}>
          <BadgeFolder items={items} label={label} sublabel={items.length+' badge'+(items.length===1?'':'s')}
            width={width} height={width*.72} radius={Math.min(14,width*.1)}
            folderColor={color} frontColor={color} labelColor="#17171b"
            trigger="click" open={open} onOpenChange={next=>setActive(next?i:null)}
            onSelect={preview} {...orbit(items.length,areaW,areaH)}
            spread={areaW/2-5} lift={areaH/2-5}/>
        </div>;
      })}
    </div>
  </>;
}

const mount=document.createElement('div');
host.append(mount);
const root=createRoot(mount);
function layout(){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w || !h || (w===wBox && h===hBox))return;
  height=Math.min(w<h?125:174,w*.31,h*(w<h?.19:.39));
  drop=height*.45;
  pivot=w-height*.47-10;
  wBox=w;
  hBox=h;
  reelY=drop*.54;
  strapUnit=.35*Math.min(height*.19,reelY*.8);
  cancelAnimationFrame(tick);
  tick=0;
  grab=pull=null;
  rx=ry=rvx=rvy=0;
  x=y=vx=vy=angle=spin=0;
  Object.assign(rig.style,{left:pivot+'px',top:reelY+'px',fontSize:Math.min(height*.19,reelY*.8)+'px'});
  Object.assign(handle.style,{left:pivot-height*.36+'px',top:drop+'px',width:height*.72+'px',height:height+'px'});
  positionPass();
  root.render(<Gallery key={w+"x"+h} w={w} h={h} />);
}
new ResizeObserver(layout).observe(host);
layout();
