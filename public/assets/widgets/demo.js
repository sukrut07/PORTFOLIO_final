const L = 8;

/** Wires the six widgets inside `stage` (the markup from SixWidgets.jsx) and returns { render(u) }. */
export function createSixWidgets(stage, redraw) {
// Adapted from the supplied Six Widgets demo. Photo by Unsplash, icons by Remix Icon (Apache 2.0).
stage.innerHTML = `      <div class="w" id="wA">
        <canvas id="aCv" width="600" height="600" style="width:300px;height:300px"></canvas>
        <div class="a" id="aT">–°</div>
        <div class="a" id="aS"><b>Local weather</b><span>Tap to locate</span></div>
        <div class="a mono" id="aB"><span>Nearby</span><span>°C</span></div>
        <div class="a" id="aSource"></div>
      </div>
      <div class="w" id="wB">
        <div class="a" id="bTop"><i>H</i>Inbound<s>· Bramwell St</s></div>
        <canvas class="a" id="bPan" width="536" height="272" style="width:268px;height:136px"></canvas>
        <canvas id="bTr" width="600" height="600" style="width:300px;height:300px"></canvas>
        <div class="a mono" id="bBot">Then <b>9 min</b> · 14 min</div>
      </div>
      <div class="w" id="wC">
        <button id="plant-toggle" type="button" aria-label="Monstera" aria-expanded="false" aria-controls="plant-controls"></button>
        <div id="plant-controls" inert>
        <img class="a" id="cImg" src="assets/widgets/monstera.jpg" alt="" />
        <div class="a" id="cT"><b>Monstera</b><span>Living room</span></div>
        <div class="a" id="cM"></div>
        <div class="a" id="cP"><div id="cPct" aria-live="polite"></div><div id="cPl" class="mono">SOIL</div></div>
        <button type="button" class="a" id="cBtn" aria-describedby="cPct"><span id="cb0"><svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.09723L7.05025 8.04697C4.31658 10.7806 4.31658 15.2128 7.05025 17.9465C9.78392 20.6801 14.2161 20.6801 16.9497 17.9465C19.6834 15.2128 19.6834 10.7806 16.9497 8.04697L12 3.09723ZM12 0.268799L18.364 6.63276C21.8787 10.1475 21.8787 15.846 18.364 19.3607C14.8492 22.8754 9.15076 22.8754 5.63604 19.3607C2.12132 15.846 2.12132 10.1475 5.63604 6.63276L12 0.268799Z"/></svg>Water</span><span id="cb1">Watered</span></button>
        <div class="a" id="cDrops" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </div>
      <div class="w" id="wD">
        <svg class="a" id="dDial" viewBox="-104 -104 208 208" aria-hidden="true" stroke-linecap="round">
          <circle r="99" fill="#070e0bc9" stroke="#b8ffd23d"/>
          <g id="dTicks"></g>
          <g fill="#e0eae5" font-size="15" text-anchor="middle">
            <text y="-62">12</text><text x="68" y="5">3</text>
            <text y="73">6</text><text x="-68" y="5">9</text>
          </g>
          <path id="dHour" d="M0 6V-45" stroke="#f2f4f2" stroke-width="7"/>
          <path id="dMinute" d="M0 8V-71" stroke="#a5fbc6" stroke-width="4"/>
          <g id="dSecond" stroke="#4dff8e">
            <path d="M0 17V-87" stroke-width="1.6"/>
            <circle cy="-86" r="3" fill="#4dff8e"/>
          </g>
          <circle r="5" fill="#0a1811" stroke="#4dff8e" stroke-width="2.5"/>
        </svg>
        <time class="a" id="dT"><span></span><small></small></time>
        <div class="a mono" id="dS"></div>
      </div>
      <div class="w" id="wE">
        <svg class="a" id="eSvg" viewBox="0 0 300 300"></svg>
        <div class="a" id="eN">–</div>
        <div class="a" id="eL"><b>GitHub</b> streak</div>
      </div>
      <div class="w" id="wF">
        <button id="washer-toggle" type="button" aria-label="Washer" aria-expanded="false" aria-controls="washer-controls"></button>
        <div id="washer-controls" inert>
        <canvas class="a" id="fDrum" width="336" height="336" style="width:168px;height:168px"></canvas>
        <div class="a" id="fT"><b>Washer</b><span>Cotton · 40°</span></div>
        <div class="a" id="fN" role="timer">24:00</div>
        <div class="a" id="fL" role="status">Ready</div>
        <button class="a" id="fReset" type="button" aria-label="Reset washer" title="Reset washer">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>
        </button>
        <button type="button" class="a" id="fBtn" aria-label="Start washer"><span id="fp"><svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5H8V19H6V5ZM16 5H18V19H16V5Z"/></svg></span><span id="fpl"><svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M19.376 12.4161L8.77735 19.4818C8.54759 19.635 8.23715 19.5729 8.08397 19.3432C8.02922 19.261 8 19.1645 8 19.0658V4.93433C8 4.65818 8.22386 4.43433 8.5 4.43433C8.59871 4.43433 8.69522 4.46355 8.77735 4.5183L19.376 11.584C19.6057 11.7372 19.6678 12.0477 19.5146 12.2774C19.478 12.3323 19.4309 12.3795 19.376 12.4161Z"/></svg></span></button>
        </div>
      </div>
`;
const $=id=>stage.querySelector('#'+id);
const TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lin=(a,b,x)=>cl((x-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const BZ=(x1,y1,x2,y2)=>{const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;const X=t=>((ax*t+bx)*t+cx)*t,Y=t=>((ay*t+by)*t+cy)*t,dX=t=>(3*ax*t+2*bx)*t+cx;return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<8;i++){const d=X(t)-x;if(Math.abs(d)<1e-5)break;t-=d/(dX(t)||1e-6);}return Y(cl(t));};};
const EZ=BZ(.45,0,.15,1),EF=BZ(.3,0,.2,1),EB=BZ(.3,0,.25,1.15);
const SIN=t=>(1-Math.cos(Math.PI*cl(t)))/2;
const sty=(el,p,v)=>{const c=el.__s||(el.__s={});if(c[p]!==v){c[p]=v;el.style[p]=v;}};
const txt=(el,v)=>{if(el.__t!==v){el.__t=v;el.textContent=v;}};
const rnd=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})();


