// เซิร์ฟเวอร์ออนไลน์: บัญชี ซื้อซ้ำ เงิน สิทธิ์ แชต เพื่อน เซฟ  รัน: BASE=http://localhost:8799 node tests/online-server.js (เปิด npx wrangler dev --port 8799 --var DAY_MS:900 ไว้ก่อน)
const BASE=process.env.BASE||'http://localhost:8799';let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('BAD',n,x===undefined?'':JSON.stringify(x))}},Z=ms=>new Promise(r=>setTimeout(r,ms)),R=Math.random().toString(36).slice(2,6);
const api=async(p,b,h={})=>{const r=await fetch(BASE+p,b?{method:'POST',body:JSON.stringify(b),headers:h}:{headers:h});return{s:r.status,...await r.json().catch(()=>({}))}};
class C{constructor(n){this.n=n;this.log=[];this.w={}}
async join(){const r=await api('/api/join',{n:this.n});Object.assign(this,r);return r}
async open(){this.ws=new WebSocket(BASE.replace('http','ws')+'/ws');this.ws.onmessage=e=>{if(e.data=='q')return;const m=JSON.parse(e.data);this.log.push(m);if(m.t=='world')this.W=m;if(m.t=='soc')this.S=m;if(this.w[m.i]&&(m.t=='ok'||m.t=='no')){this.w[m.i](m);delete this.w[m.i]}};this.ws.onclose=e=>this.cl=e.code;await new Promise((r,j)=>{this.ws.onopen=r;this.ws.onerror=()=>j(Error('ws'))});this.tx({t:'hi',tok:this.tok});await this.til(()=>this.S);return this}
tx(o){this.ws.send(JSON.stringify(o))}async til(f,ms=4000){for(let i=0;i<ms/20;i++){if(f())return true;await Z(20)}return false}
op(op,a={},i=Math.random().toString(36).slice(2,12)+'aaa'){return new Promise(r=>{this.w[i]=r;this.tx({t:'op',i,op,a})})}
last(t){return this.log.filter(m=>m.t==t).at(-1)}}
(async()=>{
let r=await fetch(BASE+'/DREAM_LIFE.html');T('หน้าเกมเปิดได้',r.status==200&&(await r.text()).includes('DREAM LIFE'));for(const f of['server/worker.js','tests/online-server.js','package.json','.gitignore','wrangler.jsonc'])T('ไม่เปิดเผย '+f,(await fetch(BASE+'/'+f)).status==404);
r=await fetch(BASE+'/api/ping',{headers:{origin:'https://evil.example'}});T('โดเมนอื่นเรียกไม่ได้',r.status==403);
const a=new C('อะ'+R),b=new C('บี'+R),c=new C('ซี'+R);for(const x of[a,b,c]){await x.join();T('สร้างบัญชี',x.tok?.length>20,x.e)}T('ชื่อซ้ำไม่ได้',!!(await api('/api/join',{n:'อะ'+R})).e);T('ชื่อมีแท็กไม่ได้',!!(await api('/api/join',{n:'<b>x'})).e);T('รหัสผิดเข้าไม่ได้',!!(await api('/api/load',{tok:'x'.repeat(32)})).e);
await a.open();await b.open();await c.open();
// ทรัพย์สิน
r=await a.op('claim',{L:[{i:'sl1',b:{fp:'4x4',lv:2,c:'#ffffff',r:'#000000'}},{i:'h2'},{i:'zz'},{i:'a1'}],m:9e9});T('ย้ายทรัพย์สินครั้งแรก',r.r?.ok.join()=='sl1,h2'&&r.r.m==2e6,r);T('ย้ายซ้ำไม่ได้',(await a.op('claim',{L:[],m:9e9})).t=='no');
r=await b.op('claim',{L:[{i:'h2'},{i:'sl2'}],m:50000});T('บ้านที่มีเจ้าของได้เงินคืน',r.r?.bad[0]=='h2'&&r.r.ref==2800&&r.r.ok[0]=='sl2',r);await c.op('claim',{L:[],m:100000});
const Q=await Promise.all([a.op('buy',{id:'st1',m:2e6}),b.op('buy',{id:'st1',m:52800}),c.op('buy',{id:'st1',m:1e5})]);T('ซื้อพร้อมกันได้คนเดียว',Q.filter(q=>q.t=='ok').length==1,Q);
r=[await a.op('buy',{id:'ca1_12',m:2e6},'samekey001'),await a.op('buy',{id:'ca1_12',m:2e6},'samekey001')];T('ส่งคำสั่งซ้ำไม่หักเงินซ้ำ',r.every(q=>q.t=='ok')&&r[0].r.v==9000,r);
T('เงินปลอมซื้อไม่ได้',(await c.op('buy',{id:'lx3',m:9e12})).t=='no');T('ของที่ห้ามขายซื้อไม่ได้',(await a.op('buy',{id:'r1',m:9e6})).t=='no'&&(await a.op('buy',{id:'a1',m:9e6})).t=='no'&&(await a.op('buy',{id:'constructor',m:9e6})).t=='no');
T('บ้านที่มีครอบครัว บวก 25%',(await a.op('buy',{id:'sn2',m:2e6})).r?.v==8100);
for(const[o,x]of[['up',{id:'sl1',lv:3}],['sell',{id:'sl1'}],['acc',{id:'sl1',a:'a'}],['hs',{id:'sl1',d:{}}],['build',{id:'sl1',fp:'4x4',lv:1}],['drop',{id:'sl1'}],['inv',{u:a.u,id:'sl1'}]])T('คนอื่นแก้บ้านไม่ได้ '+o,(await b.op(o,{...x,m:5e4})).t=='no');
T('ข้ามระดับไม่ได้',(await a.op('up',{id:'sl1',lv:5,m:2e6})).t=='no');r=await a.op('up',{id:'sl1',lv:3,m:2e6});T('อัปเกรด',r.r?.v==12000&&r.r.z>Date.now(),r);T('อัปซ้อนไม่ได้',(await a.op('up',{id:'sl1',lv:4,m:2e6})).t=='no');
T('ก่อสร้างเสร็จเอง ทุกคนเห็น',await b.til(()=>b.log.some(m=>m.t=='pr'&&m.P?.i=='sl1'&&m.P.lv==3&&!m.P.cs),6000));
r=await b.op('build',{id:'sl2',fp:'6x5',lv:1,m:5e4});T('แบบบ้านใหญ่กว่าที่ดินไม่ได้',r.t=='no');r=await b.op('build',{id:'sl2',fp:'4x4',lv:1,c:'red',r:'#112233',m:5e4});T('สร้างบ้าน',r.r?.v==1200,r);
T('ขายบ้านที่อยู่ไม่ได้',(await a.op('home',{id:'sl1'})).t=='ok'&&(await a.op('sell',{id:'sl1'})).t=='no');r=await a.op('sell',{id:'ca1_12'});T('ขายได้ 80%',r.r?.v==7200,r);T('ขายแล้วว่างให้คนอื่น',(await c.op('buy',{id:'ca1_12',m:1e5})).t=='ok');
// ตำแหน่ง
a.tx({t:'me',look:{top:'tee_red',x:'<img>',__proto__:1},st:3,ad:1});b.tx({t:'me',look:{},st:3,ad:1});c.tx({t:'me',look:{},st:1,ad:0});a.tx({t:'mv',p:'town',x:20,y:20,path:[]});await Z(60);b.tx({t:'mv',p:'town',x:22,y:20,path:[[23,20]],s:4,d:'left'});T('เห็นคนอื่นเดิน',await a.til(()=>a.log.some(m=>m.t=='mv'&&m.u==b.u&&m.path.length==1)));T('คนที่เพิ่งมาเห็นคนที่อยู่ก่อน',await b.til(()=>b.last('near')?.L.some(q=>q.u==a.u)));
c.tx({t:'mv',p:'town',x:120,y:120,path:[]});await Z(120);T('คนไกลไม่ส่งมา',!a.log.some(m=>m.t=='mv'&&m.u==c.u));b.tx({t:'who',u:[a.u]});await b.til(()=>b.last('prof')?.L[0]?.u==a.u);T('หน้าตาถูกกรอง',b.last('prof').L[0].look.top=='tee_red'&&!b.last('prof').L[0].look.x,b.last('prof'));
// สิทธิ์เข้าบ้าน
T('บ้านเพื่อนเท่านั้น เข้าไม่ได้',(await b.op('house',{id:'sl1'})).t=='no');b.tx({t:'mv',p:'h:sl1',x:1,y:1});T('เดินเข้าเองก็ไม่ได้',await b.til(()=>b.last('kick')));
r=await b.op('freq',{u:a.u});T('ขอเป็นเพื่อน',r.t=='ok'&&await a.til(()=>a.S.rq.length==1));T('รับเองไม่ได้',(await b.op('facc',{u:a.u})).t=='no');T('รับเพื่อน',(await a.op('facc',{u:b.u})).t=='ok'&&await b.til(()=>b.S.fr.length==1));
await a.op('hs',{id:'sl1',d:{furn:['โซฟา'],dec:{i:[['sofa',1,1,0,1]]}},yd:[['bench',4,4]]});r=await b.op('house',{id:'sl1'});T('เพื่อนเข้าได้และเห็นของแต่ง',r.r?.d.dec.i.length==1&&r.r.P.n==a.n&&r.r.P.pp===undefined,r);b.tx({t:'mv',p:'h:sl1',x:1,y:1});await Z(80);b.log=[];await a.op('acc',{id:'sl1',a:'p'});T('ปิดบ้านแล้วแขกออก',await b.til(()=>b.last('kick')));T('คำเชิญเปิดประตูชั่วคราว',(await a.op('inv',{u:b.u,id:'sl1'})).t=='ok'&&(await b.op('house',{id:'sl1'})).t=='ok'&&!!b.last('inv'));
// แชต
b.tx({t:'mv',p:'town',x:21,y:20,path:[]});a.tx({t:'mv',p:'town',x:20,y:20,path:[]});await Z(80);r=await a.op('say',{m:'หวัดดี <script>',c:'near'});T('แชตใกล้ ๆ',r.t=='ok'&&await b.til(()=>b.last('say')?.m=='หวัดดี script')&&!c.last('say'),b.last('say'));T('พิมพ์รัวไม่ได้',(await a.op('say',{m:'อีกที',c:'near'})).t=='no');await Z(1600);T('ส่งลิงก์ไม่ได้',(await a.op('say',{m:'ไป www.x.com',c:'city'})).t=='no');await Z(1600);await a.op('say',{m:'ทั้งเมือง',c:'city'});T('แชตเมืองถึงทุกคน',await c.til(()=>c.last('say')?.c==1));
T('ข้อความถึงคนที่ไม่ใช่เพื่อนไม่ได้',(await c.op('dm',{u:a.u,m:'hi'})).t=='no');await a.op('dm',{u:b.u,m:'ไปเดินเล่นกัน'});T('ข้อความส่วนตัว',await b.til(()=>b.last('dm')?.m=='ไปเดินเล่นกัน')&&(await b.op('dms',{u:a.u})).r.L.length==1&&!c.last('dm'));
// ท่าทาง ความรัก งาน
await a.op('act',{u:b.u,k:'wave'});T('โบกมือ',await b.til(()=>b.last('do')?.k=='wave'));await a.op('act',{u:b.u,k:'hug'});await b.til(()=>b.last('ask'));T('กอดต้องรออีกฝ่าย',b.last('do').k=='wave');await b.op('ans',{i:b.last('ask').i,y:1});T('ตอบรับแล้วกอด',await a.til(()=>a.last('do')?.k=='hug'));T('ไกลกันทำท่าไม่ได้',(await a.op('act',{u:c.u,k:'wave'})).t=='no');
T('ยังไม่สนิทคบไม่ได้',(await a.op('act',{u:b.u,k:'date'})).t=='no');c.tx({t:'mv',p:'town',x:20,y:21,path:[]});await c.op('freq',{u:a.u});await a.op('facc',{u:c.u});r=await a.op('act',{u:c.u,k:'date'});T('ตัวละครไม่ถึง 18 คบไม่ได้',r.t=='no'&&/18/.test(r.e),r);T('งานแต่งต้องมีคู่',(await a.op('ev',{k:'wed',at:'park',n:'งานแต่ง'})).t=='no');
r=await a.op('ev',{k:'party',at:'sl1',n:'ปาร์ตี้บ้านใหม่',acc:'a'});T('ปาร์ตี้เปิดบ้านให้แขก',r.t=='ok'&&(await c.op('house',{id:'sl1'})).t=='ok'&&await c.til(()=>c.last('evs')?.L.length>=1),r);await a.op('evx');T('จบงานแล้วเข้าไม่ได้',(await c.op('acc',{id:'sl1',a:'a'})).t=='no');
// ร้านและทิป
await b.op('buy',{id:'us1',m:52800});await b.op('hs',{id:'us1',d:{},sh:{n:'ร้านบี',t:'cafe'}});r=await c.op('tip',{id:'us1',v:90,m:1e5});T('อุดหนุนร้าน เงินถึงเจ้าของ',r.r?.v==90&&await b.til(()=>b.last('pay')?.v==90),r);T('อุดหนุนร้านตัวเองไม่ได้',(await b.op('tip',{id:'us1',v:90})).t=='no');
// บล็อก รายงาน
await a.op('blk',{u:c.u});T('บล็อกแล้วติดต่อไม่ได้',(await c.op('act',{u:a.u,k:'wave'})).t=='no'&&(await c.op('find',{n:a.n})).t=='no');T('รายงานได้',(await a.op('rep',{u:c.u,w:'chat'})).t=='ok');
// เซฟ
const sv=JSON.stringify({family:[{name:'ก'}],money:123456,x:'y'.repeat(200000)});r=await api('/api/save',{tok:a.tok,sid:a.W.sid,rev:0,save:sv});T('บันทึกขึ้นเซิร์ฟเวอร์',r.rev==1,r);T('เซฟเก่าทับไม่ได้',!!(await api('/api/save',{tok:a.tok,sid:a.W.sid,rev:0,save:sv})).e);T('โหลดกลับตรงกัน',(await api('/api/load',{tok:a.tok})).save==sv);
const a2=new C(a.n);a2.tok=a.tok;a2.u=a.u;await a2.open();T('เปิดได้เครื่องเดียว',await a.til(()=>a.cl==4001),a.cl);T('เครื่องเก่าบันทึกไม่ได้',!!(await api('/api/save',{tok:a.tok,sid:a.W.sid,rev:1,save:sv})).e);T('เข้าใหม่ได้บ้านครบ',a2.W.P.filter(q=>q.u==a.u).length>=3&&a2.W.P.find(q=>q.i=='sl1').lv==3&&a2.W.cl==1);
c.log=[];b.ws.close();T('ออกแล้วหายจากเมือง บ้านยังอยู่',await c.til(()=>c.log.some(m=>m.t=='out'&&m.u==b.u))&&!c.log.some(m=>m.t=='pr'&&m.x));
T('รายงานดูได้เฉพาะผู้ดูแล',(await fetch(BASE+'/api/admin')).status==404);await a2.op('bye',{y:'ลบบัญชี'});T('ลบบัญชีคืนทรัพย์สิน',await c.til(()=>c.log.some(m=>m.t=='pr'&&m.i=='sl1'&&m.x)));for(const x of[b,c]){if(x==b){x.S=null;await x.open()}await x.op('bye',{y:'ลบบัญชี'})}
console.log(`online-server ${ok} ผ่าน ${bad} ไม่ผ่าน`);process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
