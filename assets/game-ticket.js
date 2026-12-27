const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const pitch = 250 / 12;
const white = '#f3f4f6';
const silver = '#b5b7bf';

function gradient(ctx, x, y, w, h, ...colors) {
  const g = ctx.createLinearGradient(x, y, x+w, y+h);
  colors.forEach((color, i) => g.addColorStop(i/(colors.length-1), color));
  return g;
}

function label(ctx, text, x, y, size, weight=400, color=white, align='left') {
  ctx.font = weight + ' ' + size + 'px Manrope, sans-serif';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// Print a matching pair of die-cut edges. Noise is baked into the paper once.
function paper(canvas, stub=false) {
  const ctx = canvas.getContext('2d');
  const width = stub ? 150 : 310;
  const seam = stub ? 0 : width;
  ctx.setTransform(4,0,0,4,0,0);
  ctx.clearRect(0,0,width,250);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0,0,width,250,stub ? [0,14,14,0] : [14,0,0,14]);
  for (let i=0; i<=12; i++) {
    ctx.moveTo(seam+3,i*pitch);
    ctx.arc(seam,i*pitch,3,0,Math.PI*2);
  }
  ctx.clip('evenodd');
  ctx.fillStyle = gradient(ctx,0,0,width,250,'#393a40','#232428','#1c1d21','#2a2b30');
  ctx.fillRect(0,0,width,250);
  const grain = document.createElement('canvas');
  grain.width = grain.height = 192;
  const noise = grain.getContext('2d');
  const pixels = noise.createImageData(192,192);
  for (let i=0; i<pixels.data.length; i+=4) {
    pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = Math.random()*255;
    pixels.data[i+3] = 15;
  }
  noise.putImageData(pixels,0,0);
  ctx.fillStyle = ctx.createPattern(grain,'repeat');
  ctx.fillRect(0,0,width,250);
  ctx.strokeStyle='#ffffff36';
  ctx.lineWidth=1.3;
  ctx.stroke();
  ctx.fillStyle = gradient(ctx,seam,0,stub ? 9 : -9,0,'#0004','#0000');
  ctx.fillRect(stub ? 0 : width-9,0,9,250);
  return ctx;
}

function drawBoard(ctx, marks, win) {
  ctx.lineCap='round';
  for (let i=0; i<9; i++) {
    const x=179+(i%3)*36, y=54+Math.floor(i/3)*36;
    const lit=win.includes(i);
    ctx.fillStyle=lit ? gradient(ctx,x,y,20,30,'#fff','#c4c6cf') : '#111216ba';
    ctx.beginPath();
    ctx.roundRect(x,y,33,33,6);
    ctx.fill();
    ctx.lineWidth=.65;
    ctx.strokeStyle='#ffffff30';
    ctx.stroke();
    ctx.strokeStyle=lit ? '#15161a' : white;
    ctx.lineWidth=2.5;
    ctx.beginPath();
    if (marks[i]==='X') {
      ctx.moveTo(x+10,y+10); ctx.lineTo(x+23,y+23);
      ctx.moveTo(x+23,y+10); ctx.lineTo(x+10,y+23);
    } else if (marks[i]==='O') ctx.arc(x+16.5,y+16.5,8,0,2*Math.PI);
    ctx.stroke();
  }
}

