// review order by recent result, mistake history, intervals (PC notebook + phone)
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
const URL='file://'+path.resolve(__dirname,'../../toefl-coach.html'),SHOT=process.env.SHOT;
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mk=(id,en,ans,due,box=2)=>({id,en,ja:'意味'+id,use:'u',source:'t',box,due,added:'2026-01-01T00:00:00',ans,cat:'vocab',gen:true});
const L=[mk('good','as a result','1111',day(0)),mk('new','in the long run',undefined,day(0),0),mk('bad','on the other hand','1100',day(0)),mk('mid','for instance','0001',day(0)),mk('later','at first glance','00',day(5)),mk('early','to begin with','11',day(5))];
(async()=>{const b=await chromium.launch();
const open=async(o,hash='')=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});await p.addInitScript(()=>{window.claude={use:async()=>null}});// the app's script is one block, so expose what the test needs
await p.route('file://**/toefl-coach.html*',r=>{const h=require('fs').readFileSync(path.resolve(__dirname,'../../toefl-coach.html'),'utf8'),i=h.lastIndexOf('}\n</script>');r.fulfill({contentType:'text/html; charset=utf-8',body:h.slice(0,i)+'window.T={get phrases(){return phrases},renderPhrases,renderMQ,clozeResult,pickWeak,clozeSlip,isWeak,needOf};\n'+h.slice(i)})});await p.goto(URL+hash);await p.waitForTimeout(700);
 await p.evaluate(l=>{for(const k in T.phrases)delete T.phrases[k];for(const x of l)T.phrases[x.id]=x;T.renderPhrases();T.renderMQ()},L);return p};
const run=async(p,box,wrong)=>{const seen=[];for(;;){const i=await p.$(box+' input');if(!i)break;const h=await p.textContent(box+' .qj');const id=h.match(/意味([a-z]+)/)[1];seen.push(id);await i.fill(wrong.includes(id)?'zzz':L.find(x=>x.id===id).en);await p.click(box+' [data-q=check]');await p.click(box+' [data-q=next]')}return seen};
const get=(p,id)=>p.evaluate(id=>T.phrases[id],id);
const p=await open({viewport:{width:1200,height:900}},'#phrases');await p.evaluate(()=>showTab('phrases'));
if(SHOT)await p.screenshot({path:SHOT+'/weak-pc.png'});
await p.click('#fCloze');if(SHOT)await p.screenshot({path:SHOT+'/weak-pcq.png'});
const seen=await run(p,'#pQuiz .kpq',['mid']);console.log('PC due order',seen);assert.deepEqual(seen,['bad','mid','new','good']);
let x=await get(p,'mid');assert.deepEqual(x.errs.map(e=>[e.v,e.a]),[['zzz','for instance']]);assert.equal(x.ans,'00010');assert.equal(x.due,day(0));assert.equal(x.box,0);
x=await get(p,'bad');assert.equal(x.ans,'11001');assert.equal(x.okd,day(0));assert(!x.errs)
x=await get(p,'good');assert.equal(x.due,day(7));x=await get(p,'new');assert.equal(x.due,day(1));
x=await p.evaluate(()=>T.clozeResult(T.phrases.early,true));assert.equal(x.due,day(5));assert.equal(x.box,2);assert.equal(x.ans,'111'); // early practice keeps schedule
// △: spelling, spacing and a missing or extra s; anything else stays ×
assert.deepEqual(await p.evaluate(()=>[['as a resalt','as a result'],['asa result','as a result'],['some issue with','some issues with'],['she plan to','she plans to'],['many citys','many cities'],['improved my skill','improve my skills'],['looking forward to hear','looking forward to hearing'],['on a result','as a result'],['result','as a result'],['','as a result'],['a result as','as a result'],['mny citees resalt in','many cities result in']].map(([v,a])=>T.clozeSlip(v,a))),[true,true,true,true,true,false,false,false,false,false,false,false]);
x=await p.evaluate(()=>{T.phrases.tri={...T.phrases.bad,id:'tri',en:'some issues with',ans:'11',due:'2026-01-01',box:2,errs:[]};return T.clozeResult(T.phrases.tri,false,{ans:'some issues with'},'some issue with')});
assert.equal(x.ans,'112');assert.equal(x.box,2);assert.equal(x.due,day(1));assert.equal(x.errs.length,1);assert(!await p.evaluate(()=>T.isWeak(T.phrases.tri)));
// an old × that was only a slip is read as △
assert.equal(await p.evaluate(()=>T.needOf({ans:'10',errs:[{t:1,d:'2026-12-01',v:'as a resalt',a:'as a result'}]})),3.5);assert(await p.evaluate(()=>{const r=T.isWeak({ans:'10',errs:[{t:1,d:'2026-12-01',v:'',a:'as a result'}]});delete T.phrases.tri;return r}));
await p.click('#pQuiz [data-q=back]');assert(await p.isHidden('#pQuiz'));
await p.click('#pSeg [data-f=weak]');console.log('weak filter',await p.$$eval('#pList .ph',e=>e.map(c=>c.dataset.id)));assert.equal(await p.isVisible('#pList .erow'),true);if(SHOT)await p.locator('#pList').screenshot({path:SHOT+'/err-pc.png'});
const m=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
console.log('phone',await m.$$eval('#mqHome .set',e=>e.slice(0,3).map(c=>c.textContent.replace(/\s+/g,' '))));
if(SHOT)await m.screenshot({path:SHOT+'/weak-ph.png'});
await m.click('[data-mq=weak]');const w=await run(m,'#mqBox',[]);console.log('phone weak order',w);assert.deepEqual([...w].sort(),['bad','later']);
await m.click('#mqBox [data-q=back]');assert((await m.textContent('[data-mq=weak]')).includes('0問'));
await m.evaluate(()=>{T.phrases.good.due='2020-01-01';T.phrases.good.errs=[{t:1,d:'2026-12-01',v:'as a resalt',a:'as a result',why:'つづり'},{t:2,d:'2026-12-02',v:'',a:'as a result'}];for(const k in T.phrases)if(k!=='good')T.phrases[k].due='2999-01-01';T.renderMQ()});
await m.click('[data-mq=due]');assert(!(await m.$('#mqBox .errs')),'history must not leak before answering');await m.fill('#mqBox input','as a resalt');await m.click('#mqBox [data-q=check]');await m.waitForTimeout(100);
assert((await m.textContent('#mqBox .tri')).includes('スペルだけ'));assert((await m.textContent('#mqBox .res .acc')).includes('△'));
console.log('same:',await m.textContent('.esame'),'| past rows',await m.$$eval('#mqBox .erow',e=>e.length));assert((await m.textContent('.esame')).includes('2回目'));if(SHOT)await m.screenshot({path:SHOT+'/err-ph.png'});
await m.click('#mqBox [data-q=next]');assert((await m.textContent('#mqBox .qj')).includes('△ 1問'));await m.click('#mqBox [data-q=back]');await m.click('[data-mq=errs]');assert.equal(await m.$$eval('#mqBox .erow',e=>e.length),3);if(SHOT)await m.screenshot({path:SHOT+'/err-list.png'});await m.click('#mqBack');
const f=await m.evaluate(()=>{let a=0,g=0;T.phrases.bad.ans='0000000000';T.phrases.good.ans='1111111111';for(let i=0;i<400;i++){const s=T.pickWeak(2);a+=s.some(p=>p.id==='bad');g+=s.some(p=>p.id==='good')}return[a,g]});console.log('picked bad/good of 400',f);assert(f[0]>f[1]*2);
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
