// step 5 guide: current sentence, purpose, chunk position, hints, per-sentence check
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT,FILE=path.resolve(__dirname,'../../toefl-coach.html');
(async()=>{const b=await chromium.launch();
const mk=async mode=>{const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(mode=>{window.ol=0;const s={json:async pr=>{
 if(pr.includes('Make a writing guide')){ol++;if(mode==='fail')throw{message:'x'};const n=[...pr.matchAll(/^(\d+)\. (.+)$/gm)];return {items:n.map(m=>({n:+m[1],en:m[2],part:'部'+Math.ceil(m[1]/3),t:'役'+m[1],why:'目的'+m[1],ja:'訳'+m[1],frame:'f ~',tip:'コツ',chunks:[{r:'主語',ja:'あ',en:m[2]}]}))}}
 if(pr.includes('Check ONE sentence')){const k=pr.match(/Learner's sentence: "(.+)"/)[1];await new Promise(r=>setTimeout(r,60));return /noticed that heater/.test(k)?{step:4,ok:false,fix:k.replace('that heater','that the heater'),short:'the が抜けている',issues:[{type:'冠詞',from:'heater',to:'the heater',why:'特定の暖房なので the が必要です。'}],why:'冠詞',better:'Since moving in, I have noticed that the heating system is faulty.'}:/arrange a repair for/.test(k)?{step:9,ok:false,fix:k,why:'',better:''}:{step:0,ok:true,fix:k,why:'良い',better:''}}
 if(pr.includes('FROM MEMORY'))return {score:3,first:2,summary:'s',good:[{step:2,note:'挨拶が自然'}],missing:[{step:7,note:'影響の例がない'},'古い形式'],errors:[{original:'that heater',fix:'that the heater',why:'冠詞'},{original:'a problem',fix:'some problems',why:'x'}]};
 return {options:[],items:[],phrases:[]}}};window.claude={use:async n=>n==='sample'?s:null}},mode);await p.goto('file://'+FILE+'#writing');await p.waitForTimeout(700);await p.click('#wModes [data-m=email]');return p};
const pick=async(p,t)=>{const i=await p.$eval('#wPreset',(e,t)=>[...e.options].findIndex(o=>o.textContent.startsWith(t)),t);await p.selectOption('#wPreset',''+i)};
const now=async p=>(await p.textContent('#rpNow .rph')).replace(/\s+/g,' ').trim(),chunk=p=>p.$$eval('#rpNow .rpc .cur',x=>x.map(e=>e.textContent).join());
const type=async(p,t)=>{await p.locator('#wReproIn').pressSequentially(t,{delay:0})};
const p=await mk();await pick(p,'暖房');await p.click('#wFlow [data-step="5"]');await p.waitForTimeout(200);
console.log(await now(p));assert((await now(p)).includes('宛名'));
assert(!(await p.textContent('#rpNow')).includes('Dear'),'answer must be hidden');
await type(p,'Dear Ms. Green,\n\n');assert((await now(p)).includes('あいさつ'),await now(p));
await type(p,'I hope you are doing well. ');assert((await now(p)).includes('用件'),await now(p));
await type(p,'I am writing to inform you about');console.log(await now(p),'|',await chunk(p));assert((await chunk(p)).includes('話題'));
if(SHOT)await p.screenshot({path:SHOT+'/g1.png'});
await type(p,' a problem with the heating system in my new apartment.');await type(p,' Since moving in, I have noticed that heater');console.log(await now(p),'|',await chunk(p));assert((await now(p)).includes('いつから'));
await type(p,' is not functioning properly.');await p.waitForTimeout(900);console.log(await now(p),'|',(await p.textContent('.rpr.fix')).replace(/\s+/g,' '));
assert((await now(p)).includes('具体的な症状'));assert.equal(await p.$$eval('#rpMap .fix',x=>x.length),1);
assert.equal(await p.textContent('#rpMap .fix small'),'the が抜けている');
{const fl=await p.$eval('#rpMap',e=>[...e.querySelectorAll('.rpbx .rpp,.rpar')].map(x=>x.textContent).join(' > '));console.log('flow:',fl);assert.equal(await p.$$eval('#rpMap .rpbx',x=>x.length),5);assert.equal(await p.$$eval('#rpMap .rpar',x=>x.filter(e=>e.textContent).length),4);assert.equal(await p.textContent('#rpMap .here .rpp'),'問題の説明');assert.equal(await p.$$eval('#rpMap .full',x=>x.length),1)}assert.equal(await p.textContent('#rpMap .fix .rpn'),'4');assert.equal(await p.textContent('.rpr.fix .rpn'),'4');assert.equal(await p.getAttribute('#rpBk .fix i','data-n'),'4');assert.equal(await p.textContent('#rpBk .fix u'),'heater');
console.log('order',await p.$$eval('#rpFb .rprh .rpn',x=>x.map(e=>e.textContent)));assert.deepEqual(await p.$$eval('#rpFb .rprh .rpn',x=>x.map(e=>e.textContent)),['4']);
// overlay lines up with the text box
const g=await p.evaluate(()=>{const a=document.querySelector('#rpBk'),b=document.querySelector('#wReproIn');return [a.clientWidth-b.clientWidth,b.scrollHeight-b.clientHeight,a.scrollHeight-a.clientHeight]});console.log('overlay',g);assert(g[0]===0&&g[1]<=0&&g[2]<=0);
if(SHOT)await p.screenshot({path:SHOT+'/g3.png',fullPage:true});
await p.click('#rpFb .rpr.fix .rprh');assert.equal(await p.$eval('#wReproIn',e=>e.value.slice(e.selectionStart,e.selectionEnd)),'Since moving in, I have noticed that heater is not functioning properly.');assert((await p.textContent('#rpNow .rpbad')).includes('特定の暖房'));
{const v=await p.evaluate(()=>{const c=document.querySelector('#rpNow').getBoundingClientRect(),f=document.querySelector('#rpBk .foc').getBoundingClientRect(),b=document.querySelector('.rpt').getBoundingClientRect();return {card:[c.top,c.bottom],foc:[f.top,f.bottom],box:[b.top,b.bottom],h:innerHeight}});console.log('visible',JSON.stringify(v));assert(v.box[0]>=150&&v.foc[0]>=v.box[0]&&v.foc[1]<=v.box[1]&&v.card[0]>=v.box[1])}
if(SHOT)await p.screenshot({path:SHOT+'/g4.png'});

// focus: the chunk under the cursor, and hover ties all three places together
for(const [w,want] of [['Since','時'],['noticed','主語'],['heater','何が'],['properly','どうだ']]){await p.$eval('#wReproIn',(e,w)=>{const a=e.value.indexOf('Since moving'),i=e.value.indexOf(w,a)+2;e.setSelectionRange(i,i);e.dispatchEvent(new Event('click'))},w);const c=await chunk(p);console.log('cursor on',w,'->',c);assert(c.includes(want),c)}
assert((await now(p)).startsWith('見ている文'));assert.equal(await p.getAttribute('#rpBk .foc','data-s'),'3');assert.equal(await p.getAttribute('#rpFb .foc','data-s'),'3');
{const bx=await p.$eval('#rpBk [data-s="2"]',e=>{const r=e.getClientRects()[0];return [r.left+40,r.top+8]});await p.mouse.move(...bx);await p.waitForTimeout(50);console.log('hover:',await p.textContent('#rpTip'));assert((await p.textContent('#rpTip')).includes('用件'));assert.equal(await p.$$eval('#wRepro .hov',x=>x.length),2);if(SHOT)await p.screenshot({path:SHOT+'/g6.png'});await p.hover('#rpMap [data-rps="3"]');assert.equal(await p.getAttribute('#rpBk .hov','data-s'),'3');assert(await p.isHidden('#rpTip'));}
await p.$eval('#wReproIn',e=>{e.setSelectionRange(e.value.length,e.value.length);e.dispatchEvent(new Event('click'))});
for(const [n,re] of [[1,/struggle to ~/],[2,/I_ s____/],[3,/It seems to struggle to/]]){await p.click(`[data-rph="${n}"]`);assert(re.test(await p.textContent('#rpNow')),'hint'+n+await p.textContent('#rpNow'))}
if(SHOT)await p.screenshot({path:SHOT+'/g2.png'});
// skip to the request: paraphrase is recognised, skipped sentences stay open
await type(p,' I would appreciate it if you could arrange a repair');console.log('jump:',await now(p));assert((await now(p)).includes('修理の依頼'));
await p.click('#rpMap [data-rps="6"]');assert((await now(p)).includes('具体的な影響'));await p.click('[data-rps=auto]');assert((await now(p)).includes('修理の依頼'));
// moving the cursor back
await p.$eval('#wReproIn',e=>{e.focus();e.setSelectionRange(22,22)});await p.click('#wReproIn',{position:{x:60,y:85}});console.log('cursor back:',await now(p));
await p.click('#wRepro [data-rp=check]');await p.waitForTimeout(300);console.log((await p.textContent('#wReproRes .fc')).replace(/\s+/g,' '));assert((await p.textContent('#wReproRes')).includes('答えを見た文: 具体的な症状'));
const er=await p.$$eval('#wReproRes .rpr .rpn',x=>x.map(e=>e.textContent));console.log('final errors at',er);assert.deepEqual(er,['3','4']);assert((await p.textContent('#wReproRes .rpnl:last-of-type')).includes('全体'));if(SHOT)await p.locator('#wReproRes').screenshot({path:SHOT+'/g5.png'});
await p.fill('#wReproIn','Could you please arrange a repair for me soon.');await p.waitForTimeout(900);const nr=await p.textContent('.rpr.fix .rpis');console.log('no reason given ->',nr);assert(nr.length>10);
assert.equal(await p.evaluate(()=>ol),0);
await p.click('#rpToggle');assert(await p.isHidden('#rpNow')&&await p.isHidden('#rpMap'));await p.click('#rpToggle');assert(await p.isVisible('#rpNow'));
const M='Dear Sarah,\n\nI checked the forecast and heavy rain is expected on Saturday. Would you be open to going bowling with everyone instead?\n\nBest,\nShion';
for(const mode of ['ok','fail']){const q=await mk(mode);await pick(q,'ハイキング');await q.click('#wFlow [data-step="2"]');await q.fill('#wModelIn',M);await q.click('#wModel [data-md=save]');await q.waitForTimeout(400);await q.click('#wFlow [data-step="5"]');await q.waitForTimeout(300);console.log(mode,await now(q),'| steps',await q.$$eval('#rpMap .rpi',x=>x.length));
 if(mode==='ok'){await q.reload();await q.waitForTimeout(700);await pick(q,'ハイキング');await q.click('#wFlow [data-step="5"]');await q.waitForTimeout(300);assert.equal(await q.evaluate(()=>ol),0);assert((await now(q)).includes('役1'))}else assert((await q.textContent('#rpNow')).includes('基本の型'))}
// a correction stays while rewriting, says it is solved, then goes away
{const l=await mk();await pick(l,'暖房');await l.click('#wFlow [data-step="5"]');const B='Dear Ms. Green,\n\nI hope you are doing well. ',bad='Since moving in, I have noticed that heater is not functioning properly.';
 const fb=()=>l.$eval('#rpFb',e=>e.innerText.replace(/\s+/g,' '));
 await l.fill('#wReproIn',B+bad);await l.waitForTimeout(900);assert((await fb()).includes('△ 直す'));assert(!(await fb()).includes('あいさつ'));
 await l.fill('#wReproIn',B+'Since moving in, I have noticed that the');await l.waitForTimeout(700);let f=await fb();console.log('rewriting:',f);assert(f.includes('書き直し中')&&f.includes('特定の暖房'));
 await l.fill('#wReproIn',B+bad.replace('that heater','that the heater'));let seen='';for(let i=0;i<30&&!seen.includes('直りました');i++){await l.waitForTimeout(80);seen=await fb()}console.log('solved:',seen);assert(seen.includes('直りました')&&!seen.includes('なぜ△'));const y0=await l.$eval('.rpt',e=>e.getBoundingClientRect().top);if(SHOT)await l.screenshot({path:SHOT+'/g9.png'});
 await l.waitForTimeout(2100);assert((await fb()).includes('間違いがあれば'));assert.equal(await l.$eval('.rpt',e=>e.getBoundingClientRect().top),y0);assert.equal(await l.$$eval('#rpMap .fix',x=>x.length),0);if(SHOT)await l.screenshot({path:SHOT+'/g10.png'});
 await l.fill('#wReproIn',B+bad);await l.waitForTimeout(700);assert((await fb()).includes('△ 直す'));await l.fill('#wReproIn',B);await l.waitForTimeout(300);assert((await fb()).includes('間違いがあれば'))}
// long answer: the box scrolls, the text and its marks stay together
{const l=await mk();await pick(l,'暖房');await l.click('#wFlow [data-step="5"]');const T=await l.evaluate(()=>document.querySelector('#wReproIn')&&1);await l.fill('#wReproIn',"Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about some issues I've been experiencing with the heating system in my new apartment. Since moving in, I've noticed that the heating system is not functioning properly. It seems to struggle to maintain a consistent temperature, often leaving the apartment quite cold.\n\nThese heating issues are impacting my daily life significantly. The inconsistent temperature makes it uncomfortable to stay warm, which affects my ability to relax. As the colder months approach, it's becoming increasingly difficult to manage.\n\nI would appreciate it if you could arrange for a repair at your earliest convenience. Could you please let me know the timeline?\n\nThank you for your attention to this matter. I look forward to your response.\n\nBest regards,\nShion\n");await l.waitForTimeout(700);
 console.log('numbers',await l.$$eval('#rpBk i',e=>e.map(x=>x.dataset.n).join(' ')));assert.equal(await l.$$eval('#rpBk i',e=>e.map(x=>x.dataset.n).join(' ')),'1 2 3 4 5 6 7 8 9 10 12 13 14 15');
 await l.click('#rpMap [data-rps="12"]');const o=await l.evaluate(()=>{const f=document.querySelector('#rpBk .foc').getBoundingClientRect(),b=document.querySelector('.rpt').getBoundingClientRect();return f.top>=b.top&&f.bottom<=b.bottom&&b.bottom<=innerHeight});assert(o,'selected sentence visible');if(SHOT)await l.screenshot({path:SHOT+'/g8.png'})}
// the guide never steps back to a sentence that is already written, and a dash is explained
{const l=await mk();await pick(l,'ハイキング');await l.click('#wFlow [data-step="2"]');await l.fill('#wModelIn',"Dear Sam,\n\nI hope you are doing well. I wanted to tell you that I cannot join the picnic this Sunday. I am really sad to miss such a fun day with everyone. I was looking forward to playing games with you. We could have lunch or visit the museum—whatever you like best. Thanks for understanding.\n\nTake care,\nShion");await l.click('#wModel [data-md=save]');await l.waitForTimeout(400);await l.click('#wFlow [data-step="5"]');await l.waitForTimeout(300);
 const T="Hi Sam\n\nI hope you are doing well. \nI wanted to tell you that, sadly, I cannot come to the picnic.\nMy brother is ill and needs me. \nI am really sad that I miss such a fun day.\nI was looking forward to playing with you.\nWe could have lunch or visit the museum and whatever you like.\nThanks for understanding.\n\nTake care,\nShion";
 const seq=await l.evaluate(T=>{const ta=document.querySelector('#wReproIn'),out=[];for(let c=0;c<=T.length;c++){ta.value=T.slice(0,c);ta.setSelectionRange(c,c);ta.dispatchEvent(new Event('input'));const e=document.querySelector('#rpNow .rph .rpn'),n=e?+e.textContent:99;if(n!==out[out.length-1])out.push(n);if(n===6&&/lunch $/.test(ta.value))window.dash=document.querySelector('#rpNow').textContent.includes('打ち方')}return out},T);
 console.log('guide order',seq.join(' '));let back=0;for(let i=1;i<seq.length;i++)if(seq[i]<seq[i-1])back++;assert(back<=1,'back '+back);assert(await l.evaluate(()=>window.dash),'dash note');
 // stops typing → graded once by itself, with the score next to the button
 await l.waitForFunction(()=>document.querySelector('#rpSc').textContent.includes('3 / 5'),null,{timeout:9000});assert.equal(await l.textContent('#wRepro [data-rp=check]'),'もう一度採点');if(SHOT)await l.screenshot({path:SHOT+'/g11.png',fullPage:true})}
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
