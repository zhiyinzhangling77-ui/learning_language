const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
await p.addInitScript(()=>{
 if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');
 const ph={p1:{id:'p1',en:"I'm writing to let you know that ~",ja:'~をお知らせします',cat:'open',use:'メールの用件',gen:true,box:0,due:'2020-01-01',added:'2026-01-01 00:00',log:[{t:'used',d:'2026-12-01',w:'Writing: 図書館の騒音',s:"I'm writing to let you know that the library is noisy."}]},
  p2:{id:'p2',en:'Would it be possible to ~?',ja:'~は可能でしょうか',cat:'ask',use:'丁寧な依頼',gen:true,box:0,due:'2020-01-01',added:'2026-01-01 00:00',rel:['p1']},
  p3:{id:'p3',en:'Given that ~,',ja:'~を考えると',cat:'reason',use:'理由',gen:true,box:0,due:'2020-01-01',added:'2026-01-01 00:00'}};
 localStorage.setItem('toeflCoach.phrases',JSON.stringify(ph));}
 window.__calls=[];const s={json:async(pr,o)=>{
 if(pr.includes('Pick the notebook phrases')){window.__calls.push('links');return {items:[{id:'p1',part:'書き出し',how:'天気予報を伝える用件の書き出しに',ex:"I'm writing to let you know that heavy rain is expected on Saturday."},{id:'p2',part:'提案',how:'代わりの予定を丁寧に提案',ex:'Would it be possible to go bowling instead?'}]}}
 const m=pr.match(/Sentence to rate: "([\s\S]*?)"\nLevel guide/);
 if(m){const t=m[1];return {level:3,ok:true,fix:t,issues:[],why:'w',to5:'t',better:t.includes('rain')?'Given that heavy rain is expected, hiking would be risky.':t}}
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{elab:3,range:3,conv:3,acc:3},advice:'a',next:{part:'p',pattern:'x',example:'e',tip:'t',notebook:[]}};
 if(pr.includes('rater'))return {score:3,summary:'ok',sentences:[],corrections:[],rewrite:"Dear Sarah,\n\nI'm writing to let you know that heavy rain is expected on Saturday. In light of the forecast, I think we should postpone the hike. Would you be open to going bowling instead?\n\nBest,\nShion",
   phrases:[{en:'In light of ~,',inText:'In light of the forecast,',ja:'~を踏まえて',use:'根拠を示して結論を言う前置きに',apply:'In light of the survey results, the library should extend its hours.',core:'In light of',apply_ja:'調査結果を踏まえて、図書館は開館時間を延ばすべきだ。'},
   {en:'Would you be open to ~ing?',inText:'Would you be open to going bowling instead?',ja:'~してもらえますか',use:'相手に代案を柔らかく提案するとき',apply:'Would you be open to meeting online next week?',core:'Would you be open to',apply_ja:'来週オンラインで会うのはどうですか。'},
   {en:"I'm writing to let you know that ~",inText:"I'm writing to let you know that",ja:'お知らせ',use:'用件',apply:"I'm writing to let you know that the event has been canceled.",core:"I'm writing to let you know that",apply_ja:'イベント中止のお知らせ'}]};
 return {options:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(800);
await p.click('#wModes [data-m=email]');await p.waitForTimeout(1500);
console.log(n,'links card:',(await p.textContent('#wLinks')).replace(/\s+/g,' ').slice(0,200));
await p.locator('#wText').evaluate(e=>{e.value="Dear Sarah,\n\nI'm writing to let you know that it will rain on Saturday. We could go bowling.\n\nBest,\nShion";e.dispatchEvent(new Event('input',{bubbles:true}))});
await p.waitForTimeout(3500);
console.log(n,'toast:',await p.evaluate(()=>{const t=document.getElementById('lnkToast');return t&&!t.hidden?t.textContent:null}));
console.log(n,'used badge:',await p.$$eval('#wLinks .badge.used',x=>x.length));
await p.click('#wSubmit');await p.waitForTimeout(2500);
console.log(n,'kp marks',await p.$$eval('#wResult mark.kp',x=>x.map(m=>m.textContent)),'| again badges',await p.$$eval('#wResult .kpi .badge.again',x=>x.length));
await p.click('#wResult [data-kq=start]');await p.waitForTimeout(300);
console.log(n,'q1:',(await p.textContent('#wResult .kpq')).replace(/\s+/g,' ').slice(0,120));
await p.fill('#wResult .kpq input','in light of');await p.click('#wResult [data-kq=check]');await p.waitForTimeout(200);
console.log(n,'res:',await p.textContent('#wResult .kpq .res'));
await p.locator('#wResult .kpq').screenshot({path:n+'-quiz.png'});
await p.click('#wResult [data-kq=next]');await p.click('#wResult [data-kq=skip]');await p.click('#wResult [data-kq=next]');await p.fill('#wResult .kpq input',"I'm writing to let you know that");await p.click('#wResult [data-kq=check]');await p.click('#wResult [data-kq=next]');
console.log(n,'end:',await p.textContent('#wResult .kpq'));
await p.locator('#wResult .rgrid .card:nth-child(2)').screenshot({path:n+'-kp.png'});
await p.waitForTimeout(2000);
await p.click('nav [data-tab=phrases], [data-tab=phrases]').catch(()=>{});await p.evaluate(()=>showTab('phrases'));await p.waitForTimeout(600);
const c=p.locator('.ph[data-id=p1]');console.log(n,'p1 card:',(await c.textContent()).replace(/\s+/g,' ').slice(0,400));
await c.screenshot({path:n+'-pcard.png'});
console.log(n,'new phrases',await p.$$eval('.ph .e',x=>x.map(e=>e.textContent)));
await ctx.close()}
await b.close()})();
