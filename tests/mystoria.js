// ร้านเวทมนตร์ MYSTORIA: node tests/mystoria.js [misc|old|flow]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const D=path.join(__dirname,'out');fs.mkdirSync(D,{recursive:true});const mode=process.argv[2]||'flow';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:360,height:700},permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(25000);p.on('pageerror',e=>console.log(mode,'PAGEERR',e.message));
const open=async()=>{await p.goto('file://'+path.join(__dirname,'../MYSTORIA.html'),{waitUntil:'commit'});await p.waitForSelector('#title:not([hidden])')};
const E=(f,a)=>p.evaluate(f,a);const ck=s=>E(s=>{const e=document.querySelector(s);if(!e)return 'MISSING '+s;if(e.disabled)return 'DISABLED '+s;e.click();return 'ok'},s);
const act=async(x,z,exp)=>{const r=await E(([x,z])=>{MY.P.x=x;MY.P.z=z;MY.step(.1);const l=MY.now();document.querySelector('#act').click();return l},[x,z]);if(r!==exp)process.exitCode=1;console.log(mode,r===exp?'PASS':'FAIL',exp,r)};const ok=(n,v)=>{if(!v)process.exitCode=1;console.log(mode,v?'PASS':'FAIL',n,v===true?'':JSON.stringify(v))};
await open();
if(mode=='misc'){await ck('#go');
 await E(()=>{const S=MY.S;S.rep=100;S.coin=9000;S.inv={heal:9,candle:9,charm:9}});for(let i=0;i<2;i++){await ck('#b-shop');await ck('[data-a="tab:up"]');await ck('[data-a=go]')}
 for(let i=0;i<2;i++){await act(6.2,-6,'คุยกับลูมี');await E(()=>{const r=MY.S.req.lumi;MY.S.inv[r.it]=5;});await ck('[data-a=x]');await act(6.2,-6,'คุยกับลูมี');await ck('[data-a=give]')}
 ok('lumi teaches love',await E(()=>MY.S.known.includes('love')));
 await act(-13.5,3.4,'เข้าร้าน');await act(403.6,3,'เข้านอน');await ck('[data-a=z]');ok('slept to day2',await E(()=>MY.S.day===2&&Math.abs(MY.S.time-.3)<.02&&!document.querySelector('#sheet').hidden));await ck('[data-a=x]');
 const r=await E(()=>{const o=MY.scene.children.find(o=>o.children&&o.children.some(c=>c.geometry?.type==='CylinderGeometry'&&c.geometry.parameters.height===14));return o&&[o.position.x,o.position.z]});ok('rare beam',r);
 await act(400,4.5,'ออกไปข้างนอก');await E(r=>{MY.P.x=r[0]+.5;MY.P.z=r[1]},r);await p.waitForTimeout(900);await p.screenshot({path:D+'/r1.png'});await act(r[0]+.5,r[1],'เก็บขนนกฟีนิกซ์');ok('phoenix recipe',await E(()=>MY.S.known.includes('phoenix')));
 await E(()=>{MY.S.time=.8;MY.S.today.closed=0;MY.step(8);});ok('dew at night',await E(()=>{MY.step(1);return MY.forage().includes('dew')}));
 await ck('#b-menu');await ck('[data-a=cp]');const code=await E(()=>document.querySelector('#code').value);const coin=await E(()=>MY.S.coin);
 await ck('[data-a=rs]');await ck('[data-a=y]');await p.waitForTimeout(500);await p.waitForSelector('#title:not([hidden])');ok('reset',await E(()=>MY.S.coin===80&&MY.S.shop===1));
 await ck('#go');await ck('#b-menu');await E(c=>{document.querySelector('#code').value=c},code);await ck('[data-a=im]');await p.waitForTimeout(500);await p.waitForSelector('#title:not([hidden])');ok('restore',await E(c=>MY.S.coin===c&&MY.S.shop===3,coin));
 await ck('#go');await ck('#b-shop');ok('no sideways overflow',await E(()=>document.querySelector('#body').scrollWidth<=document.querySelector('#body').clientWidth))}
if(mode=='old'){await E(()=>{localStorage.clear();localStorage.setItem('mystoria-v1',JSON.stringify({coin:333,star:7,lv:2,inv:{berry:3},furn:{bench:1},placed:[{k:'pot',x:3,z:16,r:0}],look:{style:'twin',hair:'#ff9fbc',cloth:'#58b9a6',hat:'flower'},step:3,heart:{lumi:1},req:{lumi:{it:'star',q:4,pay:9}},plots:[null,null,null,null,null,null]}))});
 await p.evaluate(()=>{window.addEventListener('pagehide',e=>e.stopImmediatePropagation(),true)});await E(()=>{Storage.prototype.setItem=()=>{}});await open();ok('v1 migrated',await E(()=>{const S=MY.S;return S.coin===333&&S.lv===2&&S.look.style==='twin'&&S.placed.length===1&&S.shop===1&&S.step===0&&S.inv.berry===3}));await ck('#go');await act(6.2,-6,'คุยกับลูมี')}
if(mode=='flow'){await ck('#go');await E(()=>{const S=MY.S;S.inv={heal:20,charm:12,candle:10}});await act(-13.5,3.4,'เข้าร้าน');await ck('#b-shop');await ck('[data-a="tab:stock"]');await ck('[data-a=all]');await ck('[data-a=x]');await act(398.4,3.9,'เปิดร้าน');
 // ยืนหลังเคาน์เตอร์แล้วขายทั้งวันแบบไม่มีพนักงาน
 const r=await E(()=>{let n=0;MY.P.x=404.3;MY.P.z=1.5;let wrong=0;for(let i=0;i<260&&!MY.S.today.closed;i++){MY.step(1);MY.P.x=404.3;MY.P.z=1.5;const l=MY.now();if(MY.Q[0]?.ready){if(l==='คิดเงิน'){document.querySelector('#act').click();n++}else wrong++}}return{served:n,wrong,sold:MY.S.sold,coin:MY.S.coin,rep:MY.S.rep,today:MY.S.today,step:MY.S.step,left:MY.S.slots.map(s=>s&&s.q)}});ok('full day by hand',r);
 await E(()=>{const S=MY.S;S.emp.mino=1;S.coin=900;S.time=.3});await ck('[data-a=x]');await E(()=>{MY.step(.2);MY.S.inv={heal:30,charm:30,candle:30}});await E(()=>MY.step(1));await ck('#b-shop');await ck('[data-a="tab:stock"]');await ck('[data-a=all]');await ck('[data-a="tab:home"]');await ck('[data-a=op]');await ck('[data-a=x]');await act(400,4.5,'ออกไปข้างนอก');
 const q=await E(()=>{MY.P.x=20;MY.P.z=-10;const a=MY.S.sold;MY.step(120);return{soldAway120s:MY.S.sold-a,lost:MY.S.today.lost}});ok('away',q);await E(()=>{MY.P.x=-8;MY.P.z=5;MY.cam(.9,.3,9)});await E(()=>MY.step(1));await p.waitForTimeout(900);await p.screenshot({path:D+'/r2.png'});
 await act(-13.5,3.4,'เข้าร้าน');await E(()=>{MY.P.x=399.5;MY.P.z=2.2;MY.cam(-.3,.55,8)});await E(()=>MY.step(6));await p.waitForTimeout(900);await p.screenshot({path:D+'/r3.png'})}
await b.close()})().catch(e=>{console.log(mode,'FAIL',e.message);process.exit(1)})
