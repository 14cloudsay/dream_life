// ทดสอบบุคลิก ความชอบ นิสัย:  node tests/persona.js   (SHOT=โฟลเดอร์ เพื่อเก็บภาพ)
const{chromium}=require('playwright'),path=require('path');
const F='file://'+path.resolve(process.env.HTML||path.join(__dirname,'../DREAM_LIFE.html')),SH=process.env.SHOT;
let bad=0;const ck=(n,v,x='')=>{if(!v)bad++;console.log((v?'ok   ':'BAD  ')+n+(v?'':' '+JSON.stringify(x)))};
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:844}})).newPage();let er=0;p.on('pageerror',e=>{er++;console.log('ERR',e.message)});p.setDefaultTimeout(15000);await p.goto(F);await p.waitForFunction('ready');const E=(f,a)=>p.evaluate(f,a);
let r=await E(()=>{const L=['trait','like','habit'].map(k=>[O[k].length,new Set(O[k]).size,PSYT[k].filter(Boolean).length]);return{L,sk:[...Object.values(LIKES),...Object.values(TRAITS)].filter(k=>!SKILLS[k]),n:[Object.keys(LIKES).length,Object.keys(TRAITS).length,LKX.length,SAY.ok.length,SAY.no.length,MIN_.length,LKG.length],g:O.like.filter((_,i)=>!GFT.some(g=>g.like===i)),d:O.like.filter((_,i)=>!DATES.some(g=>lkOf(g,i))),
a:LKX.map(x=>[...Object.values(A).flat().map(a=>a[0]),...Object.values(GACT).flat().map(a=>a[0])].filter(n=>x.test(n)).length)}});
ck('ตัวเลือกครบ 12 แบบ ไม่ซ้ำ มีคำอธิบายทุกข้อ',r.L.every(x=>x.every(n=>n==12)),r.L);ck('ทักษะและข้อความครบทุกแบบ',!r.sk.length&&r.n.every(n=>n==12),r);ck('ทุกความชอบมีของขวัญ ที่เดต และกิจกรรมให้ทำ',!r.g.length&&!r.d.length&&r.a.every(Boolean),r);
// หน้าฟอร์ม
for(const w of[320,390,768]){await p.setViewportSize({width:w,height:844});await p.reload();await p.waitForFunction('ready');await p.click('[data-b="0"]');await p.click('#ok');await p.waitForSelector('#pf');
r=await E(()=>{const d=document.querySelector('#pf'),B=[...d.querySelectorAll('[data-k]')].filter(b=>PSYT[b.dataset.k]);const out=[];for(const b of B){b.click();if($('fx_'+b.dataset.k).textContent!=PSYT[b.dataset.k][b.dataset.v]||b.getAttribute('aria-pressed')!='true')out.push(b.textContent)}const R=d.closest('dialog,#cc *')?.getBoundingClientRect();return{n:B.length,out,o:B.filter(b=>{const q=b.getBoundingClientRect();return q.left<0||q.right>innerWidth||b.scrollWidth>b.clientWidth+1||q.height<40}).length}});
ck(`ฟอร์มจอ ${w}: ปุ่ม 36 ปุ่มกดได้ คำอธิบายเปลี่ยนตาม ไม่ล้นจอ`,r.n==36&&!r.out.length&&!r.o,r);if(SH){await E(()=>document.querySelector('[data-k=trait]').scrollIntoView({block:'start'}));await p.screenshot({path:SH+'/psy'+w+'.png'})}}
await p.setViewportSize({width:390,height:844});
r=await E(()=>{const s={trait:new Set,like:new Set,habit:new Set};for(let i=0;i<300;i++){const o={P:{gender:0},setG(){},random(){},names(){},panel(){},profile(){},c:null};CC.randAll.call(o);for(const k in s)s[k].add(o.P[k])}return Object.values(s).map(x=>x.size)});
ck('สุ่มได้ครบทุกแบบ',r.every(n=>n==12),r);
// เริ่มเกมใหม่จริงผ่านฟอร์ม
await E(()=>{localStorage.dreamlife_roll=JSON.stringify({cls:1,mny:500,hom:'h1'})});await p.reload();await p.waitForFunction('ready');await p.click('[data-b="0"]');await p.click('#ok');await p.fill('#p_name','มะลิ');await p.click('[data-k=trait][data-v="8"]');await p.click('[data-k=like][data-v="11"]');await p.click('[data-k=habit][data-v="5"]');await p.click('#pf .go');await p.waitForFunction('S.family.length==1');await p.waitForTimeout(600);await p.evaluate(()=>{if(typeof TU!='undefined'&&TU)close_()});
r=await E(()=>{const c=me(),D={};for(const k of['trait','like','habit'])D[k]=new Set(NPC.map(n=>n.p[k])).size;return{c:[c.trait,c.like,c.habit],psy:S.psy,D,ok:okSave(JSON.parse(JSON.stringify(S)))}});
ck('เริ่มเกมด้วยตัวเลือกใหม่ เซฟผ่าน',r.c.join()=='8,11,5'&&r.ok,r);ck('ชาวเมืองมีตัวตนหลากหลาย',Object.values(r.D).every(n=>n>=10)&&Array.isArray(r.psy)&&!r.psy.length,r);
await p.reload();await p.waitForFunction('ready');r=await E(()=>[me().trait,me().like,me().habit].join());ck('โหลดเซฟแล้วค่าเดิม',r=='8,11,5',r);
// ผลจริง
await E(()=>{window.start=(c={},o={})=>{for(const k of['np','biz','job','ap','ev'])delete S[k];Object.assign(S,{family:[{name:'ก',sn:'ทดลอง',gender:0,birth:'2000-06-15',stage:3,age:25,trait:1,like:3,habit:3,look:DEFL(0),food:30,energy:60,fun:20,clean:80,xp:0,days:0,...c}],cur:0,money:5000,place:'town',xy:[29,35],min:840,day:10,wx:'cloud',home:'h1',props:{h1:'own'},furn:[],nid:0},o);lfAll();close_();world();npApply();W=CITY;startGame();return me()};
window.go=(pl,n,c,o)=>{start(c,{...o,place:LOCS[pl].room||pl=='home'?pl:'town'});S.wx='cloud';if(S.place!='town')setRoom();else{W=CITY;const[x,y]=rectOf(pl);PL.x=x;PL.y=y}const q=me(),b={...q,m:S.money,sk:{...(cj(q),q.sk)}};act(n);const f=k=>Math.round((q[k]-b[k])*10)/10;return{fun:f('fun'),en:f('energy'),fd:f('food'),cl:f('clean'),xp:f('xp'),m:S.money-b.m,sk:Object.fromEntries(Object.keys(q.sk).map(k=>[k,Math.round(q.sk[k]-(b.sk[k]||0))]).filter(x=>x[1])),say}}});
const G=(...a)=>E(a=>go(...a),a),B={trait:1,like:3,habit:3},cmp=async(n,pl,ac,c,f,b={},o={})=>{const x=await G(pl,ac,{...B,...b},o),y=await G(pl,ac,{...B,...b,...c},o);ck(n,f(x,y),{x,y})};
await cmp('ชอบคาเฟ่: เค้กสุขเพิ่ม และได้ทักษะ','cafe','เค้กสตรอว์เบอร์รี ฿65',{like:11},(x,y)=>y.fun>=x.fun+8&&y.sk.coffee>0);
await cmp('ชอบกีฬา: ออกกำลังสุขเพิ่ม','park','ออกกำลังกาย',{like:4},(x,y)=>y.fun>=x.fun+6&&y.sk.body>(x.sk.body||0));
await cmp('ชอบเล่นเกม: ตู้เกม','shop','เล่นตู้เกม ฿20',{like:6},(x,y)=>y.fun>=x.fun+10);
await cmp('ประหยัด: จ่ายถูกลง 10%','food','ต้มยำกุ้ง ฿80',{habit:5},(x,y)=>x.m==-80&&y.m==-72);
await cmp('ชอบช้อป: จ่ายแล้วสุขเพิ่ม','shop','เสริมสวย ฿120',{habit:6},(x,y)=>y.fun>=x.fun+8);
await cmp('ติดกาแฟ: พลังเพิ่ม','cafe','ชาไทยเย็น ฿45',{habit:7},(x,y)=>y.en>=x.en+7);
await cmp('ใจบุญ: ไหว้พระสุขเพิ่ม','temple','ไหว้พระ',{habit:11},(x,y)=>y.fun==x.fun+6&&y.xp>x.xp);
await cmp('ใจเย็น: ใช้พลังน้อยลง','park','ออกกำลังกาย',{trait:10},(x,y)=>y.en>x.en+1);
await cmp('ชอบออกกำลังกาย: เหนื่อยน้อยลง แข็งแรงขึ้น','park','ออกกำลังกาย',{habit:4},(x,y)=>y.en>x.en+3&&y.sk.body>(x.sk.body||0));
await cmp('รักการผจญภัย: กลางแจ้งสุขเพิ่ม','park','วิ่งเล่น',{trait:11},(x,y)=>y.fun>=x.fun+6);
await cmp('ขี้อาย: อยู่คนเดียวสุขเพิ่ม','park','นั่งพักริมน้ำ',{trait:5},(x,y)=>y.fun>=x.fun+3);
await cmp('รักสงบ: พักแล้วสุขเพิ่ม','park','นั่งพักริมน้ำ',{trait:2},(x,y)=>y.fun>=x.fun+3);
await cmp('ทะเยอทะยาน: ประสบการณ์เพิ่ม','cafe','อ่านหนังสือในคาเฟ่',{trait:7},(x,y)=>y.xp>x.xp+2);
await cmp('ช่างสงสัย: ทักษะขึ้นเร็ว','park','ออกกำลังกาย',{trait:9},(x,y)=>y.sk.body>x.sk.body);
await cmp('กินเก่ง: อิ่มเพิ่ม','food','ข้าวผัด ฿45',{habit:3},(x,y)=>y.fd>x.fd+8&&y.fun>x.fun,{habit:8});
await cmp('รักสะอาด: เลอะน้อยลง','park','ออกกำลังกาย',{habit:2},(x,y)=>y.cl>x.cl);
await cmp('ตื่นเช้า: เช้า ๆ เหนื่อยน้อยลง','park','ออกกำลังกาย',{habit:0},(x,y)=>y.en>x.en+3,{},{min:420});
await cmp('ตื่นเช้า: ตอนบ่ายไม่มีผล','park','ออกกำลังกาย',{habit:0},(x,y)=>y.en==x.en,{habit:8});
await cmp('นอนดึก: กลางคืนเหนื่อยน้อยลง','park','ออกกำลังกาย',{habit:1},(x,y)=>y.en>x.en+3,{},{min:1210});
await cmp('นอนเก่ง: พักฟื้นได้พลังเพิ่ม','park','นั่งพักริมน้ำ',{habit:10},(x,y)=>y.en>x.en+2);
r=await E(()=>{const o={};let c=start({habit:9});fmAdd(c,0,100);const a=c.fm.fo;c=start({habit:3});fmAdd(c,0,100);o.fo=[a,c.fm.fo];
const bd=t=>{c=start({trait:t});let s=0;const n=NPC.find(n=>n.r=='gen');for(let i=0;i<200;i++){c.bd={};bond(c,n);s+=c.bd['n'+n.id]}return s};o.bd=[bd(6),bd(1)];
const R0=Math.random;const lv=(t,k,arg,pre)=>{c=start({trait:t},{min:720});const n=NPC.find(n=>n.r=='gen'&&!romNo(c,n)&&npAge(n)<34);n.p.trait=0;n.p.like=2;c.bd={['n'+n.id]:20};romOf(c,n.id).l=pre;moodOf(n);Math.random=()=>.5;const r=romDo(c,n,k,arg);Math.random=R0;return{dl:c.rom[n.id].l-pre,...r}};
o.ro=[lv(8,'date',0,40).dl,lv(1,'date',0,40).dl];const fl=t=>{let s=0;for(let i=0;i<20;i++){const c=start({trait:t},{min:720}),n=NPC.find(n=>n.r=='gen'&&!romNo(c,n)&&npAge(n)<34);n.p.trait=0;c.bd={['n'+n.id]:20};Math.random=()=>i/20;s+=romDo(c,n,'flirt').ok;Math.random=R0}return s};o.fl=[fl(4),fl(1)];
c=start();o.q=[8,3].map(h=>{c.habit=h;Math.random=()=>.5;const q=qual(c,50,0);Math.random=R0;return q});return o});
ck('ติดโซเชียล: ผู้ติดตามเพิ่ม 25%',r.fo[0]==125&&r.fo[1]==100,r);ck('ใจดี: สนิทเร็วขึ้น',r.bd[0]>r.bd[1]*1.2,r);ck('โรแมนติก: รักเพิ่มเร็วขึ้น',r.ro[0]>r.ro[1],r);ck('มั่นใจ: จีบติดง่ายขึ้น',r.fl[0]>r.fl[1],r);ck('ตรงต่อเวลา: คุณภาพงานดีขึ้น',r.q[0]==r.q[1]+6,r);
// อุปกรณ์ที่ใช้ gDo
r=await E(async()=>{const o=[];for(const l of[8,3]){const c=start({like:l}),a=GACT.art[0],e=psyE(c,a[0],a[2],'home');o.push(e.fun)}return[...o,GACT.art[0][2].fun]});ck('วาดภาพ: ชอบศิลปะได้มากกว่า ค่าตั้งต้นไม่ถูกแก้',r[0]>r[1]&&r[2]==16,r);
// เซฟเก่า: คนที่รู้จักคงเดิม
r=await E(()=>{delete S.psy;NPC=[];S.np={};const c=S.family[0];npBase;const id=[...NPB.keys()].filter(i=>{const q=JSON.parse(NPB.get(i).p);return hsh(i*3+1,16)*12|0!=q.trait}).slice(0,2);c.bd={['n'+id[0]]:8};c.rom={};npApply();const k=id.map(i=>{const q=JSON.parse(NPB.get(i).p),n=npcBy(i).p;return[q.trait==n.trait&&q.like==n.like&&q.habit==n.habit]});const v=JSON.parse(NPB.get(id[0]).p),was=npcBy(id[0]).p.trait==v.trait;c.bd['n'+id[1]]=9;const t=npcBy(id[1]).p.like;npApply();return{psy:S.psy,k,was,id,same:npcBy(id[1]).p.like==t,ok:okSave(JSON.parse(JSON.stringify(S)))}});
ck('เซฟเก่า: คนที่รู้จักอยู่แล้วยังเป็นคนเดิม และไม่เปลี่ยนไปมา',r.psy.includes(r.id[0])&&r.k[0][0]&&r.same&&r.ok,r);
r=await E(()=>{const c=me(),n=NPC.find(n=>n.r=='gen'),o=[];for(let i=0;i<12;i++){n.p.trait=n.p.like=n.p.habit=i;npSheet(n.id);o.push($('sheet').textContent.includes('undefined'));close_();const w=npWant({...n,wp:null,goal:'home'},12);o.push(!w||!SAY.ok[i]||!MIN_[i])}for(let i=0;i<30;i++)fdDay();return{o,f:S.fd.some(q=>!q.t||!q.ic)}});ck('หน้าชาวเมือง ฟีด และแผนวัน ใช้ได้ครบทุกแบบ',!r.o.some(Boolean)&&!r.f,r);
if(SH){await E(()=>{const c=start({},{min:720}),n=NPC.find(n=>n.r=='gen');c.bd={['n'+n.id]:20};n.p.like=9;pickS(n.id,'gift')});await p.waitForTimeout(200);await p.screenshot({path:SH+'/psyg.png'})}
ck('ไม่มีข้อผิดพลาด',!er);await b.close();console.log(bad?bad+' BAD':'ผ่านทั้งหมด');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