/* ---------- A: local weather ---------- */
const aG=$('aCv').getContext('2d');aG.scale(2,2);
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const CL=[[150,150,46],[112,160,34],[190,160,36],[128,132,30],[172,128,34],[84,170,22],[218,172,22]];
const FL=Array.from({length:46},()=>({x:60+rnd()*190,y0:rnd(),k:1+Math.floor(rnd()*2),r:.9+rnd()*1.1}));
const weatherCard=$('wA');
function drawA(u){
  aG.clearRect(0,0,300,300);
  const sky=weatherCard.dataset.sky;
  if(sky==='sun'||sky==='moon'){
    const phase=TAU*u/L;
    for(let y=-80;y<=80;y+=5)for(let x=-80;x<=80;x+=5){
      const d=Math.hypot(x,y);
      const sun=d<48 || (d>55 && d<75+3*Math.sin(phase) && Math.cos(12*Math.atan2(y,x)-phase)>.88);
      const moon=d<62 && Math.hypot(x-26,y+21)>54;
      if(sky==='sun' ? !sun : !moon)continue;
      aG.fillStyle=sky==='sun'?'#ffe89e':'#b8ffd2';
      aG.beginPath();aG.arc(150+x,157+y,1.8,0,TAU);aG.fill();
    }
    return;
  }
  const dx=6*Math.sin(TAU*u/L);
  for(let y=96;y<=214;y+=5)for(let x=40;x<=268;x+=5){let d=-1e9;for(const [cx,cy,r] of CL){const v=1-Math.hypot(x-cx-dx,y-cy)/r;if(v>d)d=v;}
    const shade=cl(d*1.8+.25-(y-120)*.004+.08*Math.sin(x*.07+TAU*u/L*2+y*.05));const b=BAY[((y/5|0)%4)*4+((x/5|0)%4)];
    if(shade>b){aG.fillStyle=`rgba(184,255,210,${(.55+.45*shade).toFixed(3)})`;aG.beginPath();aG.arc(x,y,1.7,0,TAU);aG.fill();}}
  if(sky==='rain'){
    aG.fillStyle='#bce7ff';
    for(const f of FL){
      const drop=(f.y0+u/L*12)%1;
      aG.fillRect(f.x-drop*9,186+drop*49,1.6,6);
    }
    return;
  }
  if(sky!=='snow')return;
  for(const f of FL){const y=186+((f.y0+u/L*f.k)%1)*60;const a=cl(lin(186,194,y))*(1-cl(lin(236,246,y)));aG.fillStyle=`rgba(255,255,255,${(.85*a).toFixed(3)})`;
    aG.beginPath();aG.arc(f.x+dx*.6+2*Math.sin(TAU*(u/L*2*f.k)+f.x),y,f.r,0,TAU);aG.fill();}}

