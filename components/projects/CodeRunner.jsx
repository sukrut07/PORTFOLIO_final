import {useEffect,useRef,useState} from 'react';

const languages={
  python:['Python','cpython-3.12.16','for n in range(1, 4):\n    print(n * n)'],
  c:['C','gcc-13.2.0-c','#include <stdio.h>\n\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}'],
  cpp:['C++','gcc-13.2.0','#include <iostream>\n\nint main() {\n    std::cout << "Hello, C++!" << std::endl;\n}'],
  java:['Java','openjdk-jdk-21+35','class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}'],
  bash:['Bash','bash','for name in Earth Mars; do\n    echo "Hello, $name!"\ndone']
};
export const shortcuts=Object.keys(languages).map(key=>'/'+key);

export default function CodeRunner({initial,close,drafts}){
  const [lang,select]=useState(initial);
  const [output,show]=useState('');
  const [busy,setBusy]=useState(false);
  const request=useRef(null);
  const [label,compiler,sample]=languages[lang];
  const draft=drafts[lang]??={code:sample,stdin:''};
  useEffect(()=>()=>request.current?.abort(),[]);

  async function run(){
    if(request.current)return;
    if(!draft.code.trim())return show('Enter a program first.');
    const controller=new AbortController();
    request.current=controller;
    const timer=setTimeout(()=>controller.abort('timeout'),30000);
    setBusy(true);
    show('Running…');
    try{
      const response=await fetch('https://wandbox.org/api/compile.json',{
        method:'POST',headers:{'Content-Type':'application/json'},referrerPolicy:'no-referrer',
        body:JSON.stringify({compiler,...draft,save:false}),signal:controller.signal
      });
      if(!response.ok)throw new Error('HTTP '+response.status);
      const result=await response.json();
      const message=[result.compiler_message,result.program_message,result.signal,result.error,
        result.status!=null && String(result.status)!=='0' && 'Exit code '+result.status
      ].filter(Boolean).join('\n');
      show(message.length>32000?message.slice(0,32000)+'\n… Output truncated':message||'Finished with no output.');
    }catch(error){
      show(controller.signal.aborted?(controller.signal.reason==='timeout'?'Timed out after 30 seconds.':'Stopped waiting for output.'):
        'Could not run on Wandbox. Check your connection and retry. '+error.message);
    }finally{
      clearTimeout(timer);
      request.current=null;
      setBusy(false);
    }
  }
  return <div className="mini-runner" onKeyDown={event=>{
    event.stopPropagation();
    if(event.key==='Escape')close();
    if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();run()}
  }}>
    <div className="runner-tools">
      <button onClick={close}>← Terminal</button>
      <select aria-label="Language" value={lang} disabled={busy} onChange={event=>{select(event.target.value);show('')}}>
        {Object.entries(languages).map(([id,[name]])=><option key={id} value={id}>{name}</option>)}
      </select>
      <button className="runner-action" onClick={busy?()=>request.current.abort():run}>{busy?'Stop':'▶ Run'}</button>
    </div>
    <small>Run sends code and input to Wandbox. Omit secrets.</small>
    <textarea key={lang} autoFocus spellCheck={false} autoCapitalize="off" aria-label={label+' code'} maxLength={16000}
      defaultValue={draft.code} onChange={e=>draft.code=e.target.value}/>
    <textarea key={lang+'-input'} aria-label="Standard input" placeholder="Standard input (optional)" maxLength={4000}
      defaultValue={draft.stdin} onChange={e=>draft.stdin=e.target.value}/>
    <pre role="status" tabIndex={0}>{output||'Output'}</pre>
  </div>
}
