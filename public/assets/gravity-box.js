(() => {
  if (!window.Matter) return;
  const {Engine, Bodies, Body, Composite, Sleeping} = Matter;
  const skills = [
    ['Python','#ffdf3c'], ['PyTorch','#ee4c2c'], ['FastAPI','#10b981'],
    ['Next.js','#000000'], ['TypeScript','#2563eb'], ['React','#38bdf8'],
    ['LangChain','#7c3aed'], ['LangGraph','#a855f7'], ['OpenCV','#22c55e'],
    ['Docker','#0284c7'], ['TensorFlow','#f97316'], ['HuggingFace','#facc15'],
    ['Node.js','#16a34a'], ['PostgreSQL','#2563eb'],
    ['Kubernetes','#4f46e5'], ['Supabase','#3ecf8e'], ['ONNX','#141417'],
    ['YOLO','#22d3ee'], ['Scikit-learn','#fb923c'], ['MongoDB','#47a248'],
    ['Firebase','#ffca28'], ['MLflow','#3b82f6'], ['Pandas','#a78bfa'],
    ['Pydantic','#ec4899'], ['AWS','#ff9900'], ['XGBoost','#f43f5e'],
    ['C++','#2563eb'], ['Linux','#eab308']
  ];
  const darkPaint = new Set(['#000000', '#141417']);
  function contrastInk(hex) {
    const m = hex.replace('#', '');
    if (m.length !== 6) return '#0a0a0a';
    const [r, g, b] = [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.49 ? '#ffffff' : '#0a0a0a';
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, min, max) => Math.max(min, Math.min(max,x));

  function gravityBox(box, tags) {
    const engine = Engine.create({enableSleeping:true, positionIterations:9});
    const items = new Map();
    const step = 1000 / 60;
    let width, height, size, groupSize, page = 0;
    let visible = false, frame = 0, last, elapsed, drag;

    function piece(kind, label, paint, x, y, w, h, ink) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'gravity-piece';
      el.dataset.kind = kind;
      el.style.setProperty('--width', w+'px');
      el.style.setProperty('--size', h+'px');
      el.style.setProperty('--paint', paint);
      if (ink) el.style.setProperty('--ink', ink);
      if (darkPaint.has(paint)) el.style.borderColor = '#888';
      if (kind === 'tag') el.style.fontSize = Math.min(h*.45, (w-7)/(label.length*.54))+'px';
      el.textContent = label;
      const cycle = kind === 'tag' && groupSize < tags.length;
      el.setAttribute('aria-label', kind === 'tag' ? label + (cycle ? ', show next skills' : ', bounce') : 'Bounce '+kind);
      box.append(el);
      const options = {restitution:kind === 'ball' ? .83 : .48, friction:.18, frictionAir:.012};
      const body = kind === 'ball' ? Bodies.circle(x,y,h/2,options) :
        Bodies.rectangle(x,y,w,h,{...options,chamfer:{radius:h*(kind === 'tag' ? .45 : .2)}});
      items.set(el, {body,w,h,kind});
      Composite.add(engine.world,body);
      if (!reduced.matches) {
        Body.setVelocity(body,{x:(Math.random()-.5)*2,y:-Math.random()*2});
        Body.setAngularVelocity(body,(Math.random()-.5)*.06);
      }
    }

    function layout() {
      width = box.clientWidth;
      height = box.clientHeight;
      if (!width || !height) return;
      drag = null;
      Composite.clear(engine.world);
      Engine.clear(engine);
      items.clear();
      box.replaceChildren();
      // Reserve a lane for bouncing shapes, then fit ~50% fill of curated tools.
      const rows = clamp(Math.floor(height / (width < 360 ? 24 : 38)),1,2);
      size = clamp(Math.min(height/(rows+1.2),width/18.5),18,33);
      const columns = clamp(Math.floor((width-size*1.6)/(size*2.92)),1,Math.min(7,Math.ceil(tags.length/rows)));
      groupSize = Math.min(tags.length,columns*rows);
      if (page >= tags.length) page = 0;
      const count = groupSize;
      const lane = size * (width > 400 ? 2.2 : 1.5);
      const cell = (width-lane)/columns;
      const rowHeight = height/rows;
      for (let i=0; i<count; i++) {
        const [label,paint] = tags[(page+i)%tags.length];
        const row = Math.floor(i/columns);
        const x = (i%columns+.5)*cell + (row%2 ? lane : 0);
        const w = Math.min(cell-2, size*(1.02 + label.length*.235));
        const ink = contrastInk(paint);
        piece('tag',label,paint,x,(row+.5)*rowHeight,w,size,ink);
      }
      for (let row=0;row<rows;row++) {
        const center = row%2 ? lane/2 : width-lane/2;
        const y = (row+.5)*rowHeight;
        const d = Math.min(size,lane*.47);
        piece('ball','',['var(--accent)','var(--blue)','var(--green)'][row],center-lane*.25,y,d,d);
        piece('block',row%2 ? '↗':'✳',row%2 ? 'var(--accent)' : 'var(--yellow)',center+lane*.25,y,d,d);
      }
      const wall = {isStatic:true,friction:.1,restitution:.45};
      Composite.add(engine.world,[
        Bodies.rectangle(width/2,-40,width+160,80,wall),
        Bodies.rectangle(width/2,height+40,width+160,80,wall),
        Bodies.rectangle(-40,height/2,80,height,wall),
        Bodies.rectangle(width+40,height/2,80,height,wall)
      ]);
      engine.gravity.y = .52;
      draw();
      if (visible) enter();
    }

    function draw() {
      for (const [el,item] of items) {
        const {body,w,h} = item;
        const {x,y} = body.position;
        const transform = `translate3d(${x-w/2}px,${y-h/2}px,0) rotate(${body.angle}rad)`;
        if (item.transform !== transform) {
          item.transform = transform;
          el.style.transform = transform;
        }
      }
    }
    function simulate() {
      for (const {body,kind} of items.values()) {
        if (body === drag?.body) {
          const limit = size*.34;
          Body.setVelocity(body,{
            x:clamp((drag.x-body.position.x)*.35,-limit,limit),
            y:clamp((drag.y-body.position.y)*.35,-limit,limit)
          });
        }
        if (kind === 'tag' && !body.isSleeping) {
          Body.setAngularVelocity(body,clamp(body.angularVelocity*.88-body.angle*.046,-.09,.09));
        }
      }
      Engine.update(engine,step);
    }
    function tick(now) {
      frame = 0;
      elapsed += Math.min(66,now-last);
      last = now;
      const stepped = elapsed >= step;
      while (elapsed >= step) {simulate();elapsed -= step;}
      if (!stepped) {
        frame = requestAnimationFrame(tick);
        return;
      }
      draw();
      for (const {body} of items.values()) {
        if (drag || !body.isSleeping) {
          frame = requestAnimationFrame(tick);
          break;
        }
      }
    }
    function wake() {
      if (frame || !visible || document.hidden || reduced.matches) return;
      last = performance.now();
      elapsed = 0;
      frame = requestAnimationFrame(tick);
    }
    function enter() {
      if (!items.size || document.hidden) return;
      box.classList.add('ready');
      if (reduced.matches) return;
      if(box.closest('.opening-banner') && performance.now()-entryTime<260){
        // Lower rows land first. Matter owns transform, so use translate for entry.
        const pieces=[...items].sort(([,a],[,b])=>b.body.position.y-a.body.position.y ||
          a.body.position.x-b.body.position.x);
        pieces.forEach(([el,item],i)=>{
          el.animate([
            {translate:'0 -'+(height+item.h)+'px',opacity:0,easing:'cubic-bezier(.38,0,.82,.55)'},
            {translate:'0 0',opacity:1,offset:.66,easing:'ease-out'},
            {translate:'0 -6px',offset:.8,easing:'ease-in'},
            {translate:'0 0'}
          ],{duration:900,delay:i*44,fill:'backwards'});
        });
        wake();
        return;
      }
      let i = 0;
      for (const el of items.keys()) {
        el.animate([{translate:'0 -'+height+'px'},{translate:'0 0'}],
          {duration:420,delay:22*i++,fill:'backwards',easing:'cubic-bezier(.22,.8,.35,1)'});
      }
      wake();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      drag = null;
      box.getAnimations({subtree:true}).forEach(a=>a.cancel());
    }
    function point(e) {
      const r=box.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top};
    }
    box.addEventListener('pointerdown',e=>{
      const item=items.get(e.target);
      if (!item || !e.isPrimary || e.button!==0) return;
      const {x,y}=point(e);
      e.target.setPointerCapture(e.pointerId);
      drag={...item,time:e.timeStamp,vx:0,vy:0,id:e.pointerId,x:item.body.position.x,y:item.body.position.y,x0:x,y0:y,dx:item.body.position.x-x,dy:item.body.position.y-y};
    });
    box.addEventListener('pointermove',e=>{
      const {x,y}=point(e);
      if (drag) {
        if (e.pointerId!==drag.id || (!drag.moved && Math.hypot(x-drag.x0,y-drag.y0)<4)) return;
        drag.moved=true;
        const rate = step / Math.max(8,e.timeStamp-drag.time);
        drag.vx = clamp((x+drag.dx-drag.x)*rate,-size*.36,size*.36);
        drag.vy = clamp((y+drag.dy-drag.y)*rate,-size*.36,size*.36);
        drag.time = e.timeStamp;
        drag.x=clamp(x+drag.dx,drag.w/2,width-drag.w/2);
        drag.y=clamp(y+drag.dy,drag.h/2,height-drag.h/2);
        Sleeping.set(drag.body,false);
        if (reduced.matches) {
          Body.setPosition(drag.body,{x:drag.x,y:drag.y});
          draw();
        } else wake();
      } else if (!reduced.matches && e.pointerType!=='touch') {
        for (const {kind,body} of items.values()) {
          if (kind!=='block') continue;
          const dx=body.position.x-x,dy=body.position.y-y;
          const d=Math.hypot(dx,dy);
          if (d<size*2.3 && d>size*.48) {
            Sleeping.set(body,false);
            Body.setVelocity(body,{x:dx/d*3,y:dy/d*3-1});
            wake();
          }
        }
      }
    });
    box.addEventListener('lostpointercapture',e=>{
      if (drag?.id!==e.pointerId) return;
      if (drag.moved) {
        if (!reduced.matches && e.timeStamp-drag.time<90) {
          Sleeping.set(drag.body,false);
          Body.setVelocity(drag.body,{x:drag.vx,y:drag.vy});
          wake();
        }
        e.target.dataset.dragged='true';
        setTimeout(()=>delete e.target.dataset.dragged,0);
      }
      drag=null;
    });
    box.addEventListener('click',e=>{
      const item=items.get(e.target);
      if (!item || e.target.dataset.dragged) return;
      if (item.kind==='tag' && groupSize<tags.length) {
        page = page+groupSize>=tags.length ? 0 : page+groupSize;
        layout();
        if (!e.detail) box.firstElementChild.focus({preventScroll:true});
      } else if (!reduced.matches) {
        Sleeping.set(item.body,false);
        Body.setVelocity(item.body,{x:(Math.random()-.5)*5,y:-size*.22});
        wake();
      }
    });
    box.addEventListener('keydown',e=>{
      const item=items.get(e.target);
      const direction={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if (!item || !direction) return;
      e.preventDefault();
      const [x,y]=direction;
      const {body,w,h}=item;
      if (reduced.matches) {
        Body.setPosition(body,{x:clamp(body.position.x+x*8,w/2,width-w/2),y:clamp(body.position.y+y*8,h/2,height-h/2)});
        draw();
      } else {
        Sleeping.set(body,false);
        Body.setVelocity(body,{x:x*6,y:y*6});
        wake();
      }
    });
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if (visible) enter(); else stop();
    }).observe(box);
    new ResizeObserver(()=>{page=0;layout()}).observe(box);
    reduced.addEventListener('change',()=>{stop();layout()});
    document.addEventListener('visibilitychange',()=>{
      if (document.hidden) stop();
      else if (visible && !box.classList.contains('ready')) enter();
      else wake();
    });
  }

  const projectTools = [
    ['Python','#f9e880'], ['React','#63d9fb'], ['Next.js','#000000'], ['FastAPI','#57deb5'],
    ['OpenCV','#ff7775'], ['TypeScript','#1d4ed8'], ['Node.js','#6ad977'], ['LangChain','#cc9aff'],
    ['MongoDB','#47c76a'], ['PyTorch','#ff8559'], ['NumPy','#92a3ff'], ['JavaScript','#ffcf28']
  ];
  let entryTime=performance.now();
  const start=()=>document.querySelectorAll('[data-gravity-box]').forEach(box=>{
    gravityBox(box, box.closest('.projects-cover') ? projectTools : skills);
  });
  if(document.querySelector('#tv-intro')) window.addEventListener('hero-enter',()=>{entryTime=performance.now();start()},{once:true});
  else start();
})();