/* ---------- B: LED departure board ---------- */
const bG=$('bPan').getContext('2d');bG.scale(2,2);const tG=$('bTr').getContext('2d');tG.scale(2,2);
const F5={'A':['01110','10001','10001','11111','10001','10001','10001'],'B':['11110','10001','10001','11110','10001','10001','11110'],'D':['11110','10001','10001','10001','10001','10001','11110'],'E':['11111','10000','10000','11110','10000','10000','11111'],'H':['10001','10001','10001','11111','10001','10001','10001'],'I':['01110','00100','00100','00100','00100','00100','01110'],'L':['10000','10000','10000','10000','10000','10000','11111'],'M':['10001','11011','10101','10101','10001','10001','10001'],'N':['10001','11001','10101','10011','10001','10001','10001'],'O':['01110','10001','10001','10001','10001','10001','01110'],'R':['11110','10001','10001','11110','10100','10010','10001'],'S':['01111','10000','10000','01110','00001','00001','11110'],'T':['11111','00100','00100','00100','00100','00100','00100'],'U':['10001','10001','10001','10001','10001','10001','01110'],'W':['10001','10001','10001','10101','10101','10101','01010'],'Y':['10001','10001','01010','00100','00100','00100','00100'],'1':['00100','01100','00100','00100','00100','00100','01110'],'2':['01110','10001','00001','00010','00100','01000','11111'],'7':['11111','00001','00010','00100','01000','01000','01000'],'9':['01110','10001','10001','01111','00001','00010','01100'],' ':['00','00','00','00','00','00','00'],'·':['0','0','0','1','0','0','0'],'-':['000','000','000','111','000','000','000']};
function cols(str){const out=[];[...str].forEach(ch=>{const g=F5[ch]||F5[' '];const w=g[0].length;for(let c=0;c<w;c++){out.push(g.map(r=>r[c]==='1'));}out.push([0,0,0,0,0,0,0].map(()=>false));});return out;}
const MAR=cols('BRAMWELL ST · HOLMBRAE · H LINE · ');const P=6,COLS=Math.floor(252/P);
const ROW2={'2 MIN':cols('2 MIN'),'1 MIN':cols('1 MIN'),'NOW':cols('NOW')};
function drawB(u){bG.clearRect(0,0,268,136);const x0=10,y1=14,y2=78;
  const sh=(u/L)*MAR.length;const off=Math.floor(sh);
  const row2=u<3?'2 MIN':u<5.4?'1 MIN':u<7.5?'NOW':'2 MIN';const c2=ROW2[row2];const blink=row2==='NOW'?(Math.sin(TAU*u*1.5)>-.2?1:.25):1;
  const k2=row2==='NOW'?EF(lin(5.4,5.7,u)):row2==='1 MIN'?EF(lin(3,3.3,u)):row2==='2 MIN'&&u>=7.5?EF(lin(7.5,7.8,u)):1;
  for(let c=0;c<COLS;c++)for(let r=0;r<7;r++){const x=x0+c*P+P/2;
    const on1=MAR[(c+off)%MAR.length][r];if(on1){bG.fillStyle='rgba(77,255,142,.16)';bG.beginPath();bG.arc(x,y1+r*P+P/2,4.6,0,TAU);bG.fill();}bG.fillStyle=on1?'#4dff8e':'#0f1b14';bG.beginPath();bG.arc(x,y1+r*P+P/2,on1?2.2:1.6,0,TAU);bG.fill();
    const cc=c-2;const on2=cc>=0&&cc<c2.length&&c2[cc][r];const big=on2;if(big){bG.fillStyle=`rgba(77,255,142,${(.16*blink*k2).toFixed(3)})`;bG.beginPath();bG.arc(x,y2+r*P+P/2,5,0,TAU);bG.fill();}bG.fillStyle=big?`rgba(77,255,142,${(blink*k2).toFixed(3)})`:'#0f1b14';
    bG.beginPath();bG.arc(x,y2+r*P+P/2,big?2.4:1.6,0,TAU);bG.fill();}
  // right side: platform arrow dots (static)
  tG.clearRect(0,0,300,300);const ty=226,tx0=24,tx1=276;tG.fillStyle='rgba(255,255,255,.14)';for(let x=tx0;x<=tx1;x+=6){tG.beginPath();tG.arc(x,ty,1.4,0,TAU);tG.fill();}
  tG.fillStyle='rgba(255,255,255,.45)';tG.beginPath();tG.arc(tx1-2,ty,4,0,TAU);tG.fill();tG.fillStyle='#14201a';tG.beginPath();tG.arc(tx1-2,ty,2,0,TAU);tG.fill();
  const p=u<5.6?EZ(lin(0,5.6,u))*.97:1;const fade=u<7.3?1:1-EF(lin(7.3,7.7,u));const nIn=EF(lin(7.6,8,u));
  const tr=(pp,a)=>{const hx=mix(tx0,tx1-12,pp);for(let i=0;i<4;i++){tG.fillStyle=`rgba(77,255,142,${(a*(1-i*.18)).toFixed(3)})`;tG.beginPath();tG.arc(hx-i*6,ty,2.6,0,TAU);tG.fill();}};
  tr(p,fade);if(u>7.5)tr(0,nIn);}

