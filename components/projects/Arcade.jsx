import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {games} from './hiddenCommands';
import './Arcade.css';

function shuffle(values){
  const a=[...values];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function Status({children}){return <p role="status">{children}</p>}
const triples=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const wins=(board,mark)=>triples.some(line=>line.every(i=>board[i]===mark));
function useTurn(enabled,play,delay=650){
  useEffect(()=>{
    if(!enabled)return;
    const timer=setTimeout(play,delay);
    return ()=>clearTimeout(timer);
  },[enabled,play,delay]);
}

function XO({auto}){
  const [board,set]=useState(Array(9).fill(''));
  const mark=board.filter(Boolean).length%2?'O':'X';
  const result=wins(board,'X')?'X wins!':wins(board,'O')?'O wins!':board.every(Boolean)?'Draw.':'';
  const waiting=auto||mark==='O';
  const move=i=>set(board.with(i,mark));
  useTurn(!result&&waiting,()=>{
    const open=shuffle(board.map((_,j)=>j).filter(j=>!board[j]));
    const finish=m=>open.find(j=>wins(board.with(j,m),m));
    move(finish(mark)??finish(mark==='O'?'X':'O')??(open.includes(4)?4:open[0]));
  },450);
  return <><Status>{result||(waiting?'Bot playing '+mark+'…':'Your turn · X')}</Status>
    <div className="arc-grid xo">{board.map((v,i)=>
    <button key={i} aria-label={'Square '+(i+1)+' '+v} disabled={!!result||waiting||!!v} onClick={()=>move(i)} data-mark={v}>{v}</button>)}</div></>
}

function Pairs({auto}){
  const [tiles]=useState(()=>shuffle([...'◆▲★●✚☾◆▲★●✚☾']));
  const [open,flip]=useState([]),[found,keep]=useState([]);
  const [seen,remember]=useState([]),[scores,score]=useState([0,0]);
  const [side,switchSide]=useState(0);
  const done=found.length===tiles.length;
  const waiting=auto||side===1;
  const hidden=tiles.map((_,i)=>i).filter(i=>!open.includes(i)&&!found.includes(i));
  function pick(i){
    flip([...open,i]);
    if(!seen.includes(i))remember([...seen,i]);
  }
  useTurn(open.length===2,()=>{
    if(tiles[open[0]]===tiles[open[1]]){
      keep([...found,...open]);
      score(scores.with(side,scores[side]+1));
    }else switchSide(1-side);
    flip([]);
  },700);
  useTurn(waiting&&!done&&open.length<2,()=>{
    // The bot can only match symbols revealed on earlier turns.
    const known=hidden.filter(i=>seen.includes(i));
    const pair=known.find(i=>open.length?tiles[i]===tiles[open[0]]:known.some(j=>j!==i&&tiles[i]===tiles[j]));
    pick(pair??shuffle(hidden.filter(i=>!seen.includes(i)))[0]??shuffle(hidden)[0]);
  },500);
  const player=auto?'Bot A':'You';
  const status=done?(scores[0]===scores[1]?'Draw':scores[0]>scores[1]?(auto?'Bot A wins':'You win'):'Bot B wins'):waiting?'Bot turn':'Your turn';
  return <><Status>{status} · {player} {scores[0]} : {scores[1]} Bot B</Status>
    <div className="arc-grid pairs">{tiles.map((v,i)=>{
      const visible=open.includes(i)||found.includes(i);
      return <button key={i} disabled={waiting||open.length===2||visible} aria-label={'Tile '+(i+1)+(visible?' '+v:'')} onClick={()=>pick(i)}>{visible?v:'?'}</button>
    })}</div><p>Match two tiles to keep your turn.</p></>
}

const suits=['◆','▲','●','✚'];
function deal(){
  const deck=shuffle(Array.from({length:32},(_,i)=>({s:i%4,n:1+Math.floor(i/4)})));
  return {player:deck.splice(0,5),bot:deck.splice(0,5),top:deck.pop(),deck,used:[],note:'Your turn.'};
}
function Prism({auto}){
  const [state,set]=useState(deal);
  const {player,bot,top,note}=state;
  const match=c=>c.s===top.s||c.n===top.n;
  const symbol=c=>suits[c.s]+' '+c.n;
  const end=!player.length||!bot.length||state.draw;
  useTurn(auto&&!end,()=>turn(player.findIndex(match)),850);
  function turn(index){
    const next={...state,player:[...player],bot:[...bot],deck:[...state.deck],used:[...state.used]};
    function play(hand,i){
      if(i<0){
        if(!next.deck.length){next.deck=shuffle(next.used);next.used=[]}
        if(next.deck.length)hand.push(next.deck.pop());
        else return false;
      }else{
        next.used.push(next.top);
        next.top=hand.splice(i,1)[0];
      }
      return true;
    }
    const moved=play(next.player,index);
    if(next.player.length){
      const j=next.bot.findIndex(c=>c.s===next.top.s||c.n===next.top.n);
      const replied=play(next.bot,j);
      next.draw=!replied&&!moved;
      next.note=j>=0?'Bot played '+symbol(next.top):replied?'Bot drew a card.':'Bot passed.';
    }
    set(next);
  }
  return <><Status>{!player.length?(auto?'Bot A wins!':'You win!'):!bot.length?'Bot wins.':state.draw?'Draw.':note} · Bot holds {bot.length}</Status>
    <div className="prism-face" data-suit={top.s}>{symbol(top)}</div>
    <p>Match the symbol or number. Empty your hand first.</p>
    <div className="prism-hand">{player.map((c,i)=><button data-suit={c.s} disabled={auto||end||!match(c)} key={symbol(c)} onClick={()=>turn(i)}>{symbol(c)}</button>)}</div>
    <button disabled={auto||end||player.some(match)} onClick={()=>turn(-1)}>{state.deck.length||state.used.length?'Draw & pass':'Pass'}</button></>
}

const directions={ArrowLeft:-1,ArrowRight:1,ArrowUp:-16,ArrowDown:16};
// Search for a route to the fruit without crossing the snake.
function snakeDirection(s){
  const head=s.snake[0],seen=new Set(s.snake.slice(0,-1));
  const queue=[[head,0]];
  let fallback=s.d;
  for(let i=0;i<queue.length;i++){
    const [cell,first]=queue[i];
    for(const d of Object.values(directions)){
      const next=cell+d;
      if(next<0||next>=256||Math.abs(next%16-cell%16)>1||seen.has(next))continue;
      if(next===s.food)return first||d;
      if(!first)fallback=d;
      seen.add(next);
      queue.push([next,first||d]);
    }
  }
  return fallback;
}
function pilot(s){
  if(s.snake)return {...s,next:snakeDirection(s)};
  const nearest=Math.max(...s.drones);
  if(nearest<0)return s;
  return {...s,x:s.x+Math.sign(nearest%16-s.x)};
}
function advance(s){
  if(s.snake){
    const d=s.next,head=s.snake[0],cell=head+d;
    const eat=cell===s.food;
    const tail=eat?s.snake:s.snake.slice(0,-1);
    if(cell<0||cell>=256||Math.abs(cell%16-head%16)>1||tail.includes(cell))return {...s,end:'Game over'};
    const snake=[cell,...tail];
    if(snake.length===256)return {...s,snake,end:'Board cleared!'};
    let food=s.food;
    if(eat)while(snake.includes(food))food=Math.floor(Math.random()*256);
    return {...s,snake,d,food};
  }
  const tick=s.tick+1;
  const shots=s.shots.map(i=>i-16).filter(i=>i>=0);
  if(tick%4===0)shots.push(224+s.x);
  const drones=[];
  let score=s.score;
  for(const pos of s.drones){
    const next=tick%7===0?pos+16:pos;
    const hit=shots.findIndex(i=>i===pos||i===next||i+16===pos);
    if(hit>=0){shots.splice(hit,1);score++}
    else if(next>=240)return {...s,end:'Station breached'};
    else drones.push(next);
  }
  if(tick%12===0)drones.push(s.spawn);
  return {...s,tick,shots,drones,score,end:score>=15?'Station secured!':null};
}
function GridGame({snake=false,auto}){
  const [s,set]=useState(()=>snake?{snake:[119,118,117],d:1,next:1,food:124}:{tick:0,x:7,drones:[18,40,62],shots:[],score:0});
  const [running,start]=useState(auto);
  const [started,setStarted]=useState(auto);
  const touch=useRef(null);
  useEffect(()=>{if(auto){start(true);setStarted(true)}},[auto]);
  function drag(e){
    if(!touch.current||auto||!running)return;
    const dx=e.clientX-touch.current.x,dy=e.clientY-touch.current.y;
    if(snake){
      if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;
      steer(Math.abs(dx)>Math.abs(dy)?(dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp'));
      touch.current=null;
    }else{
      const rect=e.currentTarget.getBoundingClientRect();
      const x=Math.max(0,Math.min(15,Math.floor((e.clientX-rect.left)*16/rect.width)));
      set(old=>({...old,x}));
    }
  }
  function steer(key){
    const d=directions[key];
    if(!d||(!snake&&Math.abs(d)>1))return;
    set(old=>old.end?old:snake?(d===-old.d?old:{...old,next:d}):{...old,x:Math.min(15,Math.max(0,old.x+d))});
  }
  useEffect(()=>{
    function key(e){
      if(e.metaKey||e.ctrlKey||e.altKey||auto)return;
      const dir=({w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight'})[e.key.toLowerCase()]||e.key;
      if(dir in directions){e.preventDefault();steer(dir)}
    }
    const pause=()=>start(false);
    if(!running||s.end)return;
    window.addEventListener('keydown',key);
    window.addEventListener('blur',pause);
    const timer=setInterval(()=>{
      const spawn=Math.floor(Math.random()*16);
      set(old=>old.end?old:advance({...(auto?pilot(old):old),spawn}));
    },snake?165:95);
    return ()=>{clearInterval(timer);window.removeEventListener('keydown',key);window.removeEventListener('blur',pause)};
  },[running,s.end,snake,auto]);
  return <><Status>{s.end|| (snake?'Eat the pink fruit.':'Auto-fire · Stop 15 drones.')} · Score {snake?s.snake.length-3:s.score}</Status>
    <svg className="arc-field"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);touch.current={x:e.clientX,y:e.clientY};if(!snake)drag(e)}}
      onPointerMove={drag} onLostPointerCapture={()=>touch.current=null} viewBox="0 0 160 160" aria-label={snake?'Snake board':'Space defense board'}>
      {snake?<><circle cx={s.food%16*10+5} cy={Math.floor(s.food/16)*10+5} r="4" fill="#ff6986"/>
        {s.snake.map((p,i)=><rect key={p} x={p%16*10} y={Math.floor(p/16)*10} width="9" height="9" rx="2" fill={i?'#38d9aa':'white'}/>)}</>:
        <><path transform={'translate('+10*s.x+' 150)'} d="M0 10L5 0L10 10L5 8Z" fill="#51dffc"/>
          {s.drones.map(p=><path key={p} transform={'translate('+p%16*10+' '+Math.floor(p/16)*10+')'} d="M0 1L5 4L10 1L8 8H2Z" fill="#ff7299"/>)}
          {s.shots.map(p=><rect key={p} x={p%16*10+4} y={Math.floor(p/16)*10} width="2" height="6" fill="#ffdc68"/>)}</>}
    </svg>
    <small>{auto?'Bot steering · Switch to Play to take over':snake?'Swipe, use arrows or WASD':'Drag to aim, use ← → or A / D'}</small>
    <div className="arc-controls">
      <button disabled={!!s.end} onClick={()=>{setStarted(true);start(!running)}}>{running?'Pause':started?'Resume':'Start'}</button>
      {Object.keys(directions).slice(0,snake?4:2).map((k,i)=><button key={k} aria-label={k.slice(5)} disabled={auto||!running||!!s.end} onClick={()=>steer(k)}>{'←→↑↓'[i]}</button>)}
    </div></>
}
const views={'/xo':XO,'/snake':GridGame,'/orbit':GridGame,'/prism':Prism,'/pairs':Pairs};
export default function Arcade({initial,close}){
  const ref=useRef(null);
  const [game,select]=useState(initial),[round,restart]=useState(0);
  const [auto,setAuto]=useState(false);
  const Game=views[game];
  useLayoutEffect(()=>{ref.current.showModal()},[]);
  return createPortal(<dialog className="arcade" ref={ref} aria-labelledby="arc-title" onClose={close}
    onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
    <div><header><span>SD / ARCADE</span><button aria-label="Close arcade" onClick={()=>ref.current.close()}>×</button></header>
      <h2 id="arc-title">{Game?games[game][0]:'Choose a game'}</h2>
      {Game?<><div className="arc-mode" role="group" aria-label="Player control">
          <button aria-pressed={!auto} onClick={()=>setAuto(false)}>Play</button>
          <button aria-pressed={auto} onClick={()=>setAuto(true)}>Bot play</button>
        </div>
        <Game auto={auto} key={game+round} snake={game==='/snake'}/>
        <footer><button onClick={()=>{setAuto(false);select('/secret')}}>← Games</button><button onClick={()=>restart(round+1)}>Restart</button></footer></>:
        Object.entries(games).map(([id,[name,desc,icon]])=><button className="arc-choice" key={id} onClick={()=>select(id)}>
          <b>{icon}</b><span>{name}<small>{desc}</small></span><code>{id}</code>
        </button>)}
    </div>
  </dialog>,document.body);
}
