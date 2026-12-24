const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h,n,mob] of [[1400,900,'d',false],[390,844,'m',true]]){
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();
p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(n,'CON',m.text())});
await p.goto('file:///home/user/learning_language/toefl-coach.html');await p.waitForTimeout(800);
for(const t of ['writing','speaking','phrases','log','home']){await p.evaluate(x=>location.hash='#'+x,t);await p.waitForTimeout(200);}
console.log(n,'ok', await p.evaluate(()=>document.querySelectorAll('.view:not([hidden])').length));
await ctx.close()}
await b.close()})();
