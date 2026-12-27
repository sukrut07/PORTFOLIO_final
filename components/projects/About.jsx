import BranchedMenu from './EducationMenu';
import PatternWaves from "./PatternWaves";
import Terminal from './Terminal';
import {useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import MagicBento from './MagicBento';
import {createPortal} from 'react-dom';
import {SiGithub,SiLeetcode,SiCodechef,SiInstagram,SiCredly} from 'react-icons/si';
import {FaLinkedin} from 'react-icons/fa';
import './About.css';

const github='https://github.com/sukrut07';
const linkedin='https://www.linkedin.com/in/sukrut-dusane-b44813386/';
const socials=[
  ['GitHub · @sukrut07',github,SiGithub],
  ['LinkedIn',linkedin,FaLinkedin],
  ['LeetCode','https://leetcode.com/u/sukrut_07/',SiLeetcode],
  ['CodeChef','https://www.codechef.com/users/sukrut_07',SiCodechef],
  ['Instagram','https://www.instagram.com/sukrut.xo/',SiInstagram],
  ['Credly','https://www.credly.com/users/sukrut-dusane',SiCredly]
];
function SocialLinks(){
  const [tip,setTip]=useState(null);
  function show(event,label){
    const {left,width,bottom}=event.currentTarget.getBoundingClientRect();
    setTip({label,left:left+width/2,top:bottom+6});
  }
  function hide(){setTip(null)}
  useEffect(()=>{
    window.addEventListener('scroll',hide,true);
    window.addEventListener('resize',hide);
    return ()=>{
      window.removeEventListener('scroll',hide,true);
      window.removeEventListener('resize',hide);
    };
  },[]);
  return <div className="social-links" onKeyDown={event=>{if(event.key==='Escape')hide()}}>
    {socials.map(([name,url,Icon])=>{
      const label=url===github?'GitHub':name;
      return <a className="wave" key={name} href={url} aria-label={label} target="_blank" rel="noreferrer"
        onMouseEnter={event=>show(event,label)} onMouseLeave={hide}
        onFocus={event=>show(event,label)} onBlur={hide} onClick={hide}>
        <Icon aria-hidden="true"/>
      </a>
    })}
    {tip && createPortal(<div className="social-tip" aria-hidden="true"
      style={{left:tip.left,top:tip.top}}>{tip.label}</div>,document.body)}
  </div>
}

const label=text=><div className="panel-caption">{text}</div>;
function Profile(){

  const [notice,setNotice]=useState('');
  useEffect(()=>{
    if(!notice)return;
    const timer=setTimeout(()=>setNotice(''),2400);
    return ()=>clearTimeout(timer);
  },[notice]);
  async function share(){
    const url=new URL('about.html',location.href).href;
    try{
      if(navigator.share)return await navigator.share({title:'Sukrut Dusane',url});
      await navigator.clipboard.writeText(url);
      setNotice('Link copied');
    }catch(error){
      if(error.name!=='AbortError')window.prompt('Copy profile link',url);
    }
  }
  return <>
    <div className="identity-top">
      <img src="assets/optimized/profile.webp" alt="Sukrut Dusane"/>
      <div className="identity-copy">
        <strong>Sukrut Dusane</strong>
        <p>CSE · AI & ML · Pune</p>
        <a href="mailto:sukrut.dusane@gmail.com">sukrut.dusane@gmail.com</a>
      </div>
      <small role="status">{notice}</small>
    </div>
    <SocialLinks/>
    <div className="identity-stats">
      <a href="projects.html"><b>40+</b>Projects</a>
      <a href="certifications.html"><b>40+</b>Certificates</a>
      <a href="participations.html"><b>3</b>Wins</a>
    </div>

    <div className="identity-actions">
      <button type="button" className="nudge" aria-haspopup="dialog" data-open-modal>Get in touch<i aria-hidden="true"></i></button>
      <button type="button" className="wave" aria-label="Share profile" title="Share profile" onClick={share}>
        <svg viewBox="0 0 24 24"><path d="M12 15V2m-5 5 5-5 5 5M6 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1"/></svg>
      </button>
      <a className="stagger" href="assets/resume.pdf" target="_blank" rel="noreferrer" aria-label="Résumé">
        <span aria-hidden="true">{Array.from('Résumé ↗',(letter,i)=>
          <span key={i} style={{'--step':i}}>{letter}</span>)}</span>
      </a>
      <a href="assets/sukrut-dusane.vcf" download className="wave" aria-label="Save contact" title="Save contact">
        <svg viewBox="0 0 24 24"><path d="M5 5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v16a1 1 0 0 1-1.5.85L12 18l-5.5 3.85A1 1 0 0 1 5 21Z"/></svg>
      </a>
    </div>
  </>;
}
const education=[
  {label:'MITAOE, Pune',children:[
    {value:'degree',label:<><b>B.Tech CSE (AI & ML)</b><small>2025–2029 · CGPA 8.5/10</small></>}
  ]},
  {label:'Podar International School, Chinchwad',children:[
    {value:'xii',label:<><b>Class XII · 87%</b><small>2024–2025</small></>},
    {value:'x',label:<><b>Class X · 96.4%</b><small>2022–2023</small></>}
  ]}
];

const items=[
  {id:"profile",content:<div className="about-profile-body"><Profile/></div>},
  {id:'build',content:<><strong>About me</strong>
    <p>I’m an engineering student in Computer Science (AI &amp; ML) at MIT Academy of Engineering who enjoys turning ideas into working software. My work focuses on machine learning, computer vision, full-stack applications, automation, and AI-powered systems. I build actively through hackathons, technical projects, and open-source contributions.</p></>},
  {id:'education',content:<><div className="edu-head" id="education">{label('Education')}<a href="assets/resume.pdf" target="_blank" rel="noreferrer">Résumé ↗</a></div>
    <BranchedMenu className="education-menu" items={education} defaultOpen={[0,1]}
      rowHeight={42} indent={32} trunk={12} />
</>},
  {id:'terminal',content:<Terminal socials={socials}/>},
];
function About(){
  const banner=document.getElementById("about-animation");
  useEffect(()=>{
    if(location.hash==='#education')document.getElementById('education').scrollIntoView();
  },[]);
  return <>
    {banner && createPortal(<PatternWaves
      preset="silk" color="#ffffff" backgroundColor="#0b0b0c" fade="edges"
      interactive cursorSize={50} cursorStrength={0.6} pattern="dot" wave="silk"
      spacing={9} markSize={0.95} depth={0.95} light={0} shine={0.8} contrast={1.2}
      speed={0.35} scale={1} direction={20} opacity={1} fadeSize={0.5}
      characters=".:-=+*#%@" intro paused={false}/>,banner)}
    <div className="about-scroll">
      <MagicBento items={items} columns={4} rowHeight={200} gap={12} radius={20} enableBorderGlow={false}
        enableSpotlight={false} clickEffect enableStars={false} particleCount={24}
        enableTilt={false} enableMagnetism={false} textAutoHide intro/>
    </div>
  </>
}
createRoot(document.getElementById('project-gallery')).render(<About/>);
