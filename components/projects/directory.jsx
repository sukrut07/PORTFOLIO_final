const colors=['#3B82F6','#EF4444','#FACC15','#16A34A','#F97316'];
const sections={
  about:[
    ['Profile','Introduction','.about-hero'],
    ['About me','Sukrut Dusane','.about-portrait'],
    ['Engineering','My approach','.about-copy'],
    ['Education','Academic history','#education'],
    ['Principles','Core principles','.principles-section']
  ],
  contact:[
    ['Get in touch','Contact me','.contact-card'],
    ['Direct contact','Reach out directly','.contact-detail-card'],
    ['Networks','Developer profiles','.socials-card'],
    ['Resume','Resume & coursework','.resume-card']
  ],
  portfolio:[
    ['Projects','Selected work','#work'],
    ['Profile','Engineering focus','.opening'],
    ['Journey','Engineering journey','.journey'],
    ['Overview','Beyond the stack','.profile-hero-card'],
    ['In progress','Currently building','.currently-building-section']
  ],
  certifications:[
    ['Artificial intelligence','AI & generative AI','#cat-ai'],
    ['Machine learning','Machine learning & data science','#cat-ml'],
    ['Programming','Programming & systems engineering','#cat-prog'],
    ['Cloud & security','Cloud, security & emerging systems','#cat-cloud']
  ]
};

export function createDirectory(){
  const page=document.body.dataset.page;
  const title=document.querySelector('#hero-title').textContent.trim() || document.title.split('|')[0].trim();
  const reader=document.querySelector('.section-reader');
  const scroll=reader.querySelector('.section-scroll');
  const back=reader.querySelector('.back-folders');
  const stage=document.querySelector('.portrait-stage');
  let origin;
  function show(target){
    origin=document.activeElement;
    stage.inert=true;
    reader.hidden=false;
    back.focus({preventScroll:true});
    if(page==='skills' && !reader.querySelector(target || '.skills-category-title')){
      const input=reader.querySelector('#skills-search-input');
      input.value='';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      reader.querySelector('[data-skill-filter="all"]').click();
    }
    const node=typeof target==='string'?reader.querySelector(target):target;
    scroll.scrollTop=node ? scroll.scrollTop+node.getBoundingClientRect().top-scroll.getBoundingClientRect().top-12 : 0;
  }
  function close(){
    reader.hidden=true;
    stage.inert=false;
    origin?.focus({preventScroll:true});
  }
  back.onclick=close;
  reader.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !document.querySelector('.modal:not([hidden])')) close();
  });
  const folders=[];
  function add(label,entries){
    const items=entries.map(([name,target])=>({
      title:name,open:()=>show(target),
      content:<div className="role-paper"><strong>{name}</strong><small>View ↗</small></div>
    }));
    folders.push({label,color:colors[folders.length],items});
  }
  if(page==='skills'){
    const categories=[
      ['AI & vision','ai-ml','advanced-ai','computer-vision'],
      ['Development','programming','full-stack','game-dev'],
      ['Data','data-science','databases'],
      ['Systems','networking','cs-fundamentals'],
      ['Tools & practices','tools','practices']
    ];
    for(const [label,...ids] of categories){
      add(label,ids.map(id=>[skillsCategories.find(cat=>cat.id===id).title,'#cat-'+id]));
    }
  }else if(page==='achievements'){
    const cards=[...reader.querySelectorAll('.comp-card')];
    const groups=['Hackathons','Innovation','Challenges','Game & data','Web3 & cloud'];
    const rules=[/Hackathon/i,/Innovation|Global AI|Space/i,/Case Study|FinTech/i,/Game Jam|Data Science/i,/Cloud|Web3/i];
    const buckets=groups.map(()=>[]);
    for(const card of cards){
      const index=rules.findLastIndex(rule=>rule.test(card.dataset.certCategory));
      buckets[Math.max(0,index)].push([card.dataset.certTitle,card]);
    }
    groups.forEach((label,i)=>{if(buckets[i].length)add(label,buckets[i])});
  }else{
    for(const [label,name,target] of sections[page])add(label,[[name,target]]);
  }
  const entries=[{title:'View all',open:()=>show(null)},...folders.flatMap(folder=>folder.items)];
  close();
  function followHash(){
    const target=document.getElementById(location.hash.slice(1));
    if(target && reader.contains(target))show(target);
  }
  window.addEventListener('hashchange',followHash);
  followHash();
  return {title,folders,entries};
}
