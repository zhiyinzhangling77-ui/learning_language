const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
const M="Dear Ms. Green,\n\nI hope you are doing well. I am writing to inform you about some issues I've been experiencing with the heating system in my new apartment. I would appreciate it if you could arrange for a repair at your earliest convenience. Thank you for your attention to this matter.\n\nBest regards,\n[your name]";
await p.addInitScript(()=>{const s={json:async(pr,o)=>{
 if(pr.includes('expressions worth stealing'))return {phrases:[{en:'I am writing to inform you about ~',inText:'I am writing to inform you about',ja:'お知らせ',use:'用件',apply:'I am writing to inform you about a change.',core:'I am writing to inform you about',apply_ja:'変更のお知らせ'}]};
 if(pr.includes('list EVERY other expression'))return {phrases:[{en:'I hope you are doing well.',inText:'I hope you are doing well.',ja:'挨拶',use:'書き出し',apply:'I hope you are doing well.',core:'I hope you are doing well',apply_ja:'お元気ですか'},{en:'I would appreciate it if you could ~',inText:'I would appreciate it if you could',ja:'丁寧な依頼',use:'依頼',apply:'I would appreciate it if you could send me the file.',core:'I would appreciate it if you could',apply_ja:'ファイルを送ってもらえると'},{en:'at your earliest convenience',inText:'at your earliest convenience',ja:'都合がつき次第',use:'依頼',apply:'Please reply at your earliest convenience.',core:'at your earliest convenience',apply_ja:'都合がつき次第返信を'}]};
 return {options:[],items:[]};}};window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file:///home/user/learning_language/toefl-coach.html#writing');await p.waitForTimeout(600);await p.click('#wModes [data-m=email]');await p.waitForTimeout(300);
await p.fill('#wModelIn',M);await p.click('#wModel [data-md=save]');await p.waitForTimeout(600);
await p.click('#wModel [data-md=more]');await p.waitForTimeout(800);
console.log('items',await p.$$eval('#wModel .kpi .en',x=>x.map(e=>e.textContent)));
await p.click('#wModel [data-kq=start-text]');await p.waitForTimeout(200);
console.log('q1',(await p.textContent('#wModel .kpq')).replace(/\s+/g,' ').slice(0,140));
await p.fill('#wModel .kpq input','I hope you are doing well.');await p.click('#wModel [data-kq=check]');console.log('r1',await p.textContent('#wModel .kpq .res b'));
await p.click('#wModel [data-kq=next]');console.log('q2',(await p.textContent('#wModel .kpq .qe')));
await p.locator('#wModel').screenshot({path:'more.png'});
await b.close()})();
