// step visibility, model paste on a task without a model, narrow PC window keeps the full app
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:650,height:900}});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{const s={json:async pr=>pr.includes('expressions worth stealing')?{phrases:[{en:'heavy rain is expected',inText:'heavy rain is expected',ja:'大雨の予報',use:'天気',apply:'Heavy rain is expected tonight.',core:'Heavy rain is expected',apply_ja:'今夜は大雨の予報'}]}:pr.includes('Sentence to rate')?{level:3,ok:true,fix:'',issues:[],why:'w',to5:'t',better:''}:{options:[],items:[],phrases:[]}};window.claude={use:async n=>n==='sample'?s:null}});
await p.goto('file://'+require('path').resolve(__dirname,'../../toefl-coach.html')+'#writing');await p.waitForTimeout(700);
console.log('narrow PC full app',await p.isVisible('#wModes'));
await p.click('#wModes [data-m=email]');const i=await p.$eval('#wPreset',e=>[...e.options].findIndex(o=>o.textContent.startsWith('ハイキング')));await p.selectOption('#wPreset',''+i);
const vis=()=>p.$$eval('.center>*',x=>x.filter(e=>e.offsetParent).map(e=>e.id).join(' '));
console.log('1',await vis());await p.click('#wFlow [data-step="2"]');console.log('2 empty',await vis(),'|',await p.textContent('#wMsg'));
const M='Dear Sarah,\n\nI checked the forecast and heavy rain is expected on Saturday. Would you be open to going bowling with everyone instead?\n\nBest,\nShion';
await p.fill('#wModelIn',M);await p.click('#wModel [data-md=save]');await p.waitForTimeout(400);console.log('2 saved',await vis(),'marks',await p.$$eval('#wCmpBody mark.kp',x=>x.length));
await p.click('#wCmpBody mark.kp');console.log('3',await vis(),await p.$$eval('#wStudy .kpi',x=>x.filter(e=>e.offsetParent).length));
await p.click('#wStudy [data-st="4"]');await p.waitForTimeout(300);console.log('4',await vis(),'list visible',await p.isVisible('#wStudy .kpi'),'input',await p.isVisible('#wStudy .kpq input'));
await p.click('#wFlow [data-step="5"]');console.log('5',await vis(),'hints visible',await p.isVisible('#wReproTg'));
await p.click('#wFlow [data-step="1"]');console.log('1',await vis());
await p.fill('#wText','Dear Sarah,\n\nIt will rain.\n\nBest regards,\nShion');await p.waitForTimeout(3500);console.log('sig scored',await p.textContent('#wGrade'));
await p.click('#wCmpBtn');console.log('fix compare',await p.textContent('#wCmpTtl'),await vis());
await p.locator('#wPreset').selectOption('0');console.log('task switch',await p.$eval('.wg',e=>e.dataset.step));
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
