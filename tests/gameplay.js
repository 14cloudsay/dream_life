const{chromium}=require('playwright');const D=require('path').join(__dirname,'out')+'/';let bad=0;const ok=(n,c,x='')=>{console.log(c?'PASS':'FAIL',n,x);if(!c)bad++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2});const p=await ctx.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message,e.stack.slice(0,300))});
const U=require('url').pathToFileURL(require('path').join(__dirname,'..','DREAM_LIFE.html')).href;await p.goto(U);await p.waitForTimeout(1000);
// real new-game flow
await p.evaluate(()=>{localStorage.dreamlife_roll=JSON.stringify({cls:1,mny:500,hom:'h1'})});await p.click('[data-b="0"]');await p.waitForTimeout(300);await p.click('#ok');await p.waitForTimeout(300);const inp=await p.$('#dlg input');await inp.fill('มะลิ');await p.evaluate(()=>[...document.querySelectorAll('#dlg button')].pop().click());await p.waitForTimeout(1500);await p.evaluate(()=>{if(typeof TU!='undefined'&&TU)close_()});
ok('new game starts',await p.evaluate(()=>view=='play'&&!!$('wt')));await p.screenshot({path:D+'t360.png'});
const E=(f,a)=>p.evaluate(f,a);
// clock
let m=await E(()=>S.min);await p.waitForTimeout(3000);let m2=await E(()=>S.min);ok('1x runs',m2-m>5&&m2-m<11,m2-m);
await p.click('[data-sp="4"]');await p.click('[data-sp="4"]');m=await E(()=>S.min);await p.waitForTimeout(2000);m2=await E(()=>S.min);ok('12x runs',m2-m>12,m2-m);
await p.click('[data-sp="0"]');m=await E(()=>[S.min,NPC.map(n=>n.x)+'',CAR.map(n=>n.p)+'']+'');await p.waitForTimeout(1000);ok('pause freezes all',m==await E(()=>[S.min,NPC.map(n=>n.x)+'',CAR.map(n=>n.p)+'']+''));
ok('paused act blocked',await E(()=>{const f=S.min;S.place='home';setRoom();act('กินข้าว');return S.min==f}));await p.click('[data-sp="1"]');
// calendar
console.log(await E(()=>[1,7,8,15,36,71,84,85].map(d=>dateS(d)+' '+SEAS[cal(d).s].n).join(' | ')));
console.log('stats',JSON.stringify(await E(()=>{const o=[{},{},{}],T=[[99,0],[99,0],[99,0]];for(let d=1;d<=840;d++)for(let k=0;k<8;k++){const s=cal(d).s,w=wxAt(d,k*180+90);o[s][w]=(o[s][w]||0)+1;const t=temp(d,k*180+90);T[s]=[Math.min(T[s][0],t),Math.max(T[s][1],t)]}return[o,T]})));
// weather set helper
await E(()=>{while(wxAt(10,400)=='storm')S.wxSeed++;window.set=(d,h,w)=>{S.day=d;S.min=h*60;S.wxO=[slotOf(),w];S.wx=w;npcReset();EV=[]}});
const cnt=(d,h,w)=>E(([d,h,w])=>{set(d,h,w);const o={};NPC.forEach(n=>o[n.goal]=(o[n.goal]||0)+1);return o},[d,h,w]);
const a=await cnt(10,17.8,'sun'),s=await cnt(10,17.8,'storm'),wk=await cnt(10,9,'sun'),we=await cnt(13,9,'sun');console.log('eve sun',a,'\neve storm',s,'\nweekday9',wk,'\nsat9',we);
ok('storm empties outdoors',!s.park&&!s.market&&(s.home||0)>(a.home||0));ok('weekend no school/work',wk.school>5&&!we.school&&!we.work);
// live reaction
ok('live weather change reroutes',await E(()=>{set(10,17.8,'sun');S.wxO=null;const k=slotOf();S.wxO=[k,'sun'];NPC.forEach(n=>n.t=99);S.min=k*180+180-1-((S.day-1)*1440);S.wxO=[k+1,'storm'];S.wx=wxSlot(k);advance(1.5);return S.wx=='storm'&&NPC.filter(n=>n.t<6).length>10}));
// activity effects
const act=(d,h,w,pl,n,st=3)=>E(([d,h,w,pl,n,st])=>{const c=me();c.stage=st;c.energy=c.food=c.fun=c.clean=100;c.fun=20;c.xp=0;c.days=0;S.money=1000;set(d,h,w);if(LOCS[pl]&&!LOCS[pl].room&&pl!='home'){S.place='town';W=world();PL.x=doorOf(pl)[0]+.5;PL.y=doorOf(pl)[1]+.5}else{S.place=pl;setRoom()}render();const m=S.min+S.day*1440;act(n);return{money:S.money-1000,xp:c.xp,fun:c.fun-20|0,t:Math.round(S.min+S.day*1440-m),say}},[d,h,w,pl,n,st]);
let r;r=await act(10,9,'sun','market','ช่วยขายของ');ok('market sun',r.money==90,JSON.stringify(r));r=await act(10,9,'heavy','market','ช่วยขายของ');ok('market heavy',r.money==54,JSON.stringify(r));
r=await act(10,9,'storm','farm','ช่วยทำนา');ok('farm storm blocked',r.t==0,r.say);r=await act(10,9,'sun','work','ทำงาน');ok('work day',r.money==200,JSON.stringify(r));r=await act(10,16,'sun','work','ทำงาน');ok('work late partial',r.money==100&&r.t==240,JSON.stringify(r));
r=await act(13,9,'sun','work','ทำงาน');ok('work weekend shut',r.t==0,r.say);r=await act(10,8,'cool','school','อ่านหนังสือ',2);ok('school cool xp',r.xp==12,JSON.stringify(r));r=await act(22,8,'sun','school','เข้าเรียน',2);ok('school break',r.t==0,r.say);
r=await act(10,22,'sun','hospital','เข้าเวรโรงพยาบาล');ok('night shift',r.money==325,JSON.stringify(r));r=await act(10,22,'sun','home','นอน');ok('sleep to 6',r.t==480,JSON.stringify(r));r=await act(10,9,'cool','park','วิ่งเล่น');ok('park cool',r.fun>=32,JSON.stringify(r));
r=await act(10,9,'sun','seven','ซื้อร่ม ฿60');ok('buy umbrella',r.money==-60&&await E(()=>S.umb==1),r.say);
// rain wetting
ok('wet w/o umbrella only',await E(()=>{S.place='town';W=CITY;set(38,13,'heavy');const c=me();c.clean=100;S.umb=0;advance(30);const x=c.clean;c.clean=100;S.umb=1;set(38,13,'heavy');advance(30);return x<92&&c.clean==100}));
// garden
r=await E(()=>{S.gd=null;S.money=1000;set(1,9,'sun');S.wxO=null;S.wx=wxAt();const d=doorOf('farm');PL.x=d[0]+.5;PL.y=d[1]+.5;render();act('ปลูกผัก');const seeds=document.querySelectorAll('#sheet [data-k]').length;document.querySelector('[data-k="tomato"]').click();const L=[seeds,JSON.stringify(S.gd),S.money];act('รดน้ำ');let n=0;while(S.gd.g<100&&S.gd.h>0&&n<200){advance(60);n++;if(S.gd.w<20)S.gd.w=100}L.push('hours '+n,JSON.stringify(S.gd),GSP.key);S.min=600;S.wx='sun';const m=S.money;act('เก็บเกี่ยว');L.push(S.money-m,S.gd,say);return L});console.log(r);ok('garden cycle',r[0]==6&&r[6]>150&&r[7]===null);
r=await E(()=>{const f=(k,d)=>{S.gd={k,g:0,w:100,h:100};S.day=d;S.min=360;let n=0;while(S.gd.g<100&&n<500){advance(60);S.gd.w=100;S.gd.h=100;n++}return n};return{inS:f('melon',15),off:f('melon',1)}});ok('season growth',r.off>r.inS*1.4,JSON.stringify(r));
ok('drought kills',await E(()=>{S.gd={k:'melon',g:5,w:0,h:100};S.day=15;for(let i=0;i<96;i++){S.gd.w=0;tickT(30)}return gStage(S.gd)==5}));
// closing kick-out
ok('kicked at close',await E(async()=>{set(10,19.97,'sun');S.place='cafe';setRoom();render();await new Promise(r=>setTimeout(r,3500));return S.place=='town'&&say.includes('คาเฟ่')}),await E(()=>say));
// save/load
await E(()=>{S.gd={k:'corn',g:44,w:60,h:90};S.day=50;S.min=777;S.wxO=null;S.wx=wxAt();S.wet=.5;save()});const sig=()=>E(()=>[S.day,Math.floor(S.min/3),S.wx,dateS(),SEAS[cal().s].n,temp(),S.gd.k,S.wet>.3,[1,2,3,4].map(i=>wxAt(S.day+i,600))]+'');const s1=await sig();await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>startGame());await p.waitForTimeout(400);const s2=await sig();ok('save/load',s1==s2,s1+' // '+s2);
// 60 days fuzz with every action
await E(()=>{S.money=1e5;for(let i=0;i<60;i++)for(const pl in A){if(LOCS[pl].room||pl=='home'){S.place=pl;setRoom()}else{S.place='town';W=CITY;const d=doorOf(pl);PL.x=d[0]+.5;PL.y=d[1]+.5}S.cur=0;me().energy=100;render();const a=A[pl][i%A[pl].length];if(!a[1].ui)act(a[0])}});
ok('fuzz sane',await E(()=>{const c=me();return[S.money,S.min,c.food,c.energy,c.fun,c.clean,c.xp].every(Number.isFinite)&&S.min<1440&&W&&document.querySelector('#wt')}));
console.log('BAD',bad);await b.close()})()