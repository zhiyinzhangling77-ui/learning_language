const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
p.on('dialog',d=>{console.log('dialog',d.message().slice(0,30));d.accept()});
await p.addInitScript(()=>{const s={json:async(pr,o)=>{
 if(o&&o.images){return {text:"Dear Ms. Green,\n\nI`m writing because the heater in my room doesn`t work. Could you send someone to fix it?\n\nSincerely,\nShion",unclear:[],note:'',sameTask:false,taskSource:'printed',task:{kind:'email',title:'暖房の修理依頼',text:'The heater in your apartment is broken.\n\nWrite an email to Ms. Green. In your email, do the following:',tasks:['Describe the problem.','Explain how it affects you.','Ask for a repair.']}}}
 if(/Sentence to rate/.test(pr))return {level:3,ok:true,fix:'',issues:[],why:'w',to5:'t',better:'B.'};
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{elab:3,range:3,conv:3,acc:3},advice:'a',next:{part:'p',pattern:'x',example:'e',tip:'t',notebook:[]}};
 if(pr.includes('rater')){window.__rTask=pr.includes('heater');return {score:3,summary:'ok',sentences:[],corrections:[]}}
 return {options:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(500);
await p.click('#wModes [data-m=discussion]');await p.waitForTimeout(200);
await p.setInputFiles('#wPhotoIn',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64')});
await p.waitForTimeout(5000);
console.log('title:',await p.textContent('#wTaskTtl'),'| mode',await p.$eval('#wModes [aria-pressed=true]',e=>e.dataset.m),'| preset:',await p.$eval('#wPreset',e=>e.selectedOptions[0].textContent));
console.log('text:',JSON.stringify((await p.inputValue('#wText')).slice(0,60)),'| grader saw task',await p.evaluate(()=>window.__rTask));
console.log('note:',await p.textContent('#wPhotoNote'));
await p.reload();await p.waitForTimeout(1200);await p.click('#wModes [data-m=email]');
console.log('after reload in presets:',await p.$$eval('#wPreset option',o=>o.map(x=>x.textContent).filter(t=>t.includes('暖房'))));
await b.close()})();
