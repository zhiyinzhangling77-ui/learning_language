const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
const M="Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about some issues I've been experiencing with the heating system in my new apartment. Thank you for your attention to this matter. I look forward to your response.\n\nBest regards,\n[your name]";
await p.addInitScript(()=>{window.__p=[];const s={limits:async()=>({images:true}),json:async(pr,o)=>{
 if(o&&o.images){window.__p.push('img'+(pr.includes('HIGH-SCORING SAMPLE')?'-model':''));return {text:'',model:'Dear X, this is a model answer with plenty of words to pass the minimum length check easily here.',sameTask:true}}
 if(pr.includes('expressions worth stealing')){window.__p.push('extract');return {phrases:[{en:'I am writing to inform you about ~',inText:'I am writing to inform you about',ja:'a',use:'b',apply:'I am writing to inform you about x.',core:'I am writing to inform you about',apply_ja:'c'}]}}
 return {options:[],items:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(600);await p.click('#wModes [data-m=email]');await p.waitForTimeout(300);
const paste=(sel,txt,img)=>p.evaluate(([sel,txt,img])=>{const el=sel?document.querySelector(sel):document.body;if(sel)el.focus();else document.activeElement&&document.activeElement.blur();const dt=new DataTransfer();if(txt)dt.setData('text/plain',txt);if(img)dt.items.add(new File([new Uint8Array([1])],'x.png',{type:'image/png'}));const ev=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true});const ok=el.dispatchEvent(ev);if(ok&&sel&&txt){el.value+=txt;}return ok},[sel,txt,img]);
// 1) text+image (like Word) into model textarea -> should be text, auto save
await paste('#wModelIn',M,true);await p.waitForTimeout(800);
console.log('1 calls',await p.evaluate(()=>window.__p),'saved marks',await p.$$eval('#wModel mark.kp',x=>x.length));
// 2) text paste with nothing focused -> model
await p.click('#wModel [data-md=del]');await p.click('#wModel [data-md=del]');await p.waitForTimeout(200);
await paste(null,M,false);await p.waitForTimeout(800);console.log('2 calls',await p.evaluate(()=>window.__p),'answer empty',(await p.inputValue('#wText'))==='','marks',await p.$$eval('#wModel mark.kp',x=>x.length));
// 3) short text into answer box -> untouched
await paste('#wText','hello there',false);console.log('3 answer',JSON.stringify(await p.inputValue('#wText')));
// 4) copy button
await ctx.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});await p.click('#wModel [data-md=copy]');await p.waitForTimeout(200);console.log('4 copy btn',await p.textContent('#wModel [data-md=copy]'));
await b.close()})();
