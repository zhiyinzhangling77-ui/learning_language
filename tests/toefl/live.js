const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
await p.addInitScript(()=>{window.__calls=0;window.__max=0;let cur=0;const s={json:async(pr)=>{
 const m=pr.match(/Sentence to rate: "([\s\S]*?)"\nLevel guide/);
 if(m){cur++;window.__calls++;window.__max=Math.max(window.__max,cur);await new Promise(r=>setTimeout(r,800));cur--;const t=m[1];const bad=/am agree|cinario/.test(t);
   return {level:bad?2:t.length>40?4:3,ok:!bad,fix:t.replace('I am agree','I agree'),issues:bad?[{type:'文法',note:'x'}]:[],why:'w',to5:'t',better:'B.'}}
 if(pr.includes('Draft so far')){await new Promise(r=>setTimeout(r,1500));return {covered:[true,false,false],overall:3,levels:{elab:3,range:3,conv:3,acc:3},advice:'adv',next:{part:'理由',pattern:'This is because ~.',example:'e',tip:'t',notebook:[]}}}
 return {options:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(500);
await p.click('#wModes [data-m=email]');
const t0=Date.now();
await p.locator('#wText').click();await p.keyboard.type('Dear Sarah,\n\nI am agree with your plan. It will rain on Saturday. Hiking will be dangerous. We could go bowling instead. ',{delay:2});
const tt=Date.now();
await p.waitForFunction(()=>document.getElementById('wGrade').textContent.includes('✓'),null,{timeout:15000});
console.log(n,'all scored',(Date.now()-tt)+'ms after typing | calls',await p.evaluate(()=>window.__calls),'max parallel',await p.evaluate(()=>window.__max),'|',await p.textContent('#wGrade'));
await p.waitForTimeout(4000);console.log(n,'overall card:',(await p.textContent('#wScore .num')),'| next:',await p.textContent('#wNext .pat'));
// edit a sentence in the middle
const v=await p.inputValue('#wText');
await p.locator('#wText').evaluate((e,nv)=>{e.focus();e.value=nv;e.setSelectionRange(nv.indexOf('plan.')+5,nv.indexOf('plan.')+5);e.dispatchEvent(new Event('input',{bubbles:true}))},v.replace('I am agree with your plan.','I fully agree with your plan.'));
const te=Date.now();
await p.waitForFunction(()=>[...document.querySelectorAll('#wMirror mark.an')].some(m=>m.textContent.startsWith('I fully agree')),null,{timeout:10000});
console.log(n,'edited sentence scored in',(Date.now()-te)+'ms |',await p.$$eval('#wMirror mark.an',x=>x.map(m=>m.dataset.lv+':'+m.textContent.slice(0,16))));
await ctx.close()}
await b.close()})();
