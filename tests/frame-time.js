const{chromium}=require('playwright');const D=require('path').join(__dirname,'out')+'/';let bad=0;const ok=(n,c,x='')=>{console.log(c?'PASS':'FAIL',n,x);if(!c)bad++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message,e.stack.slice(0,300))});
const U=require('url').pathToFileURL(require('path').join(__dirname,'..','DREAM_LIFE.html')).href;await p.goto(U);await p.waitForTimeout(1000);
// real new-game flow
await p.evaluate(()=>{localStorage.dreamlife_roll=JSON.stringify({cls:1,mny:500,hom:'h1'})});await p.click('[data-b="0"]');await p.waitForTimeout(300);await p.click('#ok');await p.waitForTimeout(300);const inp=await p.$('#dlg input');await inp.fill('มะลิ');await p.evaluate(()=>[...document.querySelectorAll('#dlg button')].pop().click());await p.waitForTimeout(1500);await p.evaluate(()=>{if(typeof TU!='undefined'&&TU)close_()});
ok('new game starts',await p.evaluate(()=>view=='play'&&!!$('wt')));await p.screenshot({path:D+'t360.png'});
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{window.set=(d,h,w)=>{S.day=d;S.min=h*60;S.wxO=[slotOf(),w];S.wx=w;npcReset();EV=[]}});
// perf
for(const w of['sun','heavy','storm','fog']){const f=await E(async w=>{S.place='town';W=CITY;S.xy=null;PL.x=29.5;PL.y=29.5;set(38,20,w);VX=null;snap();const c=[];for(let i=0;i<30;i++){const t=performance.now();scene(.016);$('cv').getContext('2d').getImageData(0,0,1,1);c.push(performance.now()-t)}c.sort((a,b)=>a-b);return c[15].toFixed(1)},w);console.log('frame ms',w,f)}
console.log('BAD',bad);await b.close()})()