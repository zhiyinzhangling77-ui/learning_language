const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{const s={json:async(pr,o)=>{
 const m=pr.match(/Sentence to rate: "([\s\S]*?)"\nLevel guide/);
 if(m){const t=m[1];if(/heater is broke/.test(t))return {level:2,ok:false,fix:t.replace('is broke','is broken'),issues:[{type:'文法',note:'broken'}],why:'w',to5:'t',better:'The heating system in my apartment is not functioning properly.'};return {level:4,ok:true,fix:t,issues:[],why:'w',to5:'t',better:t}}
 if(pr.includes('Pick the reusable expressions in the corrected'))return {phrases:[{en:'~ is broken',ctx:'My heater is broken.',inText:'is broken',ja:'壊れている',use:'is broke のミスを直す',apply:'The printer is broken.',core:'is broken',apply_ja:'プリンターが壊れている'}]};
 if(pr.includes('FROM MEMORY'))return {score:3.5,first:2.5,summary:'良くなった',good:['挨拶'],missing:['影響'],errors:[]};
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{},advice:'a',next:{part:'p',pattern:'x',example:'e',tip:'t',notebook:[]}};
 return {options:[],items:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(800);await p.click('#wModes [data-m=email]');
const idx=await p.$eval('#wPreset',e=>[...e.options].findIndex(o=>o.textContent.startsWith('暖房')));await p.selectOption('#wPreset',String(idx));await p.waitForTimeout(500);
await p.locator('#wText').evaluate(e=>{e.value='Dear Ms. Green,\n\nMy heater is broke. I hope you are doing well. I would appreciate it if you could fix it.\n\nShion';e.dispatchEvent(new Event('input',{bubbles:true}))});
await p.waitForTimeout(2500);
const fl=async()=>(await p.$$eval('#wFlow .st',x=>x.map(e=>(e.classList.contains('done')?'✓':e.classList.contains('cur')?'▶':'·')+e.querySelector('small').textContent))).join(' | ');
console.log('flow1:',await fl());
await p.click('#wFlow [data-step="2"]');await p.waitForTimeout(300);console.log('cmp model shown',!(await p.isHidden('#wCompare')),await p.getAttribute('#wCmpTo [data-t=model]','aria-pressed'));
await p.click('#wFlow [data-step="3"]');await p.waitForTimeout(800);console.log('study:',await p.textContent('#wStudy h3'),'| corr item',await p.$$eval('#wStudy .kpi .en',x=>x.map(e=>e.textContent).filter(t=>t.includes('broken'))));
await p.click('#wFlow [data-step="4"]');await p.waitForTimeout(300);console.log('quiz:',(await p.textContent('#wStudy .kpq .qe')).trim().slice(0,80));
const n=await p.$$eval('#wStudy .kpi',x=>x.length);for(let i=0;i<n;i++){await p.click('#wStudy [data-kq=skip]');await p.click('#wStudy [data-kq=next]')}
console.log('flow2:',await fl());
await p.screenshot({path:'/tmp/claude-0/s/845454135456/scratchpad/flow-desk.png'});
await p.click('#wFlow [data-step="5"]');await p.waitForTimeout(300);console.log('repro: paper hidden',await p.isHidden('#wPaper'),'model hidden',await p.isHidden('#wModel'));
await p.fill('#wReproIn','Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about the heating system, which is not functioning properly. I would appreciate it if you could arrange for a repair at your earliest convenience. Thank you for your attention to this matter.\n\nBest regards,\nShion');
await p.click('#wRepro [data-rp=check]');await p.waitForTimeout(800);
console.log('repro res:',(await p.textContent('#wReproRes')).replace(/\s+/g,' ').slice(0,160));
console.log('flow3:',await fl());
await p.locator('#wRepro').screenshot({path:'/tmp/claude-0/s/845454135456/scratchpad/flow-repro.png'});
await p.click('#wRepro [data-rp=close]');console.log('back: paper visible',await p.isVisible('#wPaper'));
await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);console.log('after reload:',await fl());
// phone
const c2=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const q=await c2.newPage();q.on('pageerror',e=>console.log('m ERR',e.message));
await q.addInitScript(()=>{window.claude={use:async n=>null}});
await q.goto('file:///home/user/learning_language/toefl-coach.html');await q.waitForTimeout(1200);
console.log('phone: quiz visible',await q.isVisible('#mQuiz'),'| header hidden',await q.isHidden('header.top'),'| main hidden',await q.isHidden('main'));
console.log('phone sets:',await q.$$eval('#mqHome .set',x=>x.map(e=>e.textContent.replace(/\s+/g,' ').trim())));
await q.screenshot({path:'/tmp/claude-0/s/845454135456/scratchpad/phone-home.png'});
await q.click('#mqHome [data-mq=set]');await q.waitForTimeout(200);console.log('phone q1:',(await q.textContent('#mqBox .qe')).trim());
await q.fill('#mqBox input','doing well');await q.click('#mqBox [data-q=check]');console.log('phone res:',await q.textContent('#mqBox .res b'));
await q.screenshot({path:'/tmp/claude-0/s/845454135456/scratchpad/phone-quiz.png'});
await b.close()})();
