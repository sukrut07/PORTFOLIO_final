import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
for(const width of [1470,390]){
 const p=await b.newPage({viewport:{width,height:820}});p.setDefaultTimeout(3500);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://localhost:8000/qualifications.html',{waitUntil:'domcontentloaded'});
 await p.locator('.folder-grid').waitFor();await p.waitForTimeout(1100);
 assert.equal(await p.locator('.folder-stage').count(),5);
 assert.equal(await p.locator('.folder-tab-text',{hasText:'Projects'}).count(),0);
 assert.equal(await p.getByRole('searchbox').count(),0);
 assert.equal(await p.locator('.folder-item').count(),11);
 assert(await p.locator('.org-logo:is(img)').evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>0)));
 assert.equal(await p.locator('.experience-title path').count(),10);
 await p.locator('.experience-pattern').evaluate(img=>img.decode());
 const mailLink=p.locator('.experience-reach-out a');
 await mailLink.waitFor();
 assert.equal(await mailLink.getAttribute('href'),'mailto:sukrut.dusane@gmail.com');
 assert.equal(await mailLink.textContent(),'sukrut.dusane@gmail.com');
 assert.equal(await p.locator('.experience-reach-label').textContent(),'Reach out to');
 const mailStyle=await p.locator('.experience-reach-out').evaluate(el=>{
   const label=el.querySelector('.experience-reach-label');
   const link=el.querySelector('a');
   const ls=getComputedStyle(label);
   const as=getComputedStyle(link);
   return {
     fontFamily:as.fontFamily,
     fontWeight:as.fontWeight,
     textAlign:getComputedStyle(el).textAlign,
     labelSize:parseFloat(ls.fontSize),
     linkSize:parseFloat(as.fontSize),
     labelTop:label.getBoundingClientRect().top,
     linkTop:link.getBoundingClientRect().top,
     textDecoration:as.textDecorationLine
   };
 });
 assert(mailStyle.fontFamily.toLowerCase().includes('manrope'),`Expected Manrope email, got ${mailStyle.fontFamily}`);
 assert.equal(mailStyle.fontWeight,'200');
 assert.equal(mailStyle.textAlign,'right');
 assert(mailStyle.linkSize>mailStyle.labelSize,'Expected mail ID larger than Reach out to');
 assert(mailStyle.linkTop>mailStyle.labelTop,'Expected mail ID on line below Reach out to');
 assert.equal(mailStyle.textDecoration,'none');
 await mailLink.hover();
 assert.equal(await mailLink.evaluate(el=>getComputedStyle(el).textDecorationLine),'none');

 await p.locator('.cursor-grid__canvas').waitFor();
 await p.locator('.pixel-snow-canvas').waitFor();
 const gridBox=await p.locator('.experience-grid-box').boundingBox();
 const canvasBox=await p.locator('.cursor-grid__canvas').boundingBox();
 assert(canvasBox && gridBox && Math.abs(canvasBox.width-gridBox.width)<=2 && Math.abs(canvasBox.height-gridBox.height)<=2);
 await p.mouse.move(gridBox.x+gridBox.width*0.2,gridBox.y+gridBox.height*0.5);
 await p.mouse.move(gridBox.x+gridBox.width*0.7,gridBox.y+gridBox.height*0.5,{steps:12});
 await p.waitForTimeout(150);

 for(const slot of await p.locator('.folder-slot').all()){
   const stage=slot.locator('.folder-stage');
   await stage.scrollIntoViewIfNeeded();
   await stage.click();
   await p.waitForTimeout(670);
   for(const item of await slot.locator('.folder-item').all()){
     const name=await item.locator('strong').textContent();
     await item.click();await p.locator('.role-dialog[open]').waitFor();
     console.log(width,name,await p.locator('#company-title').textContent());
     await p.locator('.role-close').click();await p.locator('.role-dialog').waitFor({state:'detached'});
     await p.waitForTimeout(300);
   }
   if(await stage.getAttribute('aria-expanded')==='true')await stage.press('Enter');
 }
 assert.deepEqual(errors,[]);
 await p.close();
}
}finally{await b.close()}
