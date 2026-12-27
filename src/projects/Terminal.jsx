import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {commands,modeCommands,names,normalize,closest} from './terminalCommands';
import {hidden,aliases,Biography} from './hiddenCommands';
import {
  MODE_META,
  PythonSession,
  CppSession,
  detectCodeLanguage,
  executeAdaptiveCode
} from './adaptiveRuntime';
import Arcade from './Arcade';
import './Terminal.css';

const mac=/Mac/i.test(navigator.userAgentData?.platform || navigator.platform);
const quick=['/about','/hobbies','/connect','/help'];
const limit=50;

function PromptPrefix({mode}){
  if(mode==='python'){
    return <span className="shell-prefix shell-prefix--python" aria-hidden="true">py<b>&gt;&gt;&gt;</b> </span>;
  }
  if(mode==='cpp'){
    return <span className="shell-prefix shell-prefix--cpp" aria-hidden="true">cpp<b>&gt;</b> </span>;
  }
  return <span className="shell-prefix" aria-hidden="true">sukrut<span>:</span>~<b>$</b> </span>;
}

export default function Terminal({socials}){
  const [mode,setMode]=useState('bash');
  const [arcade,setArcade]=useState(null);
  const [runningId,setRunningId]=useState(null);
  const log=useRef(null),input=useRef(null),sequence=useRef(0);
  const sessions=useRef({python:new PythonSession(),cpp:new CppSession()});
  const abortRef=useRef(null);
  const [cleared,setCleared]=useState(false);
  const [lines,setLines]=useState([]);
  const recall=useRef([]);
  const [value,setValue]=useState('');
  const [index,setIndex]=useState(-1);
  const draft=useRef('');
  const [showCommands,setShowCommands]=useState(true);

  const trimmed=value.trim();
  const isSlash=trimmed.startsWith('/');
  const detected=detectCodeLanguage(value,mode);
  const norm=normalize(value);
  const matches=isSlash ? names.filter(name=>name.startsWith(norm)) : [];
  const suggestions=isSlash && norm!=='/' ? (matches.length?matches:[closest(norm)||'/help']) : quick;

  useEffect(()=>()=>abortRef.current?.abort(),[]);

  useLayoutEffect(()=>{
    const el=log.current;
    if(!el || !el.lastElementChild) return;
    el.scrollTop=lines.at(-1)?.cmd==='/all'
      ? el.scrollTop+el.lastElementChild.getBoundingClientRect().top-el.getBoundingClientRect().top-6
      : el.scrollHeight;
  },[lines]);

  useLayoutEffect(()=>{
    const el=input.current;
    if(!el) return;
    el.style.height='auto';
    el.style.height=Math.min(el.scrollHeight,130)+'px';
  },[value]);

  function clear(){
    abortRef.current?.abort();
    setRunningId(null);
    setShowCommands(false);
    setCleared(true);
    setLines([]);
    setValue('');
    setIndex(-1);
    input.current?.focus({preventScroll:true});
  }

  function button(cmd){
    return <button type="button" key={cmd} onClick={()=>run(cmd)}>{cmd}</button>;
  }

  function list(){
    return <div className="shell-links">{Object.keys(commands).filter(n=>!['/sudo','/coffee','/fortune'].includes(n)).map(button)}</div>;
  }

  function shiftTo(nextMode,codeToRun=null){
    setMode(nextMode);
    setShowCommands(false);
    if(codeToRun){
      runCodeInMode(nextMode,codeToRun,true);
    }else{
      requestAnimationFrame(()=>input.current?.focus({preventScroll:true}));
    }
  }

  async function runCodeInMode(targetMode,rawCode,echoCmd=true){
    const id=++sequence.current;
    const controller=new AbortController();
    abortRef.current?.abort();
    abortRef.current=controller;
    const timer=setTimeout(()=>controller.abort('timeout'),30000);
    if(echoCmd){
      setLines(old=>[...old.slice(1-limit),{
        id,mode:targetMode,cmd:rawCode,output:<span className="shell-pending">Running in {MODE_META[targetMode].label}…</span>
      }]);
    }
    setRunningId(id);
    try{
      const res=await executeAdaptiveCode(targetMode,rawCode,sessions.current,controller.signal);
      setLines(old=>old.map(entry=>entry.id===id ? {
        ...entry,
        output:<pre className={'shell-pre'+(res.isError?' is-error':'')}>{res.output}</pre>
      } : entry));
    }catch(error){
      const msg=controller.signal.aborted
        ? (controller.signal.reason==='timeout'?'Timed out after 30 seconds.':'Stopped.')
        : error.message;
      setLines(old=>old.map(entry=>entry.id===id ? {
        ...entry,
        output:<pre className="shell-pre is-error">{msg}</pre>
      } : entry));
    }finally{
      clearTimeout(timer);
      if(abortRef.current===controller) abortRef.current=null;
      setRunningId(cur=>cur===id?null:cur);
    }
  }

  function run(raw){
    const trimmedRaw=raw.trim();
    if(!trimmedRaw) return;
    setShowCommands(false);

    const cmd=normalize(trimmedRaw);
    if(hidden.has(cmd) && cmd!=='/all'){
      edit('');
      setArcade(aliases[cmd] || cmd);
      return;
    }

    const history=recall.current;
    if(!hidden.has(cmd)) recall.current=[...history.slice(1-limit),trimmedRaw];

    if(cmd==='/tree'){
      edit('');
      window.dispatchEvent(new Event('open-garden'));
      return;
    }
    if(cmd==='/clear') return clear();
    if(modeCommands.includes(cmd)){
      const nextMode=cmd.slice(1);
      setMode(nextMode);
      setLines(old=>[...old.slice(1-limit),{
        id:++sequence.current,mode,cmd:trimmedRaw,
        output:<>Switched to <b>{MODE_META[nextMode].label}</b> terminal. Type {MODE_META[nextMode].label} code or run <code>/bash</code> to return.</>
      }]);
      setValue('');
      setIndex(-1);
      input.current?.focus({preventScroll:true});
      return;
    }

    if(cmd==='/all' || commands[cmd]){
      const output=cmd==='/all' ? <Biography/> : commands[cmd]({socials,history,button,list,mac});
      setLines(old=>[...old.slice(1-limit),{id:++sequence.current,mode,cmd:trimmedRaw,output}]);
      setValue('');
      setIndex(-1);
      input.current?.focus({preventScroll:true});
      return;
    }

    // If user entered a slash command that doesn't exist
    if(trimmedRaw.startsWith('/')){
      const hint=closest(cmd);
      const output=<>I don’t know that command. {hint?<>Did you mean {button(hint)}?</>:<>Try {button('/help')} for the list.</>}</>;
      setLines(old=>[...old.slice(1-limit),{id:++sequence.current,mode,cmd:trimmedRaw,output}]);
      setValue('');
      setIndex(-1);
      input.current?.focus({preventScroll:true});
      return;
    }

    // Adaptive detection: auto-route bash commands back to bash, or offer Shift button for Python/CPP
    const target=detectCodeLanguage(trimmedRaw,mode);
    if(target==='bash'){
      setValue('');
      setIndex(-1);
      setMode('bash');
      runCodeInMode('bash',trimmedRaw,true);
      input.current?.focus({preventScroll:true});
      return;
    }
    if(target){
      const shiftLabel=MODE_META[target].shiftLabel;
      const output=<div className="shell-adapt">
        <span>Detected <b>{MODE_META[target].label}</b> code.</span>
        <button type="button" className="shell-shift-btn" onClick={()=>shiftTo(target,trimmedRaw)}>{shiftLabel}</button>
      </div>;
      setLines(old=>[...old.slice(1-limit),{id:++sequence.current,mode,cmd:trimmedRaw,output}]);
      setValue('');
      setIndex(-1);
      input.current?.focus({preventScroll:true});
      return;
    }

    // Otherwise run directly in current terminal mode (Python, CPP, or Bash!)
    setValue('');
    setIndex(-1);
    runCodeInMode(mode,raw.trimEnd(),true);
    input.current?.focus({preventScroll:true});
  }

  function edit(text){
    if(text) setShowCommands(false);
    setIndex(-1);
    setValue(text);
  }

  function onKey(event){
    const history=recall.current;
    if(event.nativeEvent.isComposing) return;
    if((event.ctrlKey && event.key.toLowerCase()==='l') || (mac && event.metaKey && event.key.toLowerCase()==='k')){
      event.preventDefault();
      clear();
      return;
    }
    if(event.target!==input.current || event.altKey || event.metaKey || event.ctrlKey) return;
    if(event.key==='Enter' && !event.shiftKey){
      event.preventDefault();
      run(value);
      return;
    }
    if(event.key==='Tab' && !event.shiftKey && isSlash && matches.length && !matches.includes(norm)){
      let common=matches[0];
      while(!matches.every(name=>name.startsWith(common))) common=common.slice(0,-1);
      if(common!==value){
        event.preventDefault();
        edit(common);
      }
    }else if(event.key==='Escape'){
      edit('');
    }else if(['ArrowUp','ArrowDown'].includes(event.key) && !value.includes('\n') && history.length){
      event.preventDefault();
      if(index===-1) draft.current=value;
      const next=Math.max(-1,Math.min(history.length-1,index+(event.key==='ArrowUp'?1:-1)));
      setIndex(next);
      setValue(next===-1?draft.current:history[history.length-1-next]);
    }
  }

  return <>
    {arcade && <Arcade initial={arcade} close={()=>{setArcade(null);input.current?.focus({preventScroll:true})}}/>}
    <section className="about-shell" aria-label="Interactive portfolio terminal" onKeyDown={onKey}>
      <div className="shell-title"><span aria-hidden="true"><i/><i/><i/></span>{MODE_META[mode].title}<button className="tree-launch" type="button" aria-haspopup="dialog" onClick={()=>run('/tree')}>/tree</button></div>
      <div className="shell-log" ref={log} role="log" aria-live="polite" aria-label="Terminal output" tabIndex={0}>
        {lines.map(({id,mode:lineMode,cmd,output})=><div key={id}>
          <div className="shell-entry-cmd"><PromptPrefix mode={lineMode || 'bash'}/><em>{cmd}</em></div>
          {output}
        </div>)}
      </div>
      <div className="shell-intro" inert={!showCommands}>
        <div>{list()}</div>
      </div>
      <form onSubmit={event=>{event.preventDefault();run(value)}}>
        <PromptPrefix mode={mode}/>
        <div className="shell-editor">
          <textarea
            rows={1}
            aria-label="Portfolio terminal command or code"
            aria-describedby="shell-guide"
            aria-keyshortcuts={mac?'Meta+K Control+L':'Control+L'}
            ref={input}
            value={value}
            placeholder=" "
            maxLength={16000}
            autoComplete="off"
            autoCapitalize="off"
            enterKeyHint="go"
            spellCheck={false}
            onChange={event=>edit(event.target.value)}
          />
        </div>
        {runningId
          ? <button type="button" aria-label="Stop running code" onClick={()=>abortRef.current?.abort()}>■</button>
          : <button type="submit" aria-label="Run command">↵</button>}
      </form>
      {(detected || mode!=='bash' || isSlash) && <div className="shell-keys" role="group" aria-label="Adaptive terminal options">
        {detected && <button type="button" className="shell-shift-btn" onClick={()=>shiftTo(detected)}>{MODE_META[detected].shiftLabel}</button>}
        {mode!=='bash' && detected!=='bash' && <button type="button" className="shell-shift-btn is-subtle" onClick={()=>shiftTo('bash')}>Shift to Bash</button>}
        {isSlash && suggestions.map(button)}
      </div>}
      <span className="shell-sr" id="shell-guide">Enter runs a command or code. Shift+Enter inserts a newline. Tab completes slash commands. Up and Down browse history. {mac?'Command K':'Control L'} clears output.</span>
      <span className="shell-sr" role="status">{detected?`${MODE_META[detected].shiftLabel} available.`:cleared&&!lines.length?'Terminal cleared.':''}</span>
    </section>
  </>;
}
