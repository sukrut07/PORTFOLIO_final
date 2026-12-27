// Commands return display content only. No input is evaluated as code.
const fortunes = [
  'The bug you’re chasing is one console.log away.',
  'Your next side project will start as a five-minute fix.',
  'A fresh pair of eyes will spot the missing semicolon.'
];

export const commands = {
  '/tree': () => null,
  '/help': ({list,mac}) => <>
    <b>Commands</b> · Type or select one, or write Python, C++, or Bash directly.
    {list()}
    Tab completes a prefix. ↑ ↓ recall commands. {mac?'⌘ + K':'Ctrl + L'} clears the screen.
  </>,
  '/about': () => <>I’m <b>Sukrut Dusane</b>, a computer science student in Pune. I build computer vision tools and full-stack apps.</>,
  '/skills': () => <><b>AI &amp; vision</b> · Python, PyTorch, OpenCV<br/><b>Web</b> · React, FastAPI, SQL · <a href="skills.html">All skills ↗</a></>,
  '/languages': () => 'English · Hindi · Marathi · French · German',
  '/projects': () => <a href="projects.html">Browse projects ↗</a>,
  '/experience': () => <>Founding Engineer at OBLIQ-in and open-source developer at SWOC. <a href="qualifications.html">Experience timeline ↗</a></>,
  '/education': () => <><b>MITAOE, Pune</b> · B.Tech CSE (AI &amp; ML), 2025–2029 · CGPA 8.5/10<br/>Podar International School · XII 87% · X 96.4%</>,
  '/hobbies': ({button}) => <div className="shell-hobbies">
    <div>Outside of coding, I like staying active outdoors and tinkering with creative interests:</div>
    <div className="shell-links shell-list">
      <span><b>Cycling</b> · Getting out on two wheels for rides and clearing my head.</span>
      <span><b>Football</b> · Playing matches on the field and following the game.</span>
      <span><b>Swimming</b> · Getting laps in the pool to recharge and stay active.</span>
      <span><b>Hot Wheels</b> · Hunting and collecting die-cast castings and classic car models.</span>
      <span><b>Games &amp; animation</b> · Playing games, experimenting with 2D motion, and sketching interactive visuals.</span>
    </div>
    <div className="shell-links">
      <span><b>Play here</b> ·</span>
      {['/snake', '/orbit', '/prism', '/xo', '/pairs'].map(button)}
    </div>
  </div>,
  '/connect': ({socials}) => <div className="shell-links shell-list">
    <a href="mailto:sukrut.dusane@gmail.com">Personal email</a>
    <a href="mailto:202501110114@mitaoe.ac.in">College email</a>
    <a href="tel:+919175117543">+91 91751 17543</a>
    {socials.map(([name,url])=><a key={name} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}
  </div>,
  '/github': ({socials}) => <a href={socials[0][1]} target="_blank" rel="noreferrer">github.com/sukrut07 ↗</a>,
  '/resume': () => <a href="assets/resume.pdf" target="_blank" rel="noreferrer">Open résumé PDF ↗</a>,
  '/clear': () => null,
  '/history': ({history,button}) => history.length
    ? <div className="shell-links shell-list">{history.map((cmd,i)=><span key={i}>{i+1} {button(cmd)}</span>)}</div>
    : 'No previous commands yet.',
  '/whoami': () => <><b>@sukrut07</b> · Sukrut Dusane · Pune, India</>,
  '/sudo': () => 'Permission denied. Even I need a code review.',
  '/coffee': () => '☕ Coffee brewed. One more bug before bed?',
  '/fortune': () => fortunes[Math.floor(Math.random()*fortunes.length)]
};

export const modeCommands = ['/bash', '/python', '/cpp'];
export const names = [...Object.keys(commands), ...modeCommands];
export const publicNames = Object.keys(commands).filter(name=>!['/sudo','/coffee','/fortune'].includes(name));

export function normalize(text){
  const raw=text.trim();
  if(!raw) return '';
  if(raw.startsWith('/')) return raw.toLowerCase();
  const bare='/'+raw.toLowerCase();
  return names.includes(bare) ? bare : raw;
}

// Accept a single insertion, deletion or substitution when suggesting a correction.
export function closest(cmd){
  if(!cmd.startsWith('/')) return null;
  return names.find(name=>{
    if(Math.abs(name.length-cmd.length)>1)return false;
    let i=0;
    while(i<cmd.length && cmd[i]===name[i])i++;
    return cmd.slice(i+Number(cmd.length>=name.length))===name.slice(i+Number(name.length>=cmd.length));
  });
}