/* ---------- C: plant watering ---------- */
const meter = $('cM'), water = $('cBtn'), moisture = $('cPct'), plant = $('cImg');
const storageKey = 'monstera.moisture';
const dryInterval = 10 * 60 * 1000;
const bars = Array.from({length:8}, (_, i) => {
  const bar = document.createElement('i');
  bar.style.bottom = (i * 15) + 'px';
  meter.appendChild(bar);
  return bar;
});

// Virtual soil dries by one percentage point every ten minutes, even between visits.
function restorePlant() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isInteger(saved?.level) && saved.level >= 18 && saved.level <= 74 &&
        Number.isFinite(saved.at) && saved.at <= Date.now()) return saved;
  } catch {}
  return {level:18, at:Date.now()};
}

let soil = restorePlant();
let shownLevel;
function updateSoil() {
  const loss = Math.max(0, Math.floor((Date.now() - soil.at) / dryInterval));
  const level = Math.max(18, soil.level - loss);
  if (shownLevel === level) return;
  shownLevel = level;
  txt(moisture, level + '%');
  bars.forEach((bar, i) => bar.classList.toggle('filled', i < Math.round(level * 8 / 100)));
  water.setAttribute('aria-disabled', String(level >= 74));
  water.title = level >= 74 ? 'Soil is moist' : 'Water Monstera';
}

water.onclick = () => {
  updateSoil();
  if (shownLevel >= 74) return;
  soil = {level:Math.min(74, shownLevel + 14), at:Date.now()};
  try { localStorage.setItem(storageKey, JSON.stringify(soil)); } catch {}
  updateSoil();
  if (still.matches) return;
  $('cDrops').querySelectorAll('i').forEach((drop, i) => {
    drop.getAnimations().forEach(animation => animation.cancel());
    drop.animate([
      {opacity:0, transform:'translateY(0) rotate(45deg)'},
      {opacity:1, offset:.2},
      {opacity:0, transform:'translateY(76px) rotate(45deg)'}
    ], {duration:600, delay:i*65, easing:'ease-in'});
  });
  plant.animate([{rotate:'0deg'}, {rotate:'-3deg'}, {rotate:'1.5deg'}, {rotate:'0deg'}],
    {duration:850, easing:'ease-in-out'});
};
window.addEventListener('storage', event => {
  if (event.key === storageKey) {
    soil = restorePlant();
    updateSoil();
  }
});
function drawC(u) {
  updateSoil();
  sty(plant,'transform',`rotate(${(Math.sin(TAU*u/L*2)*.6).toFixed(3)}deg)`);
}

