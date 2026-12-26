// Listen and Repeat: 照合・マイクの流れ・少しずつ長く・本番どおり・保存
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1366,height:768}}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(()=>{let st,fi,on=false;window.spoken=[];window.sayNext=null;const go=v=>{on=v;st({state:v?'listening':'idle'})};
 const d={onPartial(){},onFinal:f=>{fi=f},onState:f=>{st=f},start:async()=>{setTimeout(()=>{go(true);setTimeout(()=>{if(on){const t=typeof sayNext==='function'?sayNext(spoken[spoken.length-1]):sayNext;if(t)fi({text:t});go(false)}},60)},5)},stop:async()=>{if(on)go(false)}};
 const t={speak:async(x,o)=>{if(on)throw{code:'busy'};spoken.push(x);await new Promise(r=>setTimeout(r,40))},stop(){},onState(){}};
 const s={json:async pr=>pr.includes('"Listen and Repeat" set')?{title:'美術館の手伝い',scene:'You are training at the museum. Listen and repeat.',scene_ja:'美術館の研修',words:['tour'],sentences:Array.from({length:7},(_,i)=>({chunks:['The tour starts here','near door '+'abcdefg'[i]],ja:'訳'}))}:{answer:'答え',options:[],items:[]}};
 window.claude={use:async n=>n==='sample'?s:n==='dictation'?d:n==='tts'?t:null}});
await p.goto('file://'+path.resolve(__dirname,'../../toefl-coach.html')+'#speaking');await p.waitForTimeout(500);const tx=s=>p.textContent(s),shot=async n=>{if(SHOT)await p.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
const T='The paintings in this room were donated by former students.',cmp=x=>p.evaluate(([t,x])=>{const r=lrCmp(t,x);return [r.lv,r.tip,r.notes.map(n=>n[1]+':'+n[2]).join('|')]},[T,x]).catch(()=>null);
if(await p.evaluate(()=>typeof lrCmp==='function')){
 for(const [x,lv,tip] of [[T,5,''],['uh the paintings in this room were donated by former students',5,''],['paintings in this room were donated by former students',4,'small'],['the painting in this room were donate by former student',4,'end'],['the paintings in this room were given by former students',3,'mean'],['the paintings in this room',2,'now'],['room',1,null],['',0,null]]){const r=await cmp(x);console.log(JSON.stringify(x),r.join(' '));assert.equal(r[0],lv,x);if(tip!==null)assert.equal(r[1],tip,x)}
 assert.equal(await p.evaluate(()=>lrCmp("You can borrow it for four hours on the second floor.","you can borrow it for 4 hours on the 2nd floor").lv),5);
 const src=require('fs').readFileSync(path.resolve(__dirname,'../../toefl-coach.html'),'utf8'),sets=eval(src.match(/const LRSETS=(\[[\s\S]*?\n\]);/)[1]);assert(sets.length===4&&sets.every(s=>s.s.length===7&&s.s.every(z=>z[0]&&z[1])));
}
const qt=await p.evaluate(()=>['Can you tell me about a hobby you tried?','Do you prefer to study at home or in a cafe? Why?','Do you think such rules are necessary? Why or why not?','Should schools ban phones?','Will online shops become more common in the next ten years?'].map(qType));assert.deepEqual(qt,['exp','rea','agr','opi','opi']);assert(await p.isVisible('#sKind .qt'));
assert(await p.isVisible('#sFlow'));await p.click('[data-sm2=lr]');assert(await p.isHidden('#sFlow')&&await p.isHidden('#sMain')&&await p.isVisible('#sLR'));await shot('l1');
await p.evaluate(()=>{sayNext=t=>t.replace(/^The /,'')});
await p.click('#lrPlay');await p.waitForSelector('#lrMic:not([disabled])');assert.equal(await p.evaluate(()=>document.activeElement.id),'lrMic');assert(!(await tx('#sLR')).includes('front desk'),'the sentence stays hidden');
await p.keyboard.press('Space');await p.waitForSelector('#lrFb:not([hidden])');const f=await tx('#lrFb');console.log(f.slice(0,200));assert(f.includes('4 / 5')&&f.includes('小さな語の抜け')&&f.includes('コツ4'));await shot('l2');
await p.click('[data-lr=ask]');assert(await p.isVisible('#lrFb .cask textarea'));
assert((await tx('#sLR')).includes('言えていない文 1'));
// 少しずつ長く
await p.evaluate(()=>{sayNext=t=>t});await p.click('[data-lrm=build]');await p.click('#lrPlay');await p.waitForSelector('#lrMic:not([disabled])');assert.equal(await p.evaluate(()=>spoken.at(-1)),'The front desk');
await p.keyboard.press('Space');await p.waitForSelector('[data-lr=grow]');await p.click('[data-lr=grow]');await p.waitForSelector('#lrMic:not([disabled])');assert.equal(await p.evaluate(()=>spoken.at(-1)),'The front desk is on your right.');await p.keyboard.press('Space');await p.waitForSelector('[data-lr=next]');assert(!(await tx('#sLR')).includes('言えていない文'));
// 本番: 1回だけ・途中で結果なし・次は自動で読まれる
await p.evaluate(()=>{let n=0;spoken.length=0;sayNext=t=>++n===3?t.split(' ').slice(0,3).join(' '):t});await p.click('[data-lrm=test]');await p.click('#lrPlay');
for(let i=0;i<7;i++){await p.waitForSelector('#lrMic:not([disabled])');assert(await p.isDisabled('#lrPlay'));assert(await p.isHidden('#lrFb'));await p.keyboard.press('Space');await p.waitForFunction(i=>spoken.length>i+1||document.querySelector('[data-lr=again]'),i)}
assert.equal(await p.evaluate(()=>spoken.length),7);const e=await tx('#sLR');assert(e.includes('本番どおりの結果')&&e.includes('文の終わりが抜けた'));await shot('l3');
await p.click('[data-lr=missthis]');assert((await tx('#sLR')).includes('/ 1文'));
await p.click('#lrNew');await p.waitForFunction(()=>document.querySelector('#lrSel').selectedOptions[0].textContent.includes('美術館'));
await p.click('[data-sm2=iv]');assert(await p.isVisible('#sMain')&&await p.isHidden('#sLR'));
await p.reload();await p.waitForTimeout(500);await p.click('[data-sm2=lr]');assert((await tx('#lrSel')).includes('美術館')&&(await tx('#lrSel')).includes('6/7文'));
// マイクなし → タイプ
const q=await c.newPage();await q.addInitScript(()=>{window.claude={use:async n=>n==='tts'?{speak:async()=>{},stop(){}}:null}});await q.goto(p.url());await q.waitForTimeout(400);await q.click('[data-sm2=lr]');await q.click('#lrPlay');await q.waitForSelector('#lrIn:not([readonly])');await q.fill('#lrIn','The front desk is on your right');await q.press('#lrIn','Enter');assert((await q.textContent('#lrFb')).includes('5 / 5'));
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
