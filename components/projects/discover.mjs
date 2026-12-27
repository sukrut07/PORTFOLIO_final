// Only public GitHub metadata is eligible for a portfolio entry.
import {execFileSync} from 'node:child_process';
import {catalog} from './catalog.mjs';
import {readFile} from 'node:fs/promises';
const excluded=new Set(('sentinel sanchay-ai metrodemo NirikshanAI2 nudgebee ecell-mitaoe-website Temple-Fay-s-Butterfly-curve-using-Manim CPP-OOP-Assignments DSA_LAB fund-arcade sukrut07 Random-Password-Generator-and-Manager PORTFOLIO_final Vertex-assignment').toLowerCase().split(' '));
const api=(route)=>JSON.parse(execFileSync('gh',['api',route],{encoding:'utf8',maxBuffer:16e6}));
const known=new Set(catalog.map(p=>p.github.toLowerCase()));
const evidence=JSON.parse(await readFile('evidence.json','utf8'));
const current=new Set();
for(let page=1;;page++){
  const batch=api('users/sukrut07/repos?per_page=100&page='+page);
  for(const repo of batch){
    if(repo.visibility!=='public'||excluded.has(repo.name.toLowerCase()))continue;
    current.add(repo.html_url.toLowerCase());
    if(!known.has(repo.html_url.toLowerCase()) && repo.size)
      console.log(repo.fork?'Review fork':'New project',repo.html_url);
  }
  if(batch.length<100)break;
}
for(const p of catalog){
  if(p.contribution){
    const repo=api('repos/'+p.github.split('github.com/')[1]);
    if(repo.visibility==='public')current.add(repo.html_url.toLowerCase());
  }
  if(Boolean(evidence[p.id]?.publicUrl)!==current.has(p.github.toLowerCase()))console.log('Recheck visibility',p.id);
}
const prs=api('search/issues?q=author:sukrut07+type:pr+is:merged+is:public+-user:sukrut07&sort=updated&per_page=30');
for(const url of new Set(prs.items.map(pr=>pr.html_url.split('/pull/')[0]))){
  if(!known.has(url.toLowerCase())&&!excluded.has(url.split('/').pop().toLowerCase()))console.log('Review contribution',url);
}