/* ---------- D: local analog and digital clock ---------- */
const hourHand=$('dHour'), minuteHand=$('dMinute'), secondHand=$('dSecond');
$('dTicks').innerHTML=Array.from({length:60},(_,i)=>{
  const hour=i%5===0;
  return `<path transform="rotate(${6*i})" d="M0 -92v${hour?9:3}" stroke="${hour?'#cbefdb':'#537364'}" stroke-width="${hour?3:1.5}"/>`;
}).join('');
const clock=$('dT'), clockDate=$('dS');
const pad=value=>String(value).padStart(2,'0');
const dayFormat=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short'});
let lastSecond;
function updateClock(){
  const second=Math.floor(Date.now()/1000);
  if(second===lastSecond)return;
  lastSecond=second;
  const now=new Date(second*1000);
  const hm=pad(now.getHours())+':'+pad(now.getMinutes());
  const seconds=':'+pad(now.getSeconds());
  const minutes=now.getMinutes()+now.getSeconds()/60;
  hourHand.setAttribute('transform', `rotate(${(now.getHours()%12+minutes/60)*30})`);
  minuteHand.setAttribute('transform', `rotate(${minutes*6})`);
  secondHand.setAttribute('transform', `rotate(${now.getSeconds()*6})`);
  txt(clock.firstElementChild,hm);
  txt(clock.lastElementChild,seconds);
  clock.dateTime=hm+seconds;
  const date=dayFormat.format(now);
  txt(clockDate,date+' · Local time');
  clock.closest('button').setAttribute('aria-label','Local time, '+hm+seconds+', '+date);
}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}

/* ---------- E: isometric stairs ---------- */
const eS=$('eSvg');const NS=7;const ISO=(x,y,z)=>[122+(x-y)*17.3,236+(x+y)*10-z];
let eh='';const steps=[];for(let i=0;i<NS;i++){const x=i,z=(i+1)*22;const p=(a,b,c)=>ISO(a,b,c).map(v=>v.toFixed(1)).join(',');
  const top=`${p(x,0,z)} ${p(x+1,0,z)} ${p(x+1,2.4,z)} ${p(x,2.4,z)}`,front=`${p(x,2.4,z)} ${p(x+1,2.4,z)} ${p(x+1,2.4,0)} ${p(x,2.4,0)}`,side=`${p(x,0,z)} ${p(x,2.4,z)} ${p(x,2.4,0)} ${p(x,0,0)}`;
  eh+=`<g id="st${i}"><polygon points="${side}" fill="#1a2a22"/><polygon points="${front}" fill="#26382f"/><polygon class="tp" points="${top}" fill="#41594c" stroke="rgba(255,255,255,.22)" stroke-width=".8"/></g>`;
  steps.push(ISO(x+.5,1.2,z));}
eh+=`<ellipse id="eSh" rx="9" ry="4" fill="rgba(0,0,0,.55)"/><circle id="eBall" r="9" fill="#4dff8e"/>`;eS.innerHTML=eh;
function drawE(u){const H=[.65,1.45,2.25,3.05,3.85,4.65];let idx=-1;H.forEach((t,i)=>{if(u>=t)idx=i;});
  let pos,lift=0,sq=1;const hop=.6;
  const startPt=ISO(-.6,1.2,0);
  if(u<H[0]){pos=startPt;}else{const i=idx,t=H[i],k=lin(t,t+hop,u);const A=i===0?startPt:steps[i-1],B=steps[i];pos=[mix(A[0],B[0],SIN(k)),mix(A[1],B[1],SIN(k))];lift=Math.sin(Math.PI*k)*26;sq=k>=1?1+.18*Math.sin(Math.PI*lin(t+hop,t+hop+.18,u)):1;}
  if(idx===5&&u>H[5]+hop){pos=steps[5];}
  const out=EF(lin(6.9,7.4,u)),inn=EF(lin(7.5,7.95,u));let op=1;if(u>=6.9&&u<7.5){op=1-out;}if(u>=7.5){pos=startPt;op=inn;lift=(1-inn)*24;}
  const b=$('eBall'),s=$('eSh');b.setAttribute('cx',pos[0].toFixed(2));b.setAttribute('cy',(pos[1]-9-lift).toFixed(2));b.setAttribute('opacity',op.toFixed(3));
  b.setAttribute('transform',`translate(${pos[0].toFixed(2)} ${(pos[1]).toFixed(2)}) scale(${(1/sq*1.08).toFixed(3)} ${sq===1?1:(1/sq*.95).toFixed(3)}) translate(${(-pos[0]).toFixed(2)} ${(-pos[1]).toFixed(2)})`);
  s.setAttribute('cx',pos[0].toFixed(2));s.setAttribute('cy',(pos[1]+1).toFixed(2));s.setAttribute('opacity',(op*(1-lift/40)).toFixed(3));
  for(let i=0;i<NS;i++){const tp=$('st'+i).querySelector('.tp');const hit=i<=idx?Math.max(0,1-(u-(H[i]+hop))/0.6):0;const lit=i<=idx&&u<6.9?.0:0;
    tp.setAttribute('fill',hit>0&&u>H[i]+hop-.02?`rgb(${Math.round(mix(65,77,hit))},${Math.round(mix(89,255,hit))},${Math.round(mix(76,142,hit))})`:'#41594c');}}

