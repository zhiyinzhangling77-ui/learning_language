// step 5 guide: current sentence, purpose, chunk position, hints, per-sentence check
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT,FILE=path.resolve(__dirname,'../../toefl-coach.html');
(async()=>{const b=await chromium.launch();
const mk=async mode=>{const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(mode=>{window.ol=0;const s={json:async pr=>{
 if(pr.includes('Make a writing guide')){ol++;if(mode==='fail')throw{message:'x'};const n=[...pr.matchAll(/^(\d+)\. (.+)$/gm)];return {items:n.map(m=>({n:+m[1],en:m[2],part:'部'+Math.ceil(m[1]/3),t:'役'+m[1],why:'目的'+m[1],ja:'訳'+m[1],frame:'f ~',tip:'コツ',chunks:[{r:'主語',ja:'あ',en:m[2]}]}))}}
 if(pr.includes('Check ONE sentence')){const k=pr.match(/Learner's sentence: "(.+)"/)[1];await new Promise(r=>setTimeout(r,60));return /noticed that heater/.test(k)?{step:4,ok:false,fix:k.replace('that heater','that the heater'),why:'heater の前に the が必要です。',better:''}:{step:0,ok:true,fix:k,why:'良い',better:''}}
 return {options:[],items:[],phrases:[]}}};window.claude={use:async n=>n==='sample'?s:null}},mode);await p.goto('file://'+FILE+'#writing');await p.waitForTimeout(700);await p.click('#wModes [data-m=email]');return p};
const pick=async(p,t)=>{const i=await p.$eval('#wPreset',(e,t)=>[...e.options].findIndex(o=>o.textContent.startsWith(t)),t);await p.selectOption('#wPreset',''+i)};
const now=async p=>(await p.textContent('#rpNow .rph')).replace(/\s+/g,' ').trim(),chunk=p=>p.$$eval('#rpNow .rpc .cur',x=>x.map(e=>e.textContent).join());
const type=async(p,t)=>{await p.locator('#wReproIn').pressSequentially(t,{delay:0})};
const p=await mk();await pick(p,'暖房');await p.click('#wFlow [data-step="5"]');await p.waitForTimeout(200);
console.log(await now(p),'|',await p.textContent('.rpwhy'));assert((await now(p)).includes('宛名'));
assert(!(await p.textContent('#rpNow')).includes('Dear'),'answer must be hidden');
await type(p,'Dear Ms. Green,\n\n');assert((await now(p)).includes('あいさつ'),await now(p));
await type(p,'I hope you are doing well. ');assert((await now(p)).includes('用件'),await now(p));
await type(p,'I am writing to inform you about');console.log(await now(p),'|',await chunk(p));assert((await chunk(p)).includes('話題'));
if(SHOT)await p.screenshot({path:SHOT+'/g1.png'});
await type(p,' a problem with the heating system in my new apartment.');await type(p,' Since moving in, I have noticed that heater');console.log(await now(p),'|',await chunk(p));assert((await now(p)).includes('いつから'));
await type(p,' is not functioning properly.');await p.waitForTimeout(900);console.log(await now(p),'|',(await p.textContent('.rpr.fix')).replace(/\s+/g,' '));
assert((await now(p)).includes('具体的な症状'));assert.equal(await p.$$eval('#rpMap .fix',x=>x.length),1);
for(const [n,re] of [[1,/struggle to ~/],[2,/I_ s____/],[3,/It seems to struggle to/]]){await p.click(`[data-rph="${n}"]`);assert(re.test(await p.textContent('#rpNow')),'hint'+n+await p.textContent('#rpNow'))}
if(SHOT)await p.screenshot({path:SHOT+'/g2.png'});
// skip to the request: paraphrase is recognised, skipped sentences stay open
await type(p,' I would appreciate it if you could arrange a repair');console.log('jump:',await now(p));assert((await now(p)).includes('修理の依頼'));
await p.click('#rpMap [data-rps="6"]');assert((await now(p)).includes('具体的な影響'));await p.click('[data-rps=auto]');assert((await now(p)).includes('修理の依頼'));
// moving the cursor back
await p.$eval('#wReproIn',e=>{e.focus();e.setSelectionRange(22,22)});await p.click('#wReproIn',{position:{x:60,y:85}});console.log('cursor back:',await now(p));
await p.click('#wRepro [data-rp=check]');await p.waitForTimeout(300);console.log((await p.textContent('#wReproRes .fc')).replace(/\s+/g,' '));assert((await p.textContent('#wReproRes')).includes('答えを見た文: 具体的な症状'));
assert.equal(await p.evaluate(()=>ol),0);
await p.click('#rpToggle');assert(await p.isHidden('#rpNow')&&await p.isHidden('#rpMap'));await p.click('#rpToggle');assert(await p.isVisible('#rpNow'));
const M='Dear Sarah,\n\nI checked the forecast and heavy rain is expected on Saturday. Would you be open to going bowling with everyone instead?\n\nBest,\nShion';
for(const mode of ['ok','fail']){const q=await mk(mode);await pick(q,'ハイキング');await q.click('#wFlow [data-step="2"]');await q.fill('#wModelIn',M);await q.click('#wModel [data-md=save]');await q.waitForTimeout(400);await q.click('#wFlow [data-step="5"]');await q.waitForTimeout(300);console.log(mode,await now(q),'| steps',await q.$$eval('#rpMap .rpi',x=>x.length));
 if(mode==='ok'){await q.reload();await q.waitForTimeout(700);await pick(q,'ハイキング');await q.click('#wFlow [data-step="5"]');await q.waitForTimeout(300);assert.equal(await q.evaluate(()=>ol),0);assert((await now(q)).includes('役1'))}else assert((await q.textContent('#rpNow')).includes('基本の型'))}
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