function drawScore(canvas, {marks, result, scores, round, win}) {
  const ctx = paper(canvas);
  const foil = gradient(ctx,18,0,140,25,'#ffffff','#babdc7','#ffffff','#c6c8d0');
  // Fine engraved lines behind the result.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,42,310,133);
  ctx.clip();
  ctx.lineWidth=.52;
  ctx.strokeStyle='#e3ebff22';
  for (let i=0;i<52;i++) {
    ctx.beginPath();
    ctx.moveTo(-5,51+i*2.4);
    ctx.bezierCurveTo(84,152+i*1.6,119,-15+i*3.7,215,100+i*2);
    ctx.stroke();
  }
  ctx.restore();
  label(ctx,'Tic-tac-toe',18,28,16,500);
  label(ctx,'ROUND  '+String(round).padStart(3,'0'),289,27,11,450,silver,'right');
  label(ctx,result,16,105,32,600,foil);
  label(ctx,'You  ×    /    Bot  ○',19,135,14,400,'#dfe0e5');
  drawBoard(ctx,marks,win);
  ctx.fillStyle='#ffffff38';
  for (const y of [41,175]) ctx.fillRect(18,y,271,.75);
  for (const x of [102,203]) ctx.fillRect(x,194,.75,37);
  ['Wins','Draws','Losses'].forEach((name,i) => {
    const center = 52 + i*101;
    label(ctx,name,center,200,12,400,silver,'center');
    label(ctx,scores[i],center,231,26,500,white,'center');
  });
  ctx.restore();
  canvas.setAttribute('aria-label', result.replace(/!$/, '') + '. Wins ' + scores[0] + ', draws ' + scores[1] + ', losses ' + scores[2]);
}