/* ---------- F: washer drum ---------- */
const fG=$('fDrum').getContext('2d');fG.scale(2,2);
const CLO=[['#f2f4f2',26,10],['#b8ffd2',22,9],['#2a3b32',24,9],['#7dffab',20,8],['#f2f4f2',18,8],['#2fd16b',22,9],['#9a9f9c',16,7]].map((c,i)=>({c:c[0],w:c[1],h:c[2],a:i/7*TAU+.4,r:28+((i*37)%30)}));
// Measure the cycle independently of animation frames and panel visibility.
const duration = 24 * 60 * 1000;
const play = $('fBtn'), reset = $('fReset'), drum = $('fDrum');
const washer = $('wF'), timer = $('fN'), status = $('fL');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let washed = 0, started = null, lastState, lastAngle;
function cycleTime() {
  return Math.min(duration, washed + (started === null ? 0 : performance.now() - started));
}
function toggleWasher(){
  washed = cycleTime();
  if (washed === duration) {
    washed = 0;
    started = performance.now();
  } else {
    started = started === null ? performance.now() : null;
  }
  redraw();
}
play.onclick = drum.onclick = toggleWasher;
reset.onclick = () => {
  washed = 0;
  started = null;
  redraw();
};
function drawF(){
  const ms = cycleTime();
  if (ms === duration) {
    washed = duration;
    started = null;
  }
  const running = started !== null;
  const state = running ? 'Washing' : ms === duration ? 'Finished' : ms ? 'Paused' : 'Ready';
  const seconds = Math.ceil((duration - ms) / 1000);
  txt(timer, pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60));
  if (state !== lastState) {
    lastState = state;
    txt(status, state);
    washer.dataset.running = String(running);
    const action = {Ready:'Start', Washing:'Pause', Paused:'Resume', Finished:'Restart'}[state];
    play.title = action + ' washer';
    play.setAttribute('aria-label', play.title);
    drum.title = play.title;
  }
  const ang = still.matches ? 0 : 3.3 * Math.sin(ms * Math.PI / 2000);
  if (lastAngle === ang) return;
  lastAngle = ang;
  fG.clearRect(0,0,168,168);const c=84;
  fG.fillStyle='rgba(0,0,0,.5)';fG.beginPath();fG.arc(c,c,84,0,TAU);fG.fill();
  fG.fillStyle='#fff';fG.globalAlpha=.14;fG.beginPath();fG.arc(c,c,74,0,TAU);fG.fill();fG.globalAlpha=1;
  fG.save();fG.beginPath();fG.arc(c,c,66,0,TAU);fG.clip();fG.fillStyle='#050907';fG.fillRect(0,0,168,168);

  // drum ribs
  fG.strokeStyle='rgba(255,255,255,.1)';fG.lineWidth=2;for(let i=0;i<3;i++){const a=ang+i*TAU/3;fG.beginPath();fG.moveTo(c+Math.cos(a)*40,c+Math.sin(a)*40);fG.lineTo(c+Math.cos(a)*66,c+Math.sin(a)*66);fG.stroke();}
  CLO.forEach((o,i)=>{const a=o.a+ang*(.8+i*.05);const fall=Math.max(0,Math.sin(a));const r=o.r*(1-.18*(1-fall))+ (1-fall)*6;let x=c+Math.cos(a)*r,y=c+Math.sin(a)*r*.9+14;
    fG.save();fG.translate(x,y);fG.rotate(a*1.3+i);fG.fillStyle=o.c;rr(fG,-o.w/2,-o.h/2,o.w,o.h,o.h/2);fG.fill();fG.restore();});
  fG.restore();
  // glass highlight
  fG.strokeStyle='rgba(184,255,210,.35)';fG.lineWidth=3;fG.lineCap='round';fG.beginPath();fG.arc(c,c,56,-2.5,-1.7);fG.stroke();
}

return function render(time) {
  const u = time % L;
  drawA(u); drawB(u); drawC(u); updateClock(); drawE(u); drawF();
};
}
