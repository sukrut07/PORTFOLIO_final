import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {catalog} from './catalog.mjs';
const b=await chromium.launch({channel:'chrome'});
try{
for (const width of [1350,390]){
 const p=await b.newPage({viewport:{width,height:850}});p.setDefaultTimeout(4000);
 p.on('pageerror',e=>console.error(e.message));
 await p.goto('http://localhost:8000/projects.html',{waitUntil:'domcontentloaded'});
 if(width===1350) assert.deepEqual(await p.evaluate(async ids=>{
 const failed=[];
 for(const id of ids)for(const key of ['workflow','architecture','sequence']){
 const img=new Image();img.src='assets/project-diagrams/'+id+'-'+key+'.svg';
 try{await img.decode()}catch{failed.push(img.src)}
 }return failed},catalog.map(p=>p.id)),[]);
 for(const title of ['FirstPatch AI','underwrite AI']){
 await p.getByRole('searchbox').fill(title);
 await p.locator('.circular-carousel').press('Enter');
 await p.locator('.study-grid').waitFor();
 console.log(width,await p.locator('#study-title').innerText(),await p.locator('.study').evaluate(d=>d.scrollWidth-d.clientWidth));
 assert.equal(await p.locator('.workflows button').count(),3);
 for(const btn of await p.locator('.workflows button').all()){
 await btn.click();await p.locator('.canvas img').evaluate(i=>i.decode());
 const panel=p.locator('.canvas');
 const fitted=()=>panel.evaluate(el=>el.scrollWidth===el.clientWidth && el.scrollHeight===el.clientHeight);
 assert(await fitted());
 await panel.hover();
 await p.mouse.wheel(0,-180);
 await p.waitForFunction(()=>document.querySelector('.canvas.zoomed'));
 assert(!await fitted());
 await panel.dispatchEvent('wheel',{deltaY:-20,ctrlKey:true,clientX:180,clientY:300});
 await p.locator('.fit').click();
 assert(await fitted());
 await p.locator('.zoom').click();await p.keyboard.press('Escape');await p.locator('.chart-window').waitFor({state:'detached'});
 }
 await p.locator('.dismiss').click();await p.locator('.study').waitFor({state:'detached'});
 }
}
}finally{await b.close()}
