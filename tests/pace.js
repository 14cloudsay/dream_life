// ทดสอบจังหวะเวลาและโหมดข้ามเวลา:  node tests/pace.js   (SHOT=โฟลเดอร์ เพื่อเก็บภาพ)
const{chromium}=require('playwright'),path=require('path');
const F='file://'+path.resolve(process.env.HTML||path.join(__dirname,'../DREAM_LIFE.html')),SH=process.env.SHOT;
let bad=0;const ck=(n,v,x='')=>{if(!v)bad++;console.log((v?'ok   ':'BAD  ')+n+(v?'':' '+JSON.stringify(x)))};
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:SH?2:1})).newPage(),E=(f,a)=>p.evaluate(f,a);let er=0,r;p.on('pageerror',e=>{er++;console.log('ERR',e.stack.slice(0,400))});p.setDefaultTimeout(15000);
await p.goto(F);await p.waitForFunction('ready');await E(()=>{localStorage.dreamlife_roll=JSON.stringify({cls:1,mny:500,hom:'h1'})});await p.click('[data-b="0"]');await p.click('#ok');await p.fill('#p_name','มะลิ');await p.click('#pf .go');await p.waitForSelector('#tu_n');await E(()=>{close_();S.money=20000});
const rate=f=>E(async f=>{const T=performance.now(),a=S.day*1440+S.min;let s=0,l=0;await new Promise(r=>setTimeout(r,1500));return(S.day*1440+S.min-a)/((performance.now()-T)/1000)},f);
r=await rate();ck('ความเร็วปกติราว 3 นาทีเกมต่อวินาที',r>1.8&&r<3.4,r);
await E(()=>{PL.path=Array(400).fill([PL.x|0,PL.y|0]);PL.path=route(CITY,PL.x,PL.y,...LOCS.uni.door)});r=await rate();ck('ตอนเดินเวลาไม่เร่ง',r>.5&&r<1.3,r);await E(()=>{PL.path=[]});
await p.click('[data-sp="4"]');await p.click('[data-sp="4"]');r=await rate();ck('12 เท่าราว 36 นาทีเกมต่อวินาที',r>20&&r<41,r);
// งานและเรียนไปพร้อมกันระหว่างข้ามเวลา
await E(()=>{const c=me(),x=Object.keys(CBY).find(k=>k!='online'&&SCHED[CBY[k].sc]&&!SCHED[CBY[k].sc].flex&&CBY[k].loc!='school');window.JB=x;hire(c,x,1);close_()});const o=await E(()=>({d:S.day,m:S.money,j:me().job?.id,ab:me().job?.abs}));
await p.click('[data-sp="4"]');ck('แตะครั้งที่สามเป็นออโต้',await E(()=>AUT()&&$('dmx').textContent.includes('หยุด')));await p.waitForTimeout(500);if(SH)await p.screenshot({path:SH+'/au390.png'});
r=await E(async()=>{const T=performance.now(),d=S.day,H=[];let lo=100,le=100,mx=0,l=T;while(S.day<d+4&&performance.now()-T<45000){await new Promise(requestAnimationFrame);const n=performance.now();H.push(n-l);l=n;lo=Math.min(lo,me().food);le=Math.min(le,me().energy);if(!$('sheet').hidden)break}H.sort((a,b)=>a-b);return{s:(performance.now()-T)/1000,n:S.day-d,lo,le,f:H[H.length/2|0],p:H[H.length*.95|0],sh:$('sheet').hidden?'':$('sheet').textContent.slice(0,80)}});console.log('     4 วัน',JSON.stringify(r));ck('ออโต้ผ่านไป 4 วันไวและไม่หิวหรือหมดแรง',r.n>=4&&r.s<44&&r.lo>10&&r.le>5,r);
r=await E(()=>({d:S.day,m:S.money,j:me().job?.id,ab:me().job?.abs,p:me().pays.length}));ck('ทำงานเอง ไม่ขาดงาน และได้ค่าแรง',r.j==o.j&&!r.ab&&r.p>=2,[o,r]);
await p.click('[data-dm="ax"]');ck('กดหยุดแล้วกลับมาความเร็วปกติ',await E(()=>spd==1&&!AUT()));
// ข้ามไปวันที่เลือกจากปฏิทิน
await p.click('#calb');for(const w of[320,390,768]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);ck('ปุ่มข้ามเวลาในปฏิทินพอดีจอ '+w,await E(()=>[...document.querySelectorAll('[data-sk]')].length==4&&[...document.querySelectorAll('[data-sk]')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth)));if(SH)await p.screenshot({path:SH+`/sk${w}.png`})}
await p.setViewportSize({width:320,height:568});const d1=await E(()=>S.day);await p.click('[data-sk]');await p.waitForTimeout(400);ck('จอ 320 ปุ่มออโต้ไม่ล้น',await E(()=>{const b=document.querySelector('[data-sp="4"]').getBoundingClientRect(),e=$('spA').getBoundingClientRect();return e.width>0&&e.left>=b.left-1&&e.right<=b.right+1}));if(SH)await p.screenshot({path:SH+'/au320.png'});await p.setViewportSize({width:390,height:844});
await p.waitForFunction('spd==1',{},{timeout:30000});ck('หยุดเองเช้าวันที่เลือก',await E(d=>S.day==d+1&&S.min>=360&&S.min<420,d1),await E(()=>[S.day,S.min]));
// หยุดเมื่อมีนัด และเมื่อสั่งเดิน
await E(()=>{const n=NPC.find(n=>moodOf(n)>=22);S.ap=[{c:me().id,n:n.id,d:S.day,m:S.min+300,at:'park',k:0}];autoGo()});await p.waitForFunction('spd==1',{},{timeout:15000});ck('มีนัดแล้วหยุดก่อนถึงเวลา',await E(()=>S.ap[0]&&S.min<S.ap[0].m),await E(()=>[S.min,S.ap]));
await E(()=>{S.ap=[];autoGo();walk(...LOCS.park.door)});ck('สั่งเดินแล้วหยุดออโต้',await E(()=>spd==1&&PL.path.length>0));
await E(()=>{PL.path=[];me().job.sh={d:S.day,sc:[],late:0,brk:0};autoGo()});ck('กำลังเข้างานจะยังไม่ข้ามเวลา',await E(()=>spd==1));await E(()=>{me().job.sh=null});
// หนึ่งปีเต็มแบบจำลอง: ไม่พัง เซฟยังใช้ได้ อายุเพิ่ม
r=await E(()=>{const a=me().age,d=S.day;S.apl=[];autoGo();while(S.day<d+DPY&&AUT()){advance(10,1);if(me().ed.gr)me().ed.gr=null;if(me().ed.need)me().ed.need='';S.ap=[]}const o={y:S.day-d,a:me().age-a,j:!!me().job,ab:me().job?.abs,m:S.money,ok:okSave(JSON.parse(JSON.stringify(S))),f:me().food,at:(q=>q.reduce((a,b)=>a+b,0)/q.length)(me().job?.att||[0])};autoStop();return o});console.log('     1 ปี',JSON.stringify(r));ck('ข้าม 1 ปี อายุเพิ่ม ยังมีงานทำ เซฟใช้ได้',r.y>=84&&r.a==1&&r.j&&r.ok&&r.f>10,r);
// เด็กนักเรียน
r=await E(()=>{const c=me();c.job=null;c.age=9;c.stage=1;delete c.ls;enroll(c,'wat');close_();const n=c.ed.at.length;autoGo();const d=S.day;while(S.day<d+7){advance(10,1);if(!AUT())autoGo()}autoStop();return{n:c.ed.at.length-n,z:c.ed.at.slice(n).filter(x=>!x).length}});ck('เด็กไปเรียนเองระหว่างข้ามเวลา',r.n>0&&!r.z,r);
await b.close();ck('ไม่มีข้อผิดพลาด',!er);console.log(bad?bad+' BAD':'ผ่านทั้งหมด');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
