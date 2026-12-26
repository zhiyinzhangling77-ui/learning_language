// a pasted High-Scoring Answer gives all its expressions at once; older ones are completed when opened (writing and speaking)
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1400,height:900}}),p=await ctx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
const M="Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about some issues I've been experiencing with the heating system in my new apartment. I would appreciate it if you could arrange for a repair at your earliest convenience.\n\nBest regards,\n[your name]";
const SP='In my opinion, morning is the best time to study because I can focus on my work without any noise around me at home.';
await p.addInitScript(SP=>{window.n={more:0,first:0};const f=(en,inText)=>({en,inText,ja:'意味 '+en,use:'使う',apply:inText+' here.',core:inText,apply_ja:'訳'});window.F=f;const s={json:async pr=>{
 if(pr.includes('expressions worth stealing')){n.first++;return {phrases:pr.includes('SECOND')?[f('second answer','SECOND answer')]:[f('I am writing to inform you about ~','I am writing to inform you about')]}}
 if(pr.includes('Pick 5-8 reusable'))return {better:SP,phrases:[f('In my opinion, ~','In my opinion,')]};
 if(pr.includes('list EVERY other')){n.more++;window.last=pr;await new Promise(r=>setTimeout(r,250));if(pr.includes('In my opinion'))return {phrases:[f('focus on ~','focus on'),f('without any noise','without any noise')]};
  return {phrases:[f('I hope you are doing well.','I hope you are doing well.'),f('I am writing to inform you about ~','x'),f('I would appreciate it if you could ~','I would appreciate it if you could'),f('at your earliest convenience','at your earliest convenience')]}}
 return {options:[],items:[],phrases:[]}}};window.claude={use:async n=>n==='sample'?s:null}},SP);
const url='file://'+path.resolve(__dirname,'../../toefl-coach.html'),pick=async()=>{await p.click('#wModes [data-m=email]');await p.selectOption('#wPreset','1')};
await p.goto(url+'#writing');await p.waitForTimeout(500);await pick();
await p.click('#wFlow [data-step="2"]');await p.fill('#wModelIn',M);await p.click('#wModel [data-md=save]');
await p.waitForFunction(()=>document.querySelector('#wModel').textContent.includes('取り出した表現 4個'));assert.equal(await p.evaluate(()=>n.more),1);
await p.click('#wFlow [data-step="3"]');const en=await p.$$eval('#wStudy .kpi .en',x=>x.map(e=>e.textContent));console.log(en);assert.equal(en.length,4);assert(en[0].includes('I hope'));
// a new answer pasted while the first is still being read is not overwritten
await p.click('#wFlow [data-step="2"]');await p.click('[data-md=edit]');await p.fill('#wModelIn',M.replace('Dear Ms. Green','Dear Mr. Lee'));await p.click('#wModel [data-md=save]');await p.waitForTimeout(80);await p.click('[data-md=edit]');await p.fill('#wModelIn',M.replace('Dear Ms. Green,','This is my SECOND answer for you.'));await p.waitForTimeout(500);assert((await p.inputValue('#wModelIn')).includes('SECOND'),'typing is kept');await p.click('#wModel [data-md=save]');await p.waitForTimeout(900);
assert((await p.textContent('#wCompare')).includes('SECOND'));
// older data: few phrases → completed on opening, once; a running quiz is not reset
await p.waitForTimeout(1400);await p.evaluate(SP=>{const k='toeflCoach.drafts',d=JSON.parse(localStorage.getItem(k));for(const x of Object.values(d))if(x.model){x.model.phrases=x.model.phrases.slice(0,1);delete x.model.full}
 localStorage.setItem(k,JSON.stringify(d))},SP);
await p.goto('about:blank');await p.goto(url+'#writing');await p.waitForTimeout(600);await pick();assert.equal(await p.evaluate(()=>n.more),0);
await p.click('#wFlow [data-step="4"]');await p.waitForSelector('#wStudy .kpq input');await p.fill('#wStudy .kpq input','typing');await p.waitForTimeout(700);assert.equal(await p.inputValue('#wStudy .kpq input'),'typing');assert.equal(await p.evaluate(()=>n.more),1);
await p.click('#wFlow [data-step="3"]');assert((await p.$$('#wStudy .kpi')).length>=4);await p.click('#wFlow [data-step="2"]');await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>n.more),1);
// speaking
await p.click('[data-tab=speaking]');await p.click('#sModes button:nth-child(2)');await p.click('#sFlow [data-step="2"]');await p.fill('#sModelIn',SP);
await p.click('[data-sm=own]');await p.waitForFunction(()=>document.querySelector('#sStep').textContent.includes('In my opinion'));await p.waitForTimeout(700);
await p.click('#sFlow [data-step="3"]');assert((await p.textContent('#sStep h3')).includes('3個'),await p.textContent('#sStep h3'));assert.equal(await p.evaluate(()=>n.more),2);
await b.close();console.log('OK')})().catch(e=>{console.log(e.message);process.exit(1)});
