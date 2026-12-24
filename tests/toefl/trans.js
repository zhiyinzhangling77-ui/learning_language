// cloze shows a whole-sentence translation with the blank marked
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT;
const URL='file://'+path.resolve(__dirname,'../../toefl-coach.html');
(async()=>{const b=await chromium.launch();
const mk=async(o,mode)=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(mode=>{window.calls=[];const s={json:async pr=>{
 if(pr.includes('expressions worth stealing'))return {phrases:[{en:'~ is expected',inText:'heavy rain is expected',ja:'~が予想される',use:'予報',apply:'Snow is expected tonight.',core:'is expected',apply_ja:'今夜は雪の予報です。'},{en:'be open to ~ing',inText:'open to going',ja:'~に乗り気',use:'提案'}]};
 if(pr.includes('fill-in-the-blank quiz')){calls.push(pr);if(mode==='fail')throw{message:'x'};await new Promise(r=>setTimeout(r,500));const n=(pr.match(/Blank:/g)||[]).length;return {items:Array.from({length:n},(_,i)=>({n:i+1,ja:'訳文'+(i+1)+'の【ここ】です<b>'}))}}
 return {options:[],items:[]}}};window.claude={use:async n=>n==='sample'?s:null}},mode);await p.goto(URL+'#writing');await p.waitForTimeout(700);return p};
const p=await mk({viewport:{width:1300,height:850}});
await p.click('#wModes [data-m=email]');const pick=async t=>{const i=await p.$eval('#wPreset',(e,t)=>[...e.options].findIndex(o=>o.textContent.startsWith(t)),t);await p.selectOption('#wPreset',''+i)};
await pick('暖房');await p.click('#wFlow [data-step="4"]');await p.waitForTimeout(300);
let n=0;for(;;){if(!await p.$('#wStudy .kpq input'))break;const tr=await p.textContent('#wStudy .qtr'),m=await p.$$eval('#wStudy .gapja',x=>x.length);assert(tr&&m>=1,'q'+n+' '+tr);if(n===1){console.log(tr);if(SHOT)await p.screenshot({path:SHOT+'/tr-pc.png'})}n++;await p.click('#wStudy [data-kq=skip]');await p.click('#wStudy [data-kq=next]')}
assert.equal(n,18);assert.equal(await p.evaluate(()=>calls.length),0);console.log('builtin 18 translated, no Claude call');
await pick('ハイキング');await p.click('#wFlow [data-step="2"]');await p.fill('#wModelIn','Dear Sarah,\n\nI checked the forecast and heavy rain is expected on Saturday. Would you be open to going bowling with everyone instead?\n\nBest,\nShion');await p.click('#wModel [data-md=save]');await p.waitForTimeout(400);
await p.click('#wFlow [data-step="4"]');await p.waitForTimeout(150);console.log('pending:',await p.textContent('#wStudy .qtr'));await p.fill('#wStudy .kpq input','hea');await p.waitForTimeout(800);
console.log('arrived:',await p.innerHTML('#wStudy .qtr'));assert.equal(await p.inputValue('#wStudy .kpq input'),'hea');assert((await p.innerHTML('#wStudy .qtr')).includes('&lt;b&gt;'));
await p.reload();await p.waitForTimeout(900);await pick('ハイキング');await p.click('#wFlow [data-step="4"]');await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>calls.length),0);assert((await p.textContent('#wStudy .qtr')).includes('訳文'));console.log('kept after reload');
const f=await mk({viewport:{width:1300,height:850}},'fail');const g=async t=>{const i=await f.$eval('#wPreset',(e,t)=>[...e.options].findIndex(o=>o.textContent.startsWith(t)),t);await f.selectOption('#wPreset',''+i)};
await g('ハイキング');await f.click('#wFlow [data-step="2"]');await f.fill('#wModelIn','Dear Sarah,\n\nI checked the forecast and heavy rain is expected on Saturday. Would you be open to going bowling with everyone instead?\n\nBest,\nShion');await f.click('#wModel [data-md=save]');await f.waitForTimeout(400);await f.click('#wFlow [data-step="4"]');await f.waitForTimeout(400);console.log('AI fails:',await f.textContent('#wStudy .qj'));assert(!(await f.textContent('#wStudy .qj')).includes('準備'));
const m=await mk({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});await m.click('#mqHome [data-mq=set]');await m.waitForTimeout(200);await m.click('#mqBox [data-q=skip]');await m.click('#mqBox [data-q=next]');assert(await m.$('#mqBox .gapja'));if(SHOT)await m.screenshot({path:SHOT+'/tr-ph.png'});
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
