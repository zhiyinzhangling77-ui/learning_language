// cloze mistake marking + general patterns library
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT,FILE=path.resolve(__dirname,'../../toefl-coach.html');
(async()=>{const b=await chromium.launch();
const mk=async(o,hash='')=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(()=>{window.why=0;window.whyFail=0;window.asked=[];const s={json:async pr=>{if(pr.includes('asks a question about ONE')){asked.push(pr);if(window.askFail){window.askFail=0;throw{message:'x'}}return {answer:'依頼の疑問文では Would を先頭に出します。',examples:[{en:'Would it be possible to reschedule?',ja:'日程を変更できますか。'}]}}if(pr.includes('did not match the target')){why++;if(whyFail){whyFail=0;throw{message:'x'}}return {ok:false,why:'about がないと「何について」が続きません。'}}
 if(pr.includes('NEW general-purpose'))return {items:[{cat:'link',en:'Above all, ~',ja:'何よりも',use:'強調',ctx:'Above all, health comes first.',inText:'Above all',tr:'【何よりも】健康が第一です。'},{cat:'link',en:'In addition, ~',ja:'x',use:'x',ctx:'In addition, x.',inText:'In addition',tr:'【x】'},{cat:'link',en:'bad',ja:'x',use:'x',ctx:'abc',inText:'zzz',tr:'【x】'}]};return {options:[],items:[]}}};window.claude={use:async n=>n==='sample'?s:null}});
await p.route('file://**/toefl-coach.html*',r=>{const h=require('fs').readFileSync(FILE,'utf8'),i=h.lastIndexOf('}\n</script>');r.fulfill({contentType:'text/html; charset=utf-8',body:h.slice(0,i)+'window.T={get phrases(){return phrases},clozeDiff,clozeOK,showCloze,LIBBASE,mqItem};\n'+h.slice(i)})});
await p.goto('file://'+FILE+hash);await p.waitForTimeout(700);return p};
const p=await mk({viewport:{width:1200,height:900}},'#phrases');
const D=(v,a)=>p.evaluate(([v,a])=>{const d=T.clozeDiff(v,a);return {n:d.notes.map(x=>x.join(':')).join(' / '),me:d.me,ok:d.ok,spell:d.spell}},[v,a]);
const cases=[['at your earlyest convinience','at your earliest convenience','スペル:earlyest → earliest / スペル:convinience → convenience',true],['inform you','inform you about','抜け(前置詞):about',false],['been experience','been experiencing','語形:experience → experiencing',false],['been experiancing','been experiencing','スペル:experiancing → experiencing',true],['depends of','depends on','前置詞:of → on',false],['a wide the range of','a wide range of','余分な語:the',false],['possible would it be to','Would it be possible to','語順:「possible」は「be」のすぐ後ろ',false],['would it possible be to','Would it be possible to','語順:',false],['inaddition','In addition','スペース:',true],['has a positive affect on','has a positive impact on','違う語:affect → impact',false],['recieve','receive','スペル:recieve → receive',true],['Since move in','Since moving in','語形:move → moving',false],['main reason is that','The main reason is that','抜け(冠詞):The',false]];
for(const [v,a,n,sp] of cases){const d=await D(v,a);console.log(v,'=>',d.n);assert(d.n.startsWith(n),d.n);assert.equal(d.spell,sp)}
const d=await D('convinience','convenience');console.log(d.me,'|',d.ok);assert.equal(d.me,'conv<i class="cx">i</i>nience');assert.equal(d.ok,'conv<i class="cm">e</i>nience');
assert((await D('<img src=x>','abc')).me.includes('&lt;')===false);
assert.deepEqual(await p.evaluate(()=>[T.clozeOK({ans:"I've noticed"},'i have noticed'),T.clozeOK({ans:'at your earliest convenience'},'at your earliest convenienc'),T.clozeOK({before:'I hope you are ',ans:'doing well',after:'.'},'I hope you are doing well')]),[true,false,true]);
// ask about one mistake, in place
{await p.evaluate(()=>{const e=document.createElement('div');e.id='tt';document.querySelector('#pLib').before(e);whyFail=1;T.showCloze(e,{before:'',after:' reschedule the meeting?',ans:'Would it be possible to',tr:'打ち合わせの日程を【変更していただけますか】。',p:{}},'possible would it be to',false,null)});await p.waitForTimeout(100);
const tx=()=>p.textContent('#tt');assert((await tx()).includes('順番だけ違います')&&(await tx()).includes('理由を取得できませんでした'));assert.equal(await p.$$eval('#tt .mv',x=>x.length)>0,true);await p.click('#tt .cwhy button');await p.waitForTimeout(80);assert((await tx()).includes('なぜ:'));
await p.click('#tt .cakc button:first-child');await p.waitForTimeout(100);const pr=await p.evaluate(()=>asked[0]);assert(pr.includes('possible would it be to')&&pr.includes('なぜこの語順'));assert((await p.textContent('#tt .cakr')).includes('先頭に出します'));
await p.evaluate(()=>{askFail=1});await p.fill('#tt textarea','to は動かせる?');await p.press('#tt textarea','Enter');await p.waitForTimeout(100);assert((await tx()).includes('答えを取得できませんでした'));await p.click('#tt .cakr:last-child button');await p.waitForTimeout(100);assert.equal(await p.$$eval('#tt .cakr',x=>x.length),2);assert((await p.evaluate(()=>asked[2])).includes('Earlier question: なぜこの語順'));
if(SHOT)await p.locator('#tt').screenshot({path:SHOT+'/ask.png'});await p.evaluate(()=>document.querySelector('#tt').remove());console.log('ask ok')}
await p.evaluate(()=>{why=0});
const bad=await p.evaluate(()=>T.LIBBASE.filter(x=>{const q=T.mqItem(x,'');return q.ans!==x.inText||!/【.+】/.test(q.tr)||!x.ctx.includes(x.inText)}).map(x=>x.en));assert.deepEqual(bad,[]);
console.log('lib:',(await p.textContent('#pLib p')).trim());if(SHOT)await p.locator('#pLib').screenshot({path:SHOT+'/lib-pc.png'});
const before=await p.evaluate(()=>Object.keys(T.phrases).length);
await p.click('#pLib [data-lib=new]');assert.equal(await p.$$eval('#pQuiz .kpi',x=>x.length),10);if(SHOT)await p.locator('#pQuiz').screenshot({path:SHOT+'/lib-study.png'});
await p.click('#pQuiz [data-go]');assert.equal(await p.isVisible('#pQuiz .kpi').catch(()=>false),false);
for(let i=0;i<10;i++){await p.fill('#pQuiz input',i?'zzzz':'');await p.click('#pQuiz [data-q='+(i?'check':'skip')+']');await p.waitForTimeout(30);if(i===2)assert((await p.textContent('#pQuiz .cwhy')).includes('なぜ'));await p.click('#pQuiz [data-q=next]')}
assert.equal(await p.evaluate(()=>why),9);
const after=await p.evaluate(()=>Object.keys(T.phrases).length);console.log('notebook',before,'->',after);assert.equal(after-before,10);
await p.click('#pQuiz [data-q=back]');console.log('lib:',(await p.textContent('#pLib p')).trim());
await p.click('#pLib [data-lib=more]');await p.waitForTimeout(300);console.log('grow:',await p.textContent('#pLib .msg'),(await p.textContent('#pLib p')).slice(0,20));assert((await p.textContent('#pLib .msg')).startsWith('1個'));
await p.reload();await p.waitForTimeout(800);assert((await p.textContent('#pLib p')).includes('73個'));
const m=await mk({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});if(SHOT)await m.screenshot({path:SHOT+'/lib-ph.png'});
await m.click('#mqLib [data-lib=cat][data-c=open]');assert(await m.isHidden('#mqLib'));await m.click('#mqBox [data-go]');
const ans=await m.evaluate(()=>{const t=document.querySelector('#mqBox .qe').textContent;return T.LIBBASE.find(x=>x.cat==='open'&&t.includes(x.ctx.slice(-15)))});
await m.fill('#mqBox input',ans.inText.replace(/i(?=[a-z])/,'e').replace(/ (about|that|because|on)$/,''));await m.click('#mqBox [data-q=check]');await m.waitForTimeout(200);if(SHOT)await m.screenshot({path:SHOT+'/mark-ph.png',fullPage:false});
console.log('phone notes:',await m.$$eval('#mqBox .cnote li',x=>x.map(e=>e.textContent)));
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