function drawStub(canvas, round) {
  const ctx=paper(canvas,true);
  label(ctx,'Tear here',75,47,18,500,white,'center');
  ctx.strokeStyle='#ffffff52';
  ctx.lineWidth=1;
  ctx.beginPath();
  ctx.arc(75,102,29,0,Math.PI*2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(61,102); ctx.lineTo(88,102);
  ctx.moveTo(78,92); ctx.lineTo(88,102); ctx.lineTo(78,112);
  ctx.strokeStyle=white;
  ctx.lineWidth=2;
  ctx.stroke();
  ctx.fillStyle=white;
  let n=round;
  for (let x=21;x<127;) {
    n=(n*16807)%2147483647;
    const w=1+n%3;
    ctx.fillRect(x,166,w,36);
    x+=w+1+(n%2);
  }
  label(ctx,'SD  ' + String(round).padStart(6,'0').split('').join(' '),75,222,11,450,silver,'center');
  ctx.restore();
}

// Map the printed stub into thin strips. Only the released portion curls away.
function bend(ctx, print, amount, direction) {
  ctx.clearRect(0,0,240,250);
  if (!amount) {
    ctx.drawImage(print,0,0,150,250);
    return;
  }
  const front=amount*290;
  for (let row=0;row<500;row++) {
    const y=row/2;
    const distance=direction>0 ? y : 250-y;
    const freed=Math.max(0,front-distance);
    const curl=freed/290;
    const x=curl*freed*.25;
    const width=150-32*curl;
    ctx.drawImage(print,0,row*2,600,2,x,y,width,.5);
    if (freed>0) {
      const light=.24*Math.sin(curl*6);
      ctx.fillStyle=light>0 ? 'rgba(255,255,255,'+light+')' : 'rgba(0,0,0,'+(-light)+')';
      ctx.fillRect(x+3,y,width-7,.5);
    }
  }
  // Short paper fibres stretch across each bridge before breaking.
  ctx.lineWidth=.65;
  for (let i=0;i<12;i++) {
    const y=(i+.5)*pitch;
    const freed=front-y;
    if (freed<=0) continue;
    const gap=freed*freed/1160;
    for(let j=-2;j<=2;j++) {
      const reach=3+Math.abs(Math.sin(i*11+j*37))*8;
      const py=(direction>0 ? y : 250-y)+j*2.2;
      ctx.strokeStyle='#b8b8c2a0';
      ctx.beginPath();
      ctx.moveTo(0,py);
      ctx.lineTo(gap<reach ? gap : reach*.24,py+j*.55);
      if (gap>=reach) {
        ctx.moveTo(gap,py);
        ctx.lineTo(gap-reach*.22,py-j*.55);
      }
      ctx.stroke();
    }
  }
}

export function setupTicket(panel) {
  const ticket=panel.querySelector('.tear-ticket');
  const plane=ticket.querySelector('.ticket-plane');
  const stub=ticket.querySelector('.ticket-stub');
  const canvas=ticket.querySelector('.ticket-print canvas');
  const save=panel.querySelector('.save-card');
  const hint=panel.querySelector('.ticket-hint');
  const ctx=stub.querySelector('canvas').getContext('2d');
  ctx.scale(2,2);
  const print=document.createElement('canvas');
  print.width=600;
  print.height=1000;
  let drag, used, progress, frame, direction;

  function pose(pitch, yaw, light) {
    ticket.style.setProperty('--pitch',pitch+'deg');
    ticket.style.setProperty('--yaw',yaw+'deg');
    ticket.style.setProperty('--light',light+'%');
  }
  function render(value) {
    progress=value;
    if (reduce.matches) return;
    bend(ctx,print,value,direction);
    pose(direction*4*value,-7*value,25+60*value);
    stub.style.transform='rotateY('+(-18*value)+'deg)';
  }
  function animate(to, duration, done) {
    cancelAnimationFrame(frame);
    const from=progress;
    const start=performance.now();
    function step(now) {
      const t=reduce.matches ? 1 : Math.min(1,Math.max(0,(now-start)/duration));
      const eased=to ? t*t : 1-(1-t)**3;
      render(from+(to-from)*eased);
      if (t<1) frame=requestAnimationFrame(step);
      else done?.();
    }
    step(start);
  }
  function drop() {
    pose(0,0,25);
    const finish=() => {
      ticket.classList.add('torn');
      save.hidden=false;
      hint.textContent='Your scorecard is ready';
      if (panel.closest('dialog').open && !panel.hidden) save.focus({preventScroll:true});
    };
    if (reduce.matches) return finish();
    const spin=direction*28;
    stub.animate([
      {transform:stub.style.transform,opacity:1},
      {transform:'translate(7%,3%) rotateY(-27deg) rotate('+spin*.35+'deg)',opacity:1,offset:.34},
      {transform:'translate(20%,72%) rotateY(-53deg) rotate('+spin+'deg)',opacity:0}
    ],{duration:360,easing:'ease-in',fill:'forwards'}).onfinish=finish;
  }
  function tear() {
    if (used) return;
    used=true;
    drag=null;
    stub.disabled=true;
    animate(1,Math.max(60,330*(1-progress)),drop);
  }
  stub.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0 || used || drag) return;
    cancelAnimationFrame(frame);
    const box=stub.getBoundingClientRect();
    direction=e.clientY<box.top+box.height/2 ? 1 : -1;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    stub.setPointerCapture(e.pointerId);
    render(0);
  };
  function pull(e) {
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (Math.hypot(dx,dy)>5) drag.moved=true;
    const distance=Math.max(0,dx)+Math.abs(dy)*.75;
    const fraction=Math.min(1,distance/Math.min(74,ticket.clientWidth*.18));
    render(fraction);
    if (fraction===1) tear();
  }
  function release(e) {
    if (drag?.id!==e.pointerId) return;
    if (e.type==='pointerup') pull(e);
    if (!drag) return;
    const tap=!drag.moved && e.type==='pointerup';
    drag=null;
    if (tap) tear();
    else animate(0,260);
  }
  stub.onpointermove=pull;
  stub.onpointerup=stub.onpointercancel=stub.onlostpointercapture=release;
  stub.onclick=e=>{ if (!e.detail) tear(); };
  ticket.onpointermove=e=>{
    if (drag || reduce.matches || e.pointerType==='touch' || (used && !ticket.classList.contains('torn'))) return;
    const box=ticket.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width, y=(e.clientY-box.top)/box.height;
    pose((.5-y)*14,(x-.5)*19,x*125-10);
  };
  ticket.onpointerleave=()=>{if (!drag) pose(0,0,25);};

  return data=>{
    cancelAnimationFrame(frame);
    stub.getAnimations().forEach(animation=>animation.cancel());
    drag=null;
    used=false;
    direction=1;
    progress=0;
    stub.disabled=false;
    stub.style.transform='';
    ticket.classList.remove('torn');
    pose(0,0,25);
    save.hidden=true;
    hint.textContent='Pull the tab or tap to tear';
    drawScore(canvas,data);
    drawStub(print,data.round);
    bend(ctx,print,0,direction);
    save.href=canvas.toDataURL('image/png');
    save.download='tic-tac-toe-round-'+data.round+'.png';
    stub.focus({preventScroll:true});
  };
}
