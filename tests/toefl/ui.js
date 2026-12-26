// 画面の並びの確認: 手順バーが1段、手順を変えても見出しが隠れない、形式ごとの書き始め
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1366,height:768}})).newPage();
p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+require('path').resolve(__dirname,'../../toefl-coach.html')+'#writing');await p.waitForTimeout(600);
const tops=s=>p.$$eval(s,x=>new Set(x.map(e=>Math.round(e.getBoundingClientRect().top))).size);
await p.click('#wModes [data-m=email]');
const i=await p.$eval('#wPreset',e=>[...e.options].findIndex(o=>o.textContent.startsWith('暖房')));await p.selectOption('#wPreset',''+i);
assert.equal(await tops('#wFlow .st'),1,'flow bar in one row');
assert.match(await p.getAttribute('#wText','placeholder'),/Dear/);
await p.fill('#wText','Dear Ms. Green,\n\nI hope you are doing well. The heater is broken.');
for(const from of [0,9999])for(const [n,h] of [[2,'#wCmpTtl'],[3,'#wStudy h3'],[4,'#wStudy h3'],[5,'#wRepro h3']]){
  await p.evaluate(y=>scrollTo(0,y),from);await p.click(`#wFlow [data-step="${n}"]`);await p.waitForTimeout(300);
  const r=await p.evaluate(h=>[document.querySelector('#wFlow').getBoundingClientRect().bottom,document.querySelector(h).getBoundingClientRect().top],h);
  assert(r[0]<165,'bar at the top '+n);assert(r[1]>=r[0]&&r[1]<r[0]+(n===5?260:160),`step ${n} heading visible right under the bar: ${r}`)}
await p.evaluate(()=>scrollTo(0,0));await p.click('#wModes [data-m=discussion]');
assert.doesNotMatch(await p.getAttribute('#wText','placeholder'),/Dear/);assert.doesNotMatch(await p.textContent('#wNext'),/Dear/);
await p.click('#wModes [data-m=build]');assert(await p.isHidden('#wFlow'));
for(const w of [1920,1024]){await p.setViewportSize({width:w,height:900});for(const h of ['writing','speaking','phrases','log','home']){await p.evaluate(h=>location.hash='#'+h,h);await p.waitForTimeout(80);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),h+' '+w)}}
await b.close();console.log('OK')})().catch(e=>{console.log(e.message);process.exit(1)});
