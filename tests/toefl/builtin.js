const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,deviceScaleFactor:mob?2:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
await p.addInitScript(()=>{const s={json:async()=>({options:[],items:[]})};window.claude={use:async n=>n==='sample'?s:null}});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(800);await p.click('#wModes [data-m=email]');await p.waitForTimeout(200);
const idx=await p.$eval('#wPreset',e=>[...e.options].findIndex(o=>o.textContent.startsWith('暖房')));await p.selectOption('#wPreset',String(idx));await p.waitForTimeout(800);
console.log(n,'task',await p.textContent('#wTaskTtl'),'| items',await p.$$eval('#wModel .kpi',x=>x.length),'| marks',await p.$$eval('#wModel mark.kp',x=>x.length));
await p.click('#wModel [data-kq=start-text]');
let ok=0;for(let i=0;i<18;i++){const qe=await p.textContent('#wModel .kpq .qe');if(i<2)console.log(n,'Q',i+1,qe.trim().slice(0,110));await p.click('#wModel [data-kq=skip]');await p.click('#wModel [data-kq=next]')}
console.log(n,'end',(await p.textContent('#wModel .kpq')).slice(0,40));
await p.click('#wModel [data-kq=start]');console.log(n,'apply Q1',(await p.textContent('#wModel .kpq .qj')),'|',(await p.textContent('#wModel .kpq .qe')));
await p.locator('#wModel .kpq').screenshot({path:n+'-bq.png'});
await p.evaluate(()=>showTab('phrases'));await p.waitForTimeout(500);console.log(n,'notebook count',await p.$$eval('.ph',x=>x.length));
await ctx.close()}
await b.close()})();
