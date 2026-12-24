const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{window.__n=0;const s={json:async(pr,o)=>{
 if(o&&o.images){window.__n++;await new Promise(r=>setTimeout(r,300));return {text:'Dear Sarah,\n\nI am agree with your plan. It will rain on Saturday. Hiking will be dangerous. We could go bowling instead.\n\nBest,\nShion',unclear:[],note:''}}
 if(/Sentence to rate/.test(pr))return {level:3,ok:true,fix:'',issues:[],why:'w',to5:'t',better:'B.'};
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{elab:3,range:3,conv:3,acc:3},advice:'a',next:{part:'p',pattern:'x',example:'e',tip:'t',notebook:[]}};
 if(pr.includes('rater'))return {score:3,summary:'ok',sentences:[],corrections:[]};
 return {options:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(500);
await p.click('#wModes [data-m=email]');
console.log(n,'zone visible',await p.isVisible('#wDrop'),'btn',await p.isVisible('#wPhoto'));
await p.locator('#wDrop').scrollIntoViewIfNeeded();await p.screenshot({path:n+'-drop.png'});
// drag over the task header (not paper) -> overlay, then drop
await p.evaluate(()=>{const dt=new DataTransfer();dt.items.add(new File([new Uint8Array([1,2,3])],'a.png',{type:'image/png'}));
 const t=document.querySelector('#v-writing');t.dispatchEvent(new DragEvent('dragenter',{dataTransfer:dt,bubbles:true,cancelable:true}));window.__ov=!!document.getElementById('dropAll');
 t.dispatchEvent(new DragEvent('dragover',{dataTransfer:dt,bubbles:true,cancelable:true}));t.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}))});
console.log(n,'overlay shown',await p.evaluate(()=>window.__ov));
await p.waitForTimeout(1500);console.log(n,'drop -> calls',await p.evaluate(()=>window.__n),'text ok',(await p.inputValue('#wText')).includes('bowling'),'overlay gone',!(await p.$('#dropAll')));
await p.waitForTimeout(3000);
await p.locator('#wText').focus();
await p.evaluate(()=>{const dt=new DataTransfer();dt.items.add(new File([new Uint8Array([1])],'x.png',{type:'image/png'}));document.getElementById('wText').dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))});
await p.waitForTimeout(1500);console.log(n,'paste in textarea -> calls',await p.evaluate(()=>window.__n));
await ctx.close()}
await b.close()})();
