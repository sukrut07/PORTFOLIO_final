import {chromium} from 'playwright-core';
import {catalog} from './catalog.mjs';
const b=await chromium.launch({channel:'chrome'});
const queue=catalog.filter(p=>p.demo && (!process.argv[2] || p.id===process.argv[2]));
await Promise.all(Array.from({length:4},async()=>{
while(queue.length){
 const p=queue.shift(), tab=await b.newPage({viewport:{width:1200,height:760}});
 try{
 const res=await tab.goto(p.demo,{timeout:20000,waitUntil:'domcontentloaded'});
 await tab.waitForTimeout(3500);
 console.log(p.id,res.status(),(await tab.title()).slice(0,40),(await tab.locator('body').innerText()).trim().slice(0,50).replaceAll('\n',' '));
 if(res.ok())await tab.screenshot({path:'../../public/assets/project-previews/'+p.id+'.jpg',quality:78,timeout:7000});
 }catch(e){console.log(p.id,e.message.slice(0,60))}
 await tab.close();
}
}));await b.close();
