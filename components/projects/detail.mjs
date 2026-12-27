import {readFileSync} from 'node:fs';
import {underwriting} from './underwriting.mjs';

export function detail(p){
  const charts={};
  for(const key of ['workflow','architecture','sequence']){
    const src=p.id==='the-debuggers'?underwriting[key]:
      readFileSync(new URL('./diagrams/'+p.id+'-'+key+'.mmd', import.meta.url),'utf8');
    charts[key]=src;
    if(!/^flowchart|^graph/.test(src))continue;
    const gates=Array.from(src.matchAll(/\b(\w+)\{(?!\{)/g),m=>m[1]);
    charts[key]+=`
    classDef gate fill:#263009,stroke:#ceff00,color:#fff
    classDef stop fill:#311f1a,stroke:#f8aa86,color:#fff
    classDef success fill:#14312d,stroke:#63dac2,color:#fff
    ${gates.length?'class '+gates.join(',')+' gate':''}`;
  }
  return charts;
}
