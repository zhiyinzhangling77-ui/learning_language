// speaking flow: talk -> compare -> phrases -> cloze -> talk again (sentence by sentence, then 45 seconds)
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT,FILE=path.resolve(__dirname,'../../toefl-coach.html');
const M="I think studying in a group is better. The main reason is that I can learn from other people. For example, when I took a math class, my friend explained a hard problem to me. It helped me pass the final exam. That's why I believe group study is more effective.";
(async()=>{const b=await chromium.launch();
const mk=async(o={})=>{const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(([M,o])=>{window.asked=[];const s={json:async pr=>{asked.push(pr);await new Promise(r=>setTimeout(r,40));
 const ph=[{en:'The main reason is that ~',inText:'The main reason is that',ja:'一番の理由は~',use:'理由',apply:'The main reason is that it is cheap.',core:'The main reason is that',apply_ja:'安いことが一番の理由です。'},{en:"That's why I believe ~",inText:"That's why I believe",ja:'だから~と思う',use:'まとめ',apply:"That's why I believe it works.",core:"That's why I believe",apply_ja:'だからうまくいくと思います。'}];
 if(pr.includes('Make a writing guide')){if(o.fail)throw{message:'x'};const n=[...pr.matchAll(/^(\d+)\. (.+)$/gm)],P=['答え','理由','具体例','具体例','まとめ'];return {items:n.map((m,i)=>({n:+m[1],part:P[i],t:'役'+m[1],why:'目的'+m[1],ja:'訳'+m[1],frame:'f ~',tip:'コツ'+m[1],chunks:[{r:'前半',ja:'あ',en:m[2].split(' ').slice(0,4).join(' ')},{r:'後半',ja:'い',en:m[2].split(' ').slice(4).join(' ')}]}))}}
 if(pr.includes('Check ONE spoken sentence')){const k=pr.match(/Learner said \(speech-to-text\): "(.+)"/)[1];return /group are/.test(k)?{ok:false,fix:k.replace('are','is'),issues:[{type:'三単現',from:'are',to:'is',why:'主語は studying なので単数です。'}],why:'x',better:''}:{ok:true,fix:k+'.',why:'目的が伝わります。',better:''}}
 if(pr.includes('spoken the whole answer again'))return {score:4,summary:'理由と例が入りました。',good:[{step:2,note:'理由が明確'}],missing:[{step:4,note:'結果がない'}],errors:[{original:'learn from people',fix:'learn from other people',why:'x'}],focus:'結果まで言う'};
 if(pr.includes('Pick 5-8 reusable'))return {better:M,phrases:ph};
 if(pr.includes('speech-to-text transcript of a 45-second'))return {score:2.5,summary:'総評',structure:'展開',focus:'例を足す',sentences:[{s:'i think group study are better',part:'答え',level:3,fix:'I think group study is better.',issues:[{type:'三単現',from:'are',to:'is',why:'主語は単数です。'}],better:'In my view, group study is better.'},{s:'the main reason is that it is fun',part:'理由',level:4,fix:'The main reason is that it is fun.',issues:[],better:''}],better:M,phrases:ph,levels:{content:3,lang:2},mistake_types:['三単現']};
 return {options:[],items:[],phrases:[]}}};
 const d={cb:{},onPartial(f){this.cb.p=f},onFinal(f){this.cb.f=f},onState(f){this.cb.s=f},async start(){this.cb.s({state:'listening'})},async stop(){this.cb.s({state:'idle'})}};window.D=d;
 window.claude={use:async n=>n==='sample'?s:n==='dictation'&&!o.nodict?d:null}},[M,o]);
await p.goto('file://'+FILE+'#speaking');await p.waitForTimeout(700);return p};
const p=await mk(),tx=s=>p.textContent(s),step=n=>p.click(`#sFlow [data-step="${n}"]`),shot=async n=>{if(SHOT)await p.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
assert.equal(await p.$$eval('#sFlow .st',x=>x.length),5);assert.equal(await p.$$eval('#sPlan .rpbx',x=>x.length),4);
await step(2);assert((await tx('#sStep')).includes('模範解答がまだありません')&&await p.isHidden('#sMain'));await step(1);
await p.click('#sMic');await p.evaluate(()=>D.cb.f({text:'i think group study are better the main reason is that it is fun'}));await p.waitForTimeout(1200);assert.equal(await tx('#sPlan .here .rpp'),'答え');await p.click('#sMic');assert.equal(await p.$$eval('#sPlan .here',x=>x.length),0);
await p.click('#sGrade');await p.waitForSelector('#sResult .rpr');console.log((await tx('#sResult .rpr.fix')).replace(/\s+/g,' '));assert.equal(await p.$$eval('#sResult .rpr.fix',x=>x.length),1);assert.equal(await p.$$eval('#sResult .rpr.ok',x=>x.length),1);assert.equal(await p.$eval('#sResult .rpr.fix dl',e=>e.querySelectorAll('dd')[0].querySelectorAll('del').length),1,'only the real mistake is marked');await shot('s1');
await p.click('#sResult [data-sgo="2"]');assert(await p.$$eval('#sStep mark.u',x=>x.length)>0);assert.notEqual(await p.$eval('#sStep mark.kp:not(.u)',e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 0)');await shot('s2');
await step(3);assert.equal(await p.$$eval('#sStep .kpi',x=>x.length),2);await step(4);await p.waitForSelector('#sStep .kpq input');assert(await p.isHidden('#sStep .kpi'));
for(let i=0;i<2;i++){const q=await tx('#sStep .qe');await p.fill('#sStep .kpq input',/M__|T__ m/.test(q)?'The main reason is that':"That's why I believe");await p.click('#sStep [data-kq=check]');await p.click('#sStep [data-kq=next]')}
console.log('cloze:',await tx('#sFlow [data-step="4"] small'));assert((await tx('#sFlow [data-step="4"] small')).startsWith('2/2'));
await step(5);await p.waitForSelector('#spNow .rph');assert(!(await tx('#spNow')).includes('studying'),'answer hidden');
console.log('flow:',await p.$$eval('#spMap .rpp,#spMap .rpar',x=>x.map(e=>e.textContent).join(' > ')));
const top=()=>p.$eval('#spText',e=>e.getBoundingClientRect().top),y0=await top();
await p.click('#spMic');await p.evaluate(()=>{D.cb.p({text:'studying'});D.cb.f({text:'i think studying in a group are better'})});await p.click('#spMic');await p.waitForSelector('#spFb .rpr.fix');
console.log((await tx('#spFb .rpr')).replace(/\s+/g,' '));assert((await tx('#spFb')).includes('主語は studying'));assert.equal(await p.$$eval('#spMap .fix',x=>x.length),1);assert.equal(await p.inputValue('#sTrans'),'i think group study are better the main reason is that it is fun','first answer untouched');await shot('s5');
await p.click('#spFb [data-sp=clear]');assert.equal(await p.$$eval('#spMap .fix',x=>x.length),1,'triangle stays while retrying');
await p.fill('#spText','I think studying in a group is better');await p.click('[data-sp=check]');await p.waitForSelector('#spFb .rpr.ok');assert.equal(await top(),y0,'box did not move');
await p.click('#spFb [data-spi="1"]');assert((await tx('#spNow .rph')).includes('理由'));await p.click('[data-sph="1"]');await p.click('[data-sph="2"]');assert(!(await tx('#spNow')).includes('main reason'));await p.click('[data-sph="3"]');assert((await tx('#spNow')).includes('The main reason is'));
await p.click('[data-spm=full]');await p.click('#spMic');await p.waitForTimeout(1200);assert((await tx('#spNow')).includes('いま話すところ'));assert.equal(await tx('#spTimer'),'0:44');
await p.evaluate(M=>D.cb.f({text:M.toLowerCase().replace(/[.,]/g,'').replace(' it helped me pass the final exam','').replace('from other people','from people')}),M);await p.click('#spMic');console.log('said:',await p.$$eval('#spMap .ok',x=>x.length));assert.equal(await p.$$eval('#spMap .ok',x=>x.length),4);
await p.click('[data-sp=grade]');await p.waitForSelector('#spFb .score');console.log((await tx('#spFb')).replace(/\s+/g,' ').slice(0,260));assert((await tx('#spFb')).includes('最初の答え 2.5'));await shot('s6');
await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(800);assert.equal(await p.$$eval('#sResult .rpr',x=>x.length),2,'kept after reload');assert((await tx('#sFlow [data-step="5"] small')).startsWith('4/5'));
await p.selectOption('#sPreset','1');assert((await tx('#sFlow [data-step="1"] small')).includes('45秒'));await step(5);await p.click('[data-sm=ai]');await p.waitForSelector('#spNow .rph');assert.equal(await p.$eval('#spText',e=>e.value),'');
// no microphone, guide unavailable
const q=await mk({fail:1,nodict:1});await q.click('#sFlow [data-step="5"]');await q.fill('#sModelIn',M);await q.click('[data-sm=own]');await q.waitForSelector('#spNow .rph');assert((await q.textContent('#sStep')).includes('模範解答の文だけ'));assert.equal(await q.$('#spMic'),null);
await q.fill('#spText','I think studying in a group is good');await q.click('[data-sp=check]');await q.waitForSelector('#spFb .rpr.ok');await q.click('[data-spm=full]');await q.click('[data-sp=timer]');await q.waitForTimeout(1100);assert.equal(await q.textContent('#spTimer'),'0:44');
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
