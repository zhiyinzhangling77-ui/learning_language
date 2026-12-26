// 本番モード → 自分で見直し → 3つだけ直す → 1文おきに書く / 形のチェック / 問題集の取り込み
const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),SHOT=process.env.SHOT,FILE='file://'+path.resolve(__dirname,'../../toefl-coach.html');
const A="Dear Mr. Lee,\n\nI hope you are doing well. I am writing to tell you about the heater in my room. Recently it make a loud noise every night. In addition, the room is very cold in the morning. Would it be possible to send someone this week? Thank you for reading.\n\nBest regards,\nKen";
const TXT=`Q1. Thanks for joining the study. Today, I'd like to ask you some questions about school libraries. First, how often do you visit a library?

A1. I go to library two times a week because it is quiet.

Q2. I see. Should libraries open all night? Why?

A2. Yes I think they should open because student study at night.
続きを読む

添削回答
添削した箇所

Q1. Thanks for joining the study. Today, I'd like to ask you some questions about school libraries. First, how often do you visit a library?

A1. I go to the library twice a week because it is quiet. For example, I read there after class. That helps me focus.

Q2. I see. Should libraries open all night? Why?

A2. Yes, I think they should stay open because many students study at night. It gives them a safe place.
閉じる

A1. "two times a week"
⏩️ twice a week
twice の方が自然です。
A2. ✅ It gives them a safe place.
理由を足しました。`;
(async()=>{const b=await chromium.launch();
const p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{window.asked=[];const s={json:async(pr,o)=>{asked.push(pr);window.lastOpt=o;await new Promise(r=>setTimeout(r,20));let m;
 if(m=pr.match(/Sentence to rate: "([\s\S]*?)"\nLevel guide/)){const t=m[1],bad=/it make/.test(t);return {level:bad?3:4,ok:!bad,fix:t.replace('it make','it has been making'),issues:bad?[{type:'時制',note:'x'}]:[],why:'w',to5:'t',better:t}}
 if(pr.includes('experienced TOEFL iBT Writing rater'))return {score:3,summary:'総評',tasks:[{point:'問題を説明',rating:'◎',comment:'ok'},{point:'影響を説明',rating:'✕',comment:'書いていない'}],top3:[{title:'影響を書く',from:'',to:'It is affecting my sleep.',why:'指示2に答えていません。'},{title:'三単現',from:'it make',to:'it makes',why:'主語は it。'},{title:'c',from:'',to:'d',why:'e'},{title:'四つ目',from:'',to:'x',why:'y'}],corrections:[{original:'Recently it make a loud noise every night.',fix:'Recently, it has been making a loud noise every night.',why:'時制'}],rewrite:'R',phrases:[],focus:'影響を書く',levels:{},sentences:[]};
 if(pr.includes('practice material'))return {items:[{q:"Thanks for joining the study. Today, I'd like to ask you some questions about school libraries. First, how often do you visit a library?",a:"I usually visit the library three times a week. The main reason is that it helps me concentrate on my work. Overall, it is my favorite place."}]};
 if(pr.includes('Pick 5-8 reusable'))return {phrases:[{en:'The main reason is that ~',inText:'The main reason is that',ja:'一番の理由は',use:'理由',apply:'The main reason is that it is cheap.',core:'The main reason is that',apply_ja:'安いからです。'}]};
 return {options:[],items:[],phrases:[]}}};window.claude={use:async n=>n==='sample'?s:null}});
await p.goto(FILE+'#writing');await p.waitForTimeout(600);const tx=s=>p.textContent(s),shot=async n=>{if(SHOT)await p.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
await p.click('#wModes [data-m=email]');const i=await p.$eval('#wPreset',e=>[...e.options].findIndex(o=>o.textContent.startsWith('暖房')));await p.selectOption('#wPreset',''+i);
await p.fill('#wText','My first old answer is here. It has two sentences.');await p.waitForTimeout(900);
assert((await tx('#wKitB')).includes('bring to your attention'));await p.click('#wKit summary');await p.click('[data-kit]');assert((await p.inputValue('#wText')).includes('bring to your attention'));await p.click('#wKit summary');
const left=()=>p.$eval('#wPaper',e=>[e.getBoundingClientRect().left,e.getBoundingClientRect().width].join());
const l0=await left();await p.click('#wExam');assert.equal(await p.inputValue('#wText'),'');assert.equal(await left(),l0,'the paper does not move');
const n0=await p.evaluate(()=>asked.length);await p.click('#wShort');assert.match(await tx('#wTimer'),/^(6:00|5:5\d)$/);
await p.fill('#wText',A);await p.waitForTimeout(2600);assert.equal(await p.evaluate(()=>asked.length),n0,'no AI while writing');
for(const s of ['#wScore','#wNext','#wJa','#wAsk','#wSubmit','#wLive','#wForm'])assert(await p.isHidden(s),s+' hidden');await shot('x1');
await p.click('#wExam');assert(await p.isVisible('#wSelf [data-tasks]'));assert.equal(await p.$$eval('#wSelf [data-tasks] input',x=>x.length),3);assert(await p.isVisible('#wForm'));assert((await tx('#wForm')).includes('would / could あり'));await shot('x2');
await p.fill('#wText',A.replace('a loud noise','a really loud noise'));await p.waitForTimeout(1200);assert.equal(await p.evaluate(()=>asked.length),n0,'no AI while checking');
await p.click('#wAfter');assert((await tx('#wSelfMsg')).includes('3つ'));await p.click('#wAfter');await p.waitForSelector('#wResult .t3');
assert.equal(await p.$$eval('.t3 .rpr',x=>x.length),3,'three at most');const rt=await tx('#wResult');assert(rt.includes('自分で直した文: 1文')&&rt.includes('答えきれていない'));await p.waitForTimeout(900);await shot('x3');
await p.click('#wToAlt');await p.waitForSelector('.alt textarea');const bl=await p.$$eval('.alt textarea',x=>x.length);assert(bl>=2);assert((await tx('.alt')).includes('自分の答案'));await shot('x4');
const shown=await tx('.alt');await p.click('.alt [data-aq=hint]');assert((await tx('.alt .ah')).includes('_'));
await p.locator('.alt textarea').nth(0).fill('I am writing to tell you about the heater in my room.');await p.locator('.alt textarea').nth(1).fill('zzz');await p.waitForTimeout(1500);assert(await p.isVisible('.alt textarea'),'late phrase extraction must not wipe it');
await p.click('.alt [data-aq=check]');await shot('x5');console.log((await tx('.alt')).replace(/\s+/g,' ').slice(0,300));assert((await tx('.alt')).includes('ぴったり'));await p.click('.alt [data-aq=ask]');assert(await p.isVisible('.alt .cask textarea'));
await p.click('.alt [data-aq=swap]');assert.notEqual(await tx('.alt'),shown);
await p.click('#wFlow [data-step="1"]');assert(await p.isVisible('#wPrev'));await p.click('#wPrev');assert.match(await p.inputValue('#wText'),/My first old/);await p.click('#wPrev');assert.match(await p.inputValue('#wText'),/really loud/);
// 時間切れで見直しへ
await p.click('#wExam');await p.evaluate(()=>0);await p.click('#wQuit');assert(await p.isVisible('#wScore'));
// 問題集
await p.evaluate(()=>location.hash='#speaking');await p.waitForTimeout(200);await p.click('#sImport');await p.fill('#sImpT',TXT);await p.setInputFiles('#sImpF',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')});await shot('x6');
await p.click('#sImpGo');await p.waitForFunction(()=>document.querySelector('#sMsg').textContent.includes('2問'));
assert.match(await tx('#sPreset optgroup'),/Q1[\s\S]*Q2/);assert.equal(await p.inputValue('#sTrans'),'I go to library two times a week because it is quiet.');
await p.click('#sFlow [data-step="2"]');assert((await tx('#sStep')).includes('three times a week')&&(await tx('#sStep')).includes('twice の方が自然'));await p.click('[data-suse=fix]');assert((await tx('#sStep .a')).includes('twice a week'));await shot('x7');
await p.click('[data-suse=model]');await p.click('#sFlow [data-step="3"]');await p.waitForSelector('#sStep .kpi');
await p.click('#sFlow [data-step="4"]');await p.click('#sStep [data-alt]');await p.waitForSelector('#sStep .alt textarea');
await p.click('#sFlow [data-step="1"]');await p.click('#sNext');assert((await tx('#sQ')).includes('open all night'));assert(await p.isHidden('#sNext'));
await p.waitForTimeout(1400);await p.reload();await p.waitForTimeout(700);assert((await tx('#sPreset')).includes('Q2'),'kept');
console.log('OK');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
