const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
const MODEL="Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about some issues I've been experiencing with the heating system in my new apartment. Thank you for your attention to this matter. I look forward to your response.\n\nBest regards,\n[your name]";
await p.addInitScript(M=>{window.__p=[];const s={limits:async()=>({images:true}),json:async(pr,o)=>{
 if(o&&o.images){window.__p.push(pr.includes('HIGH-SCORING SAMPLE')?'img-model':'img');return {text:M,model:'',unclear:[],note:'',sameTask:true}}
 if(pr.includes('expressions worth stealing'))return {phrases:[{en:"I am writing to inform you about ~",inText:'I am writing to inform you about',ja:'~についてお知らせします',use:'用件を丁寧に切り出す',apply:'I am writing to inform you about a change in the schedule.',core:'I am writing to inform you about',apply_ja:'予定変更のお知らせ'},{en:'Thank you for your attention to this matter.',inText:'Thank you for your attention to this matter.',ja:'ご対応に感謝',use:'締めの丁寧な一文',apply:'Thank you for your attention to this matter.',core:'Thank you for your attention to this matter',apply_ja:'ご対応ありがとうございます'}]};
 if(/Sentence to rate/.test(pr))return {level:3,ok:true,fix:'',issues:[],why:'w',to5:'t',better:'B.'};
 if(pr.includes('rater')){window.__p.push((pr.includes('Official high-scoring sample')?'rater+model':'rater')+'@'+(new Error().stack.split('\n').slice(2,6).join('|').replace(/file:[^)]*html:/g,'')));return {score:3,summary:'ok',sentences:[],corrections:[],rewrite:'x',phrases:[]}}
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{},advice:'a',next:{part:'p',pattern:'x',example:'e',tip:'t',notebook:[]}};
 return {options:[],items:[]};}};window.claude={use:async n=>n==='sample'?s:null};},MODEL);
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(600);
await p.click('#wModes [data-m=email]');await p.waitForTimeout(300);
await p.fill('#wModelIn',MODEL);await p.click('#wModel [data-md=save]');await p.waitForTimeout(800);
console.log(n,'marks',await p.$$eval('#wModel mark.kp',x=>x.length),'items',await p.$$eval('#wModel .kpi',x=>x.length),'| answer box empty',(await p.inputValue('#wText'))==='');
await p.locator('#wModel').screenshot({path:n+'-model.png'});
await p.reload();await p.waitForTimeout(1000);console.log(n,'after reload saved',await p.$$eval('#wModel mark.kp',x=>x.length));
await p.click('#wModel [data-md=cmp]');await p.waitForTimeout(300);console.log(n,'cmp model tab',await p.getAttribute('#wCmpTo [data-t=model]','aria-pressed'));
await p.locator('#wText').evaluate(e=>{e.value='Dear Ms. Green,\n\nMy heater is broken. Please fix it soon because my room is very cold at night.\n\nShion';e.dispatchEvent(new Event('input',{bubbles:true}))});
await p.click('#wSubmit');await p.waitForTimeout(1500);
// image paste into model card
await p.click('#wModel [data-md=edit]');
await p.evaluate(()=>{const dt=new DataTransfer();dt.items.add(new File([new Uint8Array([1])],'x.png',{type:'image/png'}));document.getElementById('wModelIn').dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))});
await p.waitForTimeout(1500);console.log(n,'calls',await p.evaluate(()=>window.__p),'| answer kept',(await p.inputValue('#wText')).includes('heater is broken'));
await ctx.close()}
await b.close()})();
