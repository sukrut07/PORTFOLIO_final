// Show the TV on first entry and every homepage refresh, but not on return navigation.
(() => {
  if (window.top !== window || document.body.dataset.page !== 'home') return;
  const preview = ['localhost','127.0.0.1'].includes(location.hostname) &&
    new URLSearchParams(location.search).has('tv');
  if (!preview) {
    if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
    try {
      if (!reload && sessionStorage.getItem('hero-seen')) return;
      sessionStorage.setItem('hero-seen','1');
    } catch {
      // Storage can be blocked. The homepage intro still works without it.
    }
  }

  const intro=document.createElement('dialog');
  intro.id='tv-intro';
  intro.setAttribute('aria-label','Enter Sukrut Dusane’s portfolio');
  intro.innerHTML='<div role="button" tabindex="0" aria-label="Click here to enter the portfolio"></div>';
  document.body.classList.add('tv-visit');
  document.body.append(intro);
  intro.showModal();
  const stage=intro.firstElementChild;
  let tv, entering=false, revealed=false;
  // The texture follows the glass aspect ratio of the selected model.
  const titleSettledAt=.36;
  function paintScreen(ctx,width,height,progress){
    const u=Math.min(1,progress/titleSettledAt);
    const mix=u*u*(3-2*u);
    const size=Math.min(width*.072,height*.126);
    ctx.save();
    ctx.fillStyle='#fffaf0';
    ctx.font='bold '+size+'px monospace';
    ctx.textAlign='center';
    function line(text,alpha,offset){
      const m=ctx.measureText(text);
      ctx.globalAlpha=alpha;
      ctx.fillText(text,(width+m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
        (height+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2+offset*size);
    }
    line('Click here',1-mix,-mix);
    line('My Portfolio',mix,1-mix);
    ctx.restore();
  }

  function resumeScenes(){
    window.dispatchEvent(new Event('hero-settled'));
  }
  function reveal(){
    if(revealed)return;
    revealed=true;
    const motion=window.gsap;
    if(!motion || matchMedia('(prefers-reduced-motion: reduce)').matches){
      window.dispatchEvent(new Event('hero-enter'));
      resumeScenes();
      return;
    }

    // Animate individual translation, leaving the layout and drag transforms intact.
    // Sample GSAP easing once so the compositor can run the entire entrance.
    const curves=new Map();
    function curve(name){
      if(!CSS.supports('animation-timing-function','linear(0, 1)'))return 'ease-out';
      if(!curves.has(name)){
        const ease=motion.parseEase(name);
        const points=Array.from({length:61},(_,i)=>ease(i/60).toFixed(5));
        curves.set(name,'linear('+points.join(',')+')');
      }
      return curves.get(name);
    }
    function appear(selector,at,offset,duration,ease='power3.out',blur=6,stagger=0){
      document.querySelectorAll(selector).forEach((el,index)=>{
        const delay=1000*(.24+at+index*stagger);
        const x=el.matches('.record-island')?'-50%':'0px';
        const fade=Math.min(560,duration*720);
        el.animate([{opacity:0},{opacity:1}],{delay,duration:fade,fill:'backwards',easing:'ease-out'});
        if(offset)el.animate([{translate:x+' '+offset+'px'},{translate:x+' 0px'}],
          {delay,duration:duration*1000,fill:'backwards',easing:curve(ease)});
        if(blur)el.animate([{filter:'blur('+Math.min(blur,3)+'px)'},{filter:'blur(0px)'}],
          {delay,duration:fade,easing:'ease-out'});
      });
    }
    // Hold the empty frame briefly before filling it from both edges.
    appear('.cube-field',.04,0,.72,'sine.out',0);
    appear('.opening-banner>p',.12,-55,.78);
    appear('.pulse-heart',.21,-26,.65,'back.out(1.35)',3);
    // The name fades in once its mask is ready. Keep the original vertical motion.
    document.querySelector('#hero-title')?.animate(
      [{transform:'translateY(-42px)'},{transform:'translateY(0)'}],
      {delay:450,duration:1120,fill:'backwards',easing:curve('power3.out')}
    );
    appear('.lanyard-scene,.lanyard:not(.webgl-active)',.29,-innerHeight*.76,1.78,'back.out(.38)',0);
    appear('.game-launch>*',.49,36,.7,'back.out(1.15)',5,.065);
    appear('.flow-menu-label',.54,25,.64,'power3.out',4,.07);
    appear('.build-line',.57,52,.82);
    appear('.navbar',.69,76,1.02,'back.out(1.12)',6);
    appear('.record-island',.48,-50,.7,'power3.out',3);
    appear('.six-widgets',.82,30,.54,'power3.out',3);
    setTimeout(()=>window.dispatchEvent(new Event('hero-enter')),380);
    setTimeout(resumeScenes,2300);
  }
  function finish(){
    if(!intro.isConnected)return;
    if(entering)reveal();
    else {
      window.dispatchEvent(new Event('hero-enter'));
      resumeScenes();
    }
    intro.close();
    intro.remove();
    tv?.dispose?.();
  }
  intro.oncancel=finish;
  stage.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      enter();
    }
  };
  function enter(){
    if(entering)return;
    entering=true;
    if(!tv)return finish();
    tv.enter();
    setTimeout(()=>{if(!revealed)finish()},4200);
  }
  let press;
  stage.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.button===0)press=[e.clientX,e.clientY];
  },true);
  stage.addEventListener('pointerup',e=>{
    if(!press || !e.isPrimary)return;
    const moved=Math.hypot(e.clientX-press[0],e.clientY-press[1]);
    press=null;
    if(moved>10)return;
    enter();
  },true);
  import('./retro-tv.js?v=3').then(()=>{
    if(!intro.open)return;
    const {SETS,createRetroTV}=window.MFRetroTV;
    const set=SETS[Math.floor(Math.random()*SETS.length)].id;
    tv=createRetroTV(stage,{
      set, label:'SUKRUT DUSANE', showButton:false,
      site:'',diveTime:1.45
    },{paintScreen,titleSettledAt,onMode:mode=>{
      if(mode==='zoom'){
        entering=true;
        intro.dataset.zooming='true';
        window.dispatchEvent(new Event('hero-zoom'));
      }
      if(mode==='inside'){
        // Fade the TV into a solid black frame before exposing any hero content.
        intro.style.background='#000';
        const blackout=stage.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards',easing:'ease-in-out'});
        blackout.onfinish=()=>{
          if(!intro.open)return;
          tv?.dispose?.();
          tv=null;
          requestAnimationFrame(()=>{
            if(!intro.open)return;
            reveal();
            const fade=intro.animate([{opacity:1,offset:0},{opacity:1,offset:.25},{opacity:0}],{duration:480,fill:'forwards',easing:'ease-in-out'});
            fade.onfinish=finish;
          });
        };
      }
    }});
    if(!tv?.ok)finish();
  }).catch(finish);
})();
