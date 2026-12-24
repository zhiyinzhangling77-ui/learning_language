const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{window.__img=null;const s={limits:async()=>({images:true}),json:async(pr,o)=>{
 if(o&&o.images){window.__img=o.images.map(x=>x.type+':'+x.size);await new Promise(r=>setTimeout(r,600));return {text:'Dear Sarah,\n\nI am agree with your plan. It will rain on Saturday. Hiking will be dangerous. We could go bowling instead.\n\nBest,\nShion',unclear:['bowling'],note:''}}
 const m=pr.match(/Sentence to rate: "([\s\S]*?)"\nLevel guide/);
 if(m){await new Promise(r=>setTimeout(r,300));return {level:3,ok:true,fix:'',issues:[],why:'w',to5:'t',better:'B.'}}
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{elab:3,range:3,conv:3,acc:3},advice:'adv',next:{part:'理由',pattern:'This is because ~.',example:'e',tip:'t',notebook:[]}};
 if(pr.includes('rater'))return {score:3,summary:'ok',sentences:[],corrections:[]};
 return {options:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(500);
await p.click('#wModes [data-m=email]');
console.log(n,'button visible',await p.isVisible('#wPhoto'));
// make png
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
await p.setInputFiles('#wPhotoIn',{name:'a.png',mimeType:'image/png',buffer:png});
await p.waitForFunction(()=>document.getElementById('wText').value.includes('bowling'),null,{timeout:8000});
console.log(n,'img sent',await p.evaluate(()=>window.__img),'| note:',await p.textContent('#wPhotoNote'));
await p.waitForTimeout(6000);
console.log(n,'grade:',await p.textContent('#wGrade'),'| marks',await p.$$eval('#wMirror mark.an',x=>x.length),'| result shown',await p.isVisible('#wResult'));
// paste test
await p.evaluate(()=>{const dt=new DataTransfer();dt.items.add(new File([new Uint8Array([1,2])],'x.png',{type:'image/png'}));const e=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true});document.dispatchEvent(e)});
await p.waitForTimeout(1500);console.log(n,'paste img sent',await p.evaluate(()=>window.__img));
await p.screenshot({path:n+'-photo.png'});
await ctx.close()}
// no-images limits -> hidden
const ctx=await b.newContext();const p=await ctx.newPage();
await p.addInitScript(()=>{const s={limits:async()=>({images:false}),json:async()=>({})};window.claude={use:async n=>n==='sample'?s:null}});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(500);console.log('no-img hidden',await p.isHidden('#wPhoto'));
await b.close()})();
