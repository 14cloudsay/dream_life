const{chromium}=require('playwright');const D=require('path').join(__dirname,'out')+'/';let bad=0;const ok=(n,c,x='')=>{console.log(c?'PASS':'FAIL',n,x);if(!c)bad++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message,e.stack.slice(0,300))});
const U=require('url').pathToFileURL(require('path').join(__dirname,'..','DREAM_LIFE.html')).href;await p.goto(U);await p.waitForTimeout(1000);
// real new-game flow
await p.evaluate(()=>{localStorage.dreamlife_roll=JSON.stringify({cls:1,mny:500,hom:'h1'})});await p.click('[data-b="0"]');await p.waitForTimeout(300);await p.click('#ok');await p.waitForTimeout(300);const inp=await p.$('#dlg input');await inp.fill('มะลิ');await p.evaluate(()=>[...document.querySelectorAll('#dlg button')].pop().click());await p.waitForTimeout(1500);await p.evaluate(()=>{if(typeof TU!='undefined'&&TU)close_()});
ok('new game starts',await p.evaluate(()=>view=='play'&&!!$('wt')));await p.screenshot({path:D+'t360.png'});
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{window.set=(d,h,w)=>{S.day=d;S.min=h*60;S.wxO=[slotOf(),w];S.wx=w;npcReset();EV=[]}});
// old save
await E(()=>{const o={family:S.family.slice(0,1),cur:0,money:777,min:600,day:9,furn:['เตียง'],crop:2,place:'town',home:'h1',props:{h1:'own'},wx:'rain',wxT:50};localStorage.dreamlife=JSON.stringify(o);window.save_=1;S=o;});await E(()=>{localStorage.dreamlife=JSON.stringify({...S,crop:2,wx:'rain',wxT:50})});
const raw=await E(()=>localStorage.dreamlife);await p.evaluate(()=>{Storage.prototype.setItem=()=>{}});await ctx.addInitScript(r=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.dreamlife=r}},raw);await p.reload();await p.waitForTimeout(800);await p.evaluate(()=>startGame());await p.waitForTimeout(400);
r=await E(()=>[S.wx,S.day,S.money,JSON.stringify(S.gd),S.furn+'',dateS()]);ok('old save migrates',r[0]=='rain'&&r[1]==9&&r[2]==777&&r[3].includes('bung'),r.join(' '));
// landscape
await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(1500);await p.screenshot({path:D+'land.png'});
await E(()=>{S.place='home';S.min=17.9*60;setRoom();render()});await p.waitForTimeout(800);await p.screenshot({path:D+'home.png'});
console.log('BAD',bad);await b.close()})()
