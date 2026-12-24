// nothing the learner is looking at may move while an answer is being rewritten (steps 1 and 5)
const {chromium}=require('playwright'),path=require('path'),FILE=path.resolve(__dirname,'../../toefl-coach.html');
const TXT="Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about a problem with the heating system in my new apartment. Since moving in, I have noticed that heater is not functioning properly. It seems to struggle to maintain a consistent temperature, often leaving the apartment quite cold.\n\nThese heating issues are impacting my daily life significantly. The inconsistent temperature makes it uncomfortable to stay warm, which affects my ability to relax.\n\nI would appreciate it if you could arrange for a repair at your earliest convenience. Thank you for your attention to this matter.\n\nBest regards,\nShion";
(async()=>{const b=await chromium.launch();
const run=async(step,h)=>{const p=await (await b.newContext({viewport:{width:1400,height:h}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(()=>{const s={json:async pr=>{await new Promise(r=>setTimeout(r,80));
 if(pr.includes('Check ONE sentence')){const k=pr.match(/Learner's sentence: "(.+)"/)[1];return /that heater/.test(k)?{step:4,ok:false,fix:k.replace('that heater','that the heater'),short:'the が抜けている',issues:[{type:'冠詞',from:'heater',to:'the heater',why:'特定の暖房なので the が必要です。'}],why:'冠詞',better:'x y z.'}:{step:0,ok:true,fix:k,why:'良い',better:''}}
 const ks=[...pr.matchAll(/^\s*(?:\d+[.)]|-)\s+(.+)$/gm)].map(m=>m[1]);
 return {options:[],phrases:[],items:ks.map((k,i)=>({n:i+1,s:k,level:3,fix:k,why:'理由の説明がここに入ります',to5:'もっと具体的に',better:k})),level:3,fix:'',why:'理由の説明がここに入ります',to5:'もっと具体的に',better:'Better one.',errors:[]}}};window.claude={use:async n=>n==='sample'?s:null}});
await p.goto('file://'+FILE+'#writing');await p.waitForTimeout(600);await p.click('#wModes [data-m=email]');
const i=await p.$eval('#wPreset',e=>[...e.options].findIndex(o=>o.textContent.startsWith('暖房')));await p.selectOption('#wPreset',''+i);
const ta=step===5?'#wReproIn':'#wText';if(step===5)await p.click('#wFlow [data-step="5"]');
await p.fill(ta,TXT);await p.waitForTimeout(1500);
// caret into the middle, text box comfortably on screen
const put=async w=>{await p.$eval(ta,(e,w)=>{e.focus({preventScroll:true});const i=e.value.indexOf(w)+w.length;e.setSelectionRange(i,i);e.dispatchEvent(new Event('click'))},w);await p.waitForTimeout(150)};
await p.$eval(ta,e=>{const r=e.getBoundingClientRect();scrollTo(0,scrollY+r.top-(innerHeight-r.top<300?innerHeight-420:Math.min(r.top,innerHeight/2)))});await p.waitForTimeout(200);
const sel=step===5?['.rpt','#rpNow','#rpNow .rpwhy','#rpFb','#rpMap','#rpMap .rpbx:last-child']:['#wPaper','#wFlow','#wScore','#wLinks','#wNext','#wFeed'];
await p.evaluate(([sel,ta])=>{window.LOG={};const last={};const tick=()=>{const m={scrollY:scrollY,inner:(document.querySelector(ta).parentNode||{}).scrollTop};for(const s of sel){const e=document.querySelector(s);if(e&&e.offsetParent!==null)m[s]=Math.round(e.getBoundingClientRect().top)}
 const tip=document.querySelector('#annTip');m.tipOpen=tip&&!tip.hidden?1:0;
 for(const k in m){if(k in last&&last[k]!==m[k]){(LOG[k]=LOG[k]||[]).push(m[k]-last[k])}last[k]=m[k]}window.RAF=requestAnimationFrame(tick)};tick()},[sel,ta]);
const type=t=>p.keyboard.type(t,{delay:25}),back=async n=>{for(let i=0;i<n;i++){await p.keyboard.press('Backspace',{delay:15})}};
await put('noticed that');await type(' the');await p.waitForTimeout(900);
await put('quite cold');await back(5);await type(' very cold at night');await p.waitForTimeout(900);
await put('ability to relax.');await back(4);await type('ax. As it gets colder, this is hard to manage.');await p.waitForTimeout(1200);
await put('these heating'.replace('t','T'));await p.waitForTimeout(100);await type(' and noise');await p.waitForTimeout(1200);await p.waitForTimeout(1900);
const log=await p.evaluate(()=>LOG);await p.close();return log};
let bad=0;for(const [st,h] of [[1,1000],[1,760],[5,1000],[5,760]]){const l=await run(st,h);console.log(`step ${st} @${h}:`,Object.entries(l).map(([k,v])=>`${k} x${v.length} [${v.slice(0,8).join(',')}]`).join('  ')||'still');for(const k of Object.keys(l))if(!(k==='inner'||k==='#rpMap .rpbx:last-child'&&l[k].length<2&&h===1000||k==='#rpMap .rpbx:last-child'&&h<1000))bad++}
if(bad)process.exitCode=1;console.log(bad?'MOVES':'OK');await b.close()})();
