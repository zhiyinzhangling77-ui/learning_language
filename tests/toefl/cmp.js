const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,deviceScaleFactor:mob?2:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message));
await p.addInitScript(()=>{const s={json:async(pr,o)=>{
 const m=pr.match(/Sentence to rate: "([\s\S]*?)"\nLevel guide/);
 if(m){const t=m[1];await new Promise(r=>setTimeout(r,200));
   if(/am agree/.test(t))return {level:2,ok:false,fix:t.replace('I am agree','I agree'),issues:[{type:'文法',note:'agree は動詞なので am は不要'}],why:'w',to5:'理由をつなげると5点',better:'I completely agree with your plan, but the forecast worries me.'};
   if(/It will rain/.test(t))return {level:3,ok:true,fix:t,issues:[],why:'w',to5:'具体的に',better:'According to the forecast, heavy rain is expected on Saturday.'};
   return {level:4,ok:true,fix:t,issues:[],why:'w',to5:'t',better:t}}
 if(pr.includes('Draft so far'))return {covered:[true,false,false],overall:3,levels:{elab:3,range:3,conv:3,acc:3},advice:'a',next:{part:'p',pattern:'x',example:'e',tip:'t',notebook:[]}};
 if(pr.includes('rater'))return {score:3,summary:'ok',sentences:[],corrections:[],rewrite:'Dear Sarah,\n\nI agree with your plan. Unfortunately, heavy rain is expected on Saturday.\n\nBest,\nShion'};
 return {options:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(500);
await p.click('#wModes [data-m=email]');
await p.locator('#wText').evaluate(e=>{e.value='Dear Sarah,\n\nI am agree with your plan. It will rain on Saturday. We could go bowling instead.\n\nBest,\nShion';e.dispatchEvent(new Event('input',{bubbles:true}))});
await p.click('#wCmpBtn');await p.waitForTimeout(3000);
console.log(n,'rows',await p.$$eval('#wCmpBody .cmprow',r=>r.map(x=>x.innerText.replace(/\s+/g,' ').slice(0,90))));
await p.locator('#wCompare').screenshot({path:n+'-cmp-sent.png'});
await p.click('#wCmpTo [data-t=better]');await p.click('#wCmpView [data-v=full]');await p.waitForTimeout(200);
await p.locator('#wCompare').screenshot({path:n+'-cmp-full.png'});
console.log(n,'full ins count',await p.$$eval('#wCmpBody ins',x=>x.length));
await p.click('#wSubmit');await p.waitForTimeout(2500);
await p.click('#wCmpRw');await p.waitForTimeout(300);console.log(n,'rewrite tab visible',await p.isVisible('#wCmpTo [data-t=rewrite]'),'del',await p.$$eval('#wCmpBody del',x=>x.map(e=>e.textContent)));
await ctx.close()}
await b.close()})();
