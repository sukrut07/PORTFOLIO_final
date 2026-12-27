export const games = {
  '/xo':['X / O','Tic-tac-toe against the computer','×○'],
  '/snake':['Snake','Collect fruit and avoid your tail','▟'],
  '/prism':['Prism Run','Match cards against the computer','♢'],
  '/orbit':['Orbit Patrol','Defend the station from drones','▲'],
  '/pairs':['Pairs','Find six matching pairs','▦']
};
export const hidden = new Set(['/all','/secret',...Object.keys(games),'/xoxo','/tictactoe','/snakes']);
export const aliases={'/xoxo':'/xo','/tictactoe':'/xo','/snakes':'/snake'};

export function Biography(){
  return <div className="shell-bio">
    <div><b>Sukrut Dusane</b> · Pune, India</div>
    <div>I study computer science at MITAOE.</div>
    <div>B.Tech in AI & ML · 2025–2029 · CGPA 8.5/10</div>
    <div>I attended Podar International School, Chinchwad.</div>
    <div>Class XII · 87% in 2025</div>
    <div>Class X · 96.4% in 2023</div>
    <div>I build computer vision tools and full-stack apps.</div>
    <div>I explore machine learning, automation and game development.</div>
    <div>I work with Python, PyTorch, OpenCV and React.</div>
    <div>I’m a founding engineer at OBLIQ-in.</div>
    <div>I interned at VLED Labs in summer 2026.</div>
    <div>I contribute to Social Winter of Code.</div>
    <div>I also work on animation with Vertex GDNA.</div>
    <div>40+ projects · 40+ certificates</div>
    <div>15+ competitions · 3 wins</div>
    <div>I enjoy cycling, playing football, swimming, collecting Hot Wheels, and gaming.</div>
    <div><a href="https://github.com/sukrut07" target="_blank" rel="noreferrer">GitHub @sukrut07</a> · <a href="projects.html">Projects</a> · <a href="assets/resume.pdf" target="_blank" rel="noreferrer">Résumé</a></div>
    <div><a href="mailto:sukrut.dusane@gmail.com">sukrut.dusane@gmail.com</a></div>
  </div>
}
