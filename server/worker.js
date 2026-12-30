// DREAM LIFE ONLINE — เซิร์ฟเวอร์เมืองเดียวบน Cloudflare Workers + Durable Object (SQLite)
// ทุกคนอยู่ในเมืองเดียวกัน ไม่มีห้องหรือรายชื่อเซิร์ฟเวอร์ให้เลือก
import { DurableObject } from 'cloudflare:workers';
import CAT from './catalog.json';

// ---- ตัวเลขชุดเดียวกับในเกม (tests/online.js เทียบให้ทุกครั้งว่าตรงกัน)
const BLDP = [0, 1500, 5500, 19000, 78000, 270000], UPGP = [0, 0, 4800, 15000, 64000, 205000];
const BDAY = [0, 1, 1, 2, 3, 4], UDAY = [0, 0, 1, 1, 2, 3], DAY_MS = 180000, CLK_R = 2.4; // CLK_R = นาทีในเกมต่อ 1 วินาทีจริง (1 รอบวัน = 1 สัปดาห์ในเกม = 10 นาทีจริง)
const HFP = { '4x4': [4, 4], '3x5': [3, 5], '6x5': [6, 5], '7x6': [7, 6] };
const r100 = x => Math.round(x / 100) * 100, fpK = (w, d) => w * d >= 42 ? 1.3 : w * d >= 30 ? 1 : .8;
const bldC = (f, l) => r100(BLDP[l] * fpK(...f)), upC = (f, l) => r100(UPGP[l] * fpK(...f));
const IMPORT_CAP = 2e6, SAVE_MAX = 1500000, SAY_MAX = 160;
const LOC_RE = /^[a-z]{2,8}$/, PLACE_RE = /^(town|[a-z]{2,8}|h:[a-z0-9_]{2,8})$/;
const UNIT = /^r\d+$/, INT = Number.isInteger, own = (o, k) => Object.hasOwn(o, k);

class No extends Error {}
const no = m => { throw new No(m); };

// ---- คำต้องห้าม ลิงก์ และเบอร์โทรในแชต
const BAD = /(ควย|เหี้ย|สัส|เย็ด|หี(?![บนดมต่้])|แตด|กะหรี่|อีดอก|fuck|shit|bitch|nigg|porn|เซ็กส์|sex)/gi;
const LINK = /(https?:|www\.|\.(com|net|org|me|gg|io|co|in\.th)\b|line\s*id|ไอดีไลน์|\b(?:\d[\s.-]?){9,12}\b)/i;
export function clean(s) {
  s = String(s ?? '').replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, SAY_MAX);
  if (!s) no('พิมพ์ข้อความก่อน');
  if (LINK.test(s)) no('เพื่อความปลอดภัย ส่งลิงก์ ไอดี หรือเบอร์โทรไม่ได้');
  return s.replace(BAD, m => '♥'.repeat(Math.min(4, m.length)));
}
function okName(s) {
  s = String(s ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{M}\p{N} _.-]{2,14}$/u.test(s)) no('ชื่อใช้ตัวอักษรหรือตัวเลข 2–14 ตัว');
  if (s.search(BAD) >= 0) no('ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น');
  return s;
}
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const col = c => typeof c == 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#ffe3a0';
// หน้าตาตัวละคร: รับเฉพาะคีย์และค่าสั้น ๆ
function okLook(L) {
  if (!L || typeof L != 'object') return {};
  const o = {};
  for (const k of Object.keys(L).slice(0, 40)) if (/^\w{1,16}$/.test(k) && (typeof L[k] == 'string' && /^[\w#.-]{0,40}$/.test(L[k]) || typeof L[k] == 'number')) o[k] = L[k];
  return o;
}

export class City extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql; this.day = +env.DAY_MS || DAY_MS; this.cr = +env.CLK_R || CLK_R; this.rl = new Map(); this.asks = new Map(); this.chat = []; this.joins = new Map();
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`
CREATE TABLE IF NOT EXISTS users(u INTEGER PRIMARY KEY,th TEXT UNIQUE,n TEXT UNIQUE COLLATE NOCASE,look TEXT,st INTEGER,ad INTEGER,vm REAL,vt INTEGER,pend REAL DEFAULT 0,home TEXT,save TEXT,rev INTEGER DEFAULT 0,pr TEXT,mute INTEGER DEFAULT 0,cl INTEGER DEFAULT 0,seen INTEGER,made INTEGER);
CREATE TABLE IF NOT EXISTS props(i TEXT PRIMARY KEY,u INTEGER NOT NULL,b TEXT,lv INTEGER,acc TEXT DEFAULT 'f',cs TEXT,yd TEXT,d TEXT,sh TEXT,pp REAL,rm TEXT);
CREATE INDEX IF NOT EXISTS pu ON props(u);
CREATE TABLE IF NOT EXISTS ops(u INTEGER,i TEXT,r TEXT,ts INTEGER,PRIMARY KEY(u,i));
CREATE TABLE IF NOT EXISTS rel(a INTEGER,b INTEGER,k TEXT,s INTEGER DEFAULT 0,l REAL DEFAULT 0,day INTEGER DEFAULT 0,dp REAL DEFAULT 0,PRIMARY KEY(a,b));
CREATE TABLE IF NOT EXISTS blocks(a INTEGER,b INTEGER,PRIMARY KEY(a,b));
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY,a INTEGER,b INTEGER,why TEXT,ctx TEXT,ts INTEGER);
CREATE TABLE IF NOT EXISTS dms(id INTEGER PRIMARY KEY,a INTEGER,b INTEGER,t TEXT,ts INTEGER,rd INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS pass(i TEXT,u INTEGER,z INTEGER,PRIMARY KEY(i,u));
CREATE TABLE IF NOT EXISTS tips(a INTEGER,i TEXT,day INTEGER,n INTEGER,PRIMARY KEY(a,i,day));
CREATE TABLE IF NOT EXISTS evs(id INTEGER PRIMARY KEY,u INTEGER,k TEXT,at TEXT,n TEXT,acc TEXT,a INTEGER,z INTEGER);
CREATE TABLE IF NOT EXISTS clk(id INTEGER PRIMARY KEY CHECK(id=1),g REAL,t INTEGER,s INTEGER,w INTEGER);`);
      this.sql.exec('INSERT OR IGNORE INTO clk VALUES(1,420,0,0,?)', 1 + Math.random() * 1e6 | 0);
      // ถ้าเซิร์ฟเวอร์ดับตอนนาฬิกาเดินอยู่ ให้เดินต่อจากครั้งล่าสุดที่บันทึกไว้
      const c = this.one('SELECT * FROM clk'); if (c.t && !this.ctx.getWebSockets().length) this.sql.exec('UPDATE clk SET g=?,t=0', c.g + Math.max(0, c.s - c.t) / 1000 * this.cr);
    });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
  }
  // นาฬิกาเมือง: g นาทีในเกมสะสม ณ เวลาจริง t (t=0 คือหยุด) เดินเฉพาะตอนมีคนอยู่ในเมือง
  now() { const c = this.one('SELECT * FROM clk'); return c.t ? c.g + (Date.now() - c.t) / 1000 * this.cr : c.g; }
  tickOn(on) { const c = this.one('SELECT * FROM clk'), t = Date.now(); if (on && !c.t) this.sql.exec('UPDATE clk SET t=?,s=?', t, t); else if (!on && c.t) this.sql.exec('UPDATE clk SET g=?,t=0', this.now()); else if (c.t) this.sql.exec('UPDATE clk SET s=?', t); }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  at(ws) { return ws.deserializeAttachment() || {}; }
  put(ws, a) { ws.serializeAttachment(a); }
  *socks() { for (const ws of this.ctx.getWebSockets()) { const a = this.at(ws); if (a.u && !a.off) yield [ws, a]; } }
  sockOf(u) { for (const [w, a] of this.socks()) if (a.u == u) return [w, a]; }
  send(ws, o) { try { ws.send(typeof o == 'string' ? o : JSON.stringify(o)); } catch { /* ซ็อกเก็ตปิดไปแล้ว */ } }
  toU(u, o) { const q = this.sockOf(u); if (q) this.send(q[0], o); return !!q; }
  cast(o, f) { const s = JSON.stringify(o); for (const [w, a] of this.socks()) if (!f || f(a)) this.send(w, s); }
  blocked(a, b) { return !!this.one('SELECT 1 FROM blocks WHERE a=? AND b=? OR a=? AND b=?', a, b, b, a); }
  fr(a, b) { const r = this.one('SELECT * FROM rel WHERE a=? AND b=?', Math.min(a, b), Math.max(a, b)); return r?.k == 'f' ? r : null; }
  prO(u) { try { return { loc: 'f', rq: 1, inv: 1, ...JSON.parse(this.one('SELECT pr FROM users WHERE u=?', u)?.pr || '{}') }; } catch { return { loc: 'f', rq: 1, inv: 1 }; } }

  // ================= HTTP
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname;
    try {
      if (p == '/ws') {
        if (req.headers.get('upgrade') != 'websocket') return json({ e: 'ต้องเชื่อมแบบ WebSocket' }, 426);
        if (this.ctx.getWebSockets().length > 300) return json({ e: 'เมืองเต็ม ลองใหม่อีกครั้ง' }, 503);
        const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s); this.put(s, { t0: Date.now() });
        if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + 45000);
        return new Response(null, { status: 101, webSocket: c });
      }
      if (p == '/api/ping') return json({ ok: 1, on: [...this.socks()].length, all: this.one('SELECT COUNT(*) n FROM users').n });
      if (p == '/api/admin') return this.admin(req, url);
      if (req.method != 'POST') return json({ e: 'ไม่พบ' }, 404);
      const raw = await req.text(); if (raw.length > SAVE_MAX + 5000) no('เซฟใหญ่เกินไป');
      let b; try { b = JSON.parse(raw); } catch { no('ข้อมูลไม่ถูกต้อง'); }
      if (p == '/api/join') return json(await this.join(b, req.headers.get('cf-connecting-ip') || 'x'));
      const me = await this.auth(b.tok);
      if (p == '/api/load') return json({ rev: me.rev, save: me.save, n: me.n, u: me.u });
      if (p == '/api/save') return json(this.save(me, b));
      return json({ e: 'ไม่พบ' }, 404);
    } catch (e) { if (e instanceof No) return json({ e: e.message }, 400); console.error(e); return json({ e: 'เซิร์ฟเวอร์ขัดข้อง ลองใหม่อีกครั้ง' }, 500); }
  }
  async auth(tok) { if (typeof tok != 'string' || tok.length < 20 || tok.length > 80) no('รหัสบัญชีไม่ถูกต้อง'); return this.one('SELECT * FROM users WHERE th=?', await hash(tok)) || no('ไม่พบบัญชีนี้'); }
  async join(b, ip) {
    const n = okName(b.n), t = Date.now(), q = (this.joins.get(ip) || []).filter(x => t - x < 36e5); if (q.length >= 8) no('สร้างบัญชีถี่เกินไป ลองใหม่ในอีก 1 ชั่วโมง');
    if (this.one('SELECT 1 FROM users WHERE n=?', n)) no('มีคนใช้ชื่อนี้แล้ว ลองชื่ออื่น');
    const tok = rnd(32), th = await hash(tok);
    if (this.one('SELECT 1 FROM users WHERE n=?', n)) no('มีคนใช้ชื่อนี้แล้ว ลองชื่ออื่น');
    this.sql.exec('INSERT INTO users(th,n,look,st,ad,vm,vt,home,pr,seen,made) VALUES(?,?,?,?,?,?,?,?,?,?,?)', th, n, '{}', 3, 0, 0, t, 'a1', '{}', t, t);
    this.joins.set(ip, [...q, t]); return { tok, u: this.one('SELECT u FROM users WHERE th=?', th).u, n };
  }
  // เงินที่เซิร์ฟเวอร์ยืนยัน: เพิ่มได้ตามอัตรารายได้ที่เป็นไปได้ ใช้ตรวจตอนซื้อทรัพย์สิน
  verify(me, m) {
    const t = Date.now(); if (!Number.isFinite(m) || m < 0) return me.vm; const min = Math.min(1440, (t - me.vt) / 60000), cap = me.vm + 3000 + min * (90000 + me.vm * .04);
    me.vm = Math.round(Math.min(m, cap)); me.vt = t; this.sql.exec('UPDATE users SET vm=?,vt=? WHERE u=?', me.vm, t, me.u); return me.vm;
  }
  save(me, b) {
    const q = this.sockOf(me.u); if (!q || q[1].sid !== b.sid) no('เล่นอยู่บนเครื่องอื่น');
    if (typeof b.save != 'string' || b.save.length < 20 || b.save.length > SAVE_MAX) no('เซฟไม่ถูกต้อง');
    let s; try { s = JSON.parse(b.save); } catch { no('เซฟไม่ถูกต้อง'); }
    if (!Array.isArray(s.family) || !Number.isFinite(s.money)) no('เซฟไม่ถูกต้อง');
    if (b.rev !== me.rev) no('มีเซฟใหม่กว่าอยู่บนเซิร์ฟเวอร์');
    if (me.cl) this.verify(me, s.money);
    this.sql.exec('UPDATE users SET save=?,rev=rev+1,seen=? WHERE u=?', b.save, Date.now(), me.u); return { rev: me.rev + 1 };
  }
  admin(req, url) {
    const k = this.env.ADMIN_KEY; if (!k || req.headers.get('x-admin-key') !== k) return json({ e: 'ไม่พบ' }, 404);
    const u = +url.searchParams.get('mute'); if (u) { const h = Math.min(8760, +url.searchParams.get('h') || 24); this.sql.exec('UPDATE users SET mute=? WHERE u=?', Date.now() + h * 36e5, u); }
    return json({ reports: this.all('SELECT r.*,x.n who,y.n target FROM reports r JOIN users x ON x.u=r.a JOIN users y ON y.u=r.b ORDER BY r.id DESC LIMIT 200') });
  }

  // ================= WebSocket
  async webSocketMessage(ws, raw) {
    if (typeof raw != 'string' || raw.length > 40000) return ws.close(1009, 'ใหญ่เกินไป');
    if (raw == 'p') return this.send(ws, 'q');
    const t = Date.now(), r = this.rl.get(ws) || { n: 40, t }; r.n = Math.min(40, r.n + (t - r.t) / 1000 * 12); r.t = t; this.rl.set(ws, r); if (r.n < 1) { r.bad = (r.bad || 0) + 1; if (r.bad > 200) ws.close(4008, 'ส่งถี่เกินไป'); return; } r.n--;
    let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m != 'object') return;
    const a = this.at(ws);
    try {
      if (m.t == 'hi') return await this.hi(ws, m);
      if (!a.u || a.off) return ws.close(4003, 'ยังไม่ได้เข้าสู่ระบบ');
      if (m.t == 'clk') return this.send(ws, { t: 'clk', g: this.now(), r: this.cr });
      if (m.t == 'mv') return this.move(ws, a, m);
      if (m.t == 'who') return this.send(ws, { t: 'prof', L: (Array.isArray(m.u) ? m.u : []).filter(INT).slice(0, 40).map(u => this.prof(u)).filter(Boolean) });
      if (m.t == 'me') return this.setMe(ws, a, m);
      if (m.t == 'op') {
        const i = String(m.i || ''); if (!/^\w{6,24}$/.test(i)) return; const old = this.one('SELECT r FROM ops WHERE u=? AND i=?', a.u, i); if (old) return this.send(ws, { t: 'ok', i, r: JSON.parse(old.r) });
        try {
          const f = own(OPS, m.op) && OPS[m.op]; if (!f) no('ไม่รู้จักคำสั่งนี้');
          const R = this.ctx.storage.transactionSync(() => { const R = f.call(this, a.u, m.a && typeof m.a == 'object' ? m.a : {}, ws, a) || {}; if (MONEY.has(m.op)) this.sql.exec('INSERT INTO ops VALUES(?,?,?,?)', a.u, i, JSON.stringify(R), t); return R; });
          this.send(ws, { t: 'ok', i, r: R }); if (R.z) await this.wake(R.z);
        } catch (e) { if (!(e instanceof No)) throw e; this.send(ws, { t: 'no', i, e: e.message }); }
      }
    } catch (e) { if (e instanceof No) this.send(ws, { t: 'err', e: e.message }); else { console.error(e); this.send(ws, { t: 'err', e: 'เซิร์ฟเวอร์ขัดข้อง ลองใหม่อีกครั้ง' }); } }
  }
  async wake(z) { const c = await this.ctx.storage.getAlarm(); if (!c || z < c) await this.ctx.storage.setAlarm(Math.max(Date.now() + 500, z + 300)); }
  async hi(ws, m) {
    const me = await this.auth(m.tok), sid = rnd(12), o = this.sockOf(me.u);
    if (o && o[0] != ws) { this.put(o[0], { ...o[1], off: 1 }); this.send(o[0], { t: 'bye', e: 'บัญชีนี้เปิดอยู่บนเครื่องอื่นแล้ว' }); o[0].close(4001, 'เครื่องอื่น'); this.cast({ t: 'out', u: me.u }, a => a.u != me.u); }
    const a = { u: me.u, n: me.n, sid, p: '', f: 1, x: 0, y: 0, d: 'down', path: [], s: 4, t: Date.now(), v: 1 }; this.put(ws, a); this.sql.exec('UPDATE users SET seen=? WHERE u=?', Date.now(), me.u); this.done(); this.tickOn(1);
    this.send(ws, { t: 'world', now: Date.now(), g: this.now(), r: this.cr, w: this.one('SELECT w FROM clk').w, sid, u: me.u, n: me.n, rev: me.rev, cl: me.cl, vm: me.vm, pr: this.prO(me.u), mute: me.mute, P: this.all('SELECT p.*,u.n FROM props p JOIN users u ON u.u=p.u').map(q => this.pub(q, me.u)), chat: this.chat, evs: this.evL(me.u) });
    this.soc(me.u); this.tellFr(me.u); this.count(); this.pay(me.u);
  }
  count() { const n = [...this.socks()].length; this.tickOn(n); this.cast({ t: 'n', n }); }
  gone(ws) { const a = this.at(ws); this.rl.delete(ws); if (!a.u || a.off) return; this.put(ws, { ...a, off: 1 }); this.sql.exec('UPDATE users SET seen=? WHERE u=?', Date.now(), a.u); this.cast({ t: 'out', u: a.u }); this.tellFr(a.u); this.count(); }
  async webSocketClose(ws, c) { this.gone(ws); try { ws.close(c == 1005 || c == 1006 ? 1000 : c); } catch { /* ปิดแล้ว */ } }
  async webSocketError(ws) { this.gone(ws); }
  async alarm() {
    const t = Date.now(); let nx = 0;
    for (const ws of this.ctx.getWebSockets()) { const a = this.at(ws), l = Math.max(this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0, a.t || 0, a.t0 || 0); if (t - l > 80000 || !a.u && t - (a.t0 || 0) > 20000) { this.gone(ws); try { ws.close(4000, 'ขาดการติดต่อ'); } catch { /* ปิดแล้ว */ } } else nx = t + 45000; }
    this.tickOn([...this.socks()].length); this.done(); this.sql.exec('DELETE FROM pass WHERE z<?', t); this.sql.exec('DELETE FROM ops WHERE ts<?', t - 864e5); this.sql.exec('DELETE FROM dms WHERE ts<?', t - 30 * 864e5); const e = this.all('SELECT id FROM evs WHERE z<?', t); if (e.length) { this.sql.exec('DELETE FROM evs WHERE z<?', t); this.evAll(); }
    for (const q of this.all('SELECT cs FROM props WHERE cs IS NOT NULL')) { const z = JSON.parse(q.cs).z + 300; nx = nx ? Math.min(nx, z) : z; } if (nx) await this.ctx.storage.setAlarm(Math.max(t + 500, nx));
  }

  // ================= ตำแหน่งและการเดิน
  prof(u) { const r = this.one('SELECT u,n,look,st,ad FROM users WHERE u=?', u); return r && { u: r.u, n: r.n, look: JSON.parse(r.look || '{}'), st: r.st, ad: r.ad }; }
  setMe(ws, a, m) { const st = INT(m.st) && m.st >= 0 && m.st < 5 ? m.st : 3; this.sql.exec('UPDATE users SET look=?,st=?,ad=? WHERE u=?', JSON.stringify(okLook(m.look)), st, m.ad ? 1 : 0, a.u); this.cast({ t: 'prof', L: [this.prof(a.u)] }, q => q.u != a.u); }
  pos(a) { return { u: a.u, n: a.n, p: a.p, f: a.f, x: a.x, y: a.y, d: a.d, path: a.path, s: a.s, ago: Date.now() - a.t, ps: a.ps }; }
  canIn(u, i) {
    if (!own(CAT, i) && !UNIT.test(i)) return false; const r = this.one('SELECT u,acc FROM props WHERE i=?', i); if (!r) return i == 'r' + u; if (r.u == u) return true; if (this.blocked(u, r.u)) return false; if (r.acc == 'a') return true;
    if (this.one('SELECT 1 FROM pass WHERE i=? AND u=? AND z>?', i, u, Date.now())) return true; const F = this.fr(u, r.u); if (F && r.acc == 'f' || F?.s == 2) return true;
    return this.all('SELECT * FROM evs WHERE at=? AND z>?', i, Date.now()).some(e => e.acc == 'a' || F);
  }
  move(ws, a, m) {
    const p = String(m.p || 'town'); if (!PLACE_RE.test(p)) return; const f = INT(m.f) && m.f > 0 && m.f < 5 ? m.f : 1, c = v => Math.max(-2, Math.min(134, +v || 0)), x = c(m.x), y = c(m.y);
    if (p[1] == ':' && p != a.p && !this.canIn(a.u, p.slice(2))) return this.send(ws, { t: 'kick', e: 'เจ้าของบ้านยังไม่เปิดให้เข้า' });
    const b = { ...a, p, f, x, y, d: ['up', 'down', 'left', 'right'].includes(m.d) ? m.d : 'down', s: Math.max(1, Math.min(16, +m.s || 4)), path: (Array.isArray(m.path) ? m.path : []).slice(0, 48).filter(Array.isArray).map(q => [c(q[0]), c(q[1])]), ps: typeof m.ps == 'string' && /^\w{1,10}$/.test(m.ps) ? m.ps : undefined, t: Date.now() };
    const mvd = a.p != p, R = 46, near = q => p != 'town' || Math.hypot(q.x - x, q.y - y) < R || a.p == p && Math.hypot(q.x - a.x, q.y - a.y) < R;
    if (mvd || p == 'town' && Math.hypot((a.cx ?? -99) - x, (a.cy ?? -99) - y) > 12) { b.cx = x; b.cy = y; const L = []; for (const [, q] of this.socks()) if (q.u != a.u && q.p == p && near(q) && !this.blocked(a.u, q.u)) L.push(this.pos(q)); this.send(ws, { t: 'near', p, L }); }
    this.put(ws, b); if (mvd && a.p) this.cast({ t: 'out', u: a.u, p: a.p }, q => q.u != a.u && q.p == a.p);
    const s = JSON.stringify({ t: 'mv', ...this.pos(b) }); for (const [w, q] of this.socks()) if (q.u != a.u && q.p == p && near(q) && !this.blocked(a.u, q.u)) this.send(w, s);
    if (mvd) this.tellFr(a.u);
  }

  // ================= เพื่อน
  soc(u) {
    const L = this.all("SELECT * FROM rel WHERE a=? OR b=?", u, u), fr = [], rq = [], out = [];
    for (const r of L) { const o = r.a == u ? r.b : r.a, q = this.one('SELECT n,seen,ad FROM users WHERE u=?', o); if (!q) continue; if (r.k == 'f') { const s = this.sockOf(o), pr = this.prO(o); fr.push({ u: o, n: q.n, ad: q.ad, on: !!s, p: s && pr.loc != 'n' ? s[1].p : undefined, seen: q.seen, s: r.s, l: Math.round(r.l), un: this.one('SELECT COUNT(*) n FROM dms WHERE a=? AND b=? AND rd=0', o, u).n }); } else (r.k == 'r' + o ? rq : out).push({ u: o, n: q.n }); }
    this.toU(u, { t: 'soc', fr, rq, out, bl: this.all('SELECT b.b u,u.n FROM blocks b JOIN users u ON u.u=b.b WHERE b.a=?', u) });
  }
  tellFr(u) { for (const r of this.all("SELECT a,b FROM rel WHERE k='f' AND (a=? OR b=?)", u, u)) { const o = r.a == u ? r.b : r.a; if (this.sockOf(o)) this.soc(o); } }
  love(a, b, n) { const F = this.fr(a, b); if (!F) return; const d = Math.floor(Date.now() / 864e5), dp = F.day == d ? F.dp : 0, v = Math.max(0, Math.min(n, 25 - dp)); this.sql.exec('UPDATE rel SET l=MIN(100,l+?),day=?,dp=? WHERE a=? AND b=?', v, d, dp + v, F.a, F.b); }
  partner(u) { return this.one("SELECT * FROM rel WHERE s>0 AND (a=? OR b=?)", u, u); }

  // ================= ทรัพย์สิน
  pub(q, u) { const o = { i: q.i, u: q.u, n: q.n, b: q.b ? JSON.parse(q.b) : undefined, lv: q.lv || undefined, cs: q.cs ? JSON.parse(q.cs) : undefined, yd: q.yd ? JSON.parse(q.yd) : undefined, sh: q.sh ? JSON.parse(q.sh) : undefined, rm: q.rm || undefined }; if (q.u == u) { o.acc = q.acc; o.pp = q.pp; } return o; }
  castP(i) { const q = this.one('SELECT p.*,u.n FROM props p JOIN users u ON u.u=p.u WHERE p.i=?', i); if (!q) return this.cast({ t: 'pr', i, x: 1 }); for (const [w, a] of this.socks()) this.send(w, { t: 'pr', P: this.pub(q, a.u) }); }
  mine(u, i) { const q = typeof i == 'string' && (own(CAT, i) || i == 'r' + u) && this.one('SELECT * FROM props WHERE i=? AND u=?', i, u); return q || no('ไม่ใช่ทรัพย์สินของคุณ'); }
  // ขนาดฐานและระดับปัจจุบัน
  inf(q) { const C = CAT[q.i] || {}, b = q.b && JSON.parse(q.b), f = b ? b.fp : C.fp, bl = b ? b.lv : C.lv; return { f, bl, lv: q.lv || bl, b }; }
  debit(u, v, m) { const me = this.one('SELECT * FROM users WHERE u=?', u); this.verify(me, m); if (me.vm < v) no('เงินที่เซิร์ฟเวอร์ยืนยันแล้วมี ฿' + me.vm.toLocaleString() + ' ยังไม่พอ รอสักครู่แล้วลองใหม่'); this.sql.exec('UPDATE users SET vm=vm-? WHERE u=?', v, u); return v; }
  done(i) { const t = Date.now(); for (const q of i ? this.all('SELECT * FROM props WHERE i=? AND cs IS NOT NULL', i) : this.all('SELECT * FROM props WHERE cs IS NOT NULL')) { const c = JSON.parse(q.cs); if (c.z > t) continue; const b = q.b && JSON.parse(q.b); if (c.k == 'n') this.sql.exec('UPDATE props SET b=?,lv=NULL,cs=NULL WHERE i=?', JSON.stringify({ fp: c.fp, lv: c.lv, c: c.c, r: c.r }), q.i); else if (c.k == 'u') this.sql.exec('UPDATE props SET lv=?,cs=NULL WHERE i=?', c.lv, q.i); else this.sql.exec('UPDATE props SET b=?,lv=NULL,cs=NULL WHERE i=?', JSON.stringify({ ...b, fp: c.fp, lv: c.lv }), q.i); this.castP(q.i); } }
  kick(i) { for (const [w, a] of this.socks()) if (a.p == 'h:' + i && !this.canIn(a.u, i)) this.send(w, { t: 'kick', e: 'เจ้าของบ้านปิดบ้านแล้ว' }); }
  pay(u) { const r = this.one('SELECT pend FROM users WHERE u=?', u); if (r?.pend > 0 && this.sockOf(u)) { this.sql.exec('UPDATE users SET pend=0,vm=vm+? WHERE u=?', r.pend, u); this.toU(u, { t: 'pay', v: r.pend }); } }

  // ================= กิจกรรม
  evL(u) { return this.all('SELECT e.*,u.n host FROM evs e JOIN users u ON u.u=e.u WHERE e.z>?', Date.now()).filter(e => e.u == u || !this.blocked(u, e.u) && (e.acc == 'a' || this.fr(u, e.u))); }
  evAll() { for (const [w, a] of this.socks()) this.send(w, { t: 'evs', L: this.evL(a.u) }); }
  tgt(u, o) { if (!INT(o) || o == u || !this.one('SELECT 1 FROM users WHERE u=?', o)) no('ไม่พบผู้เล่น'); if (this.blocked(u, o)) no('ติดต่อผู้เล่นคนนี้ไม่ได้'); return o; }
  notMute(u) { const m = this.one('SELECT mute FROM users WHERE u=?', u).mute; if (m > Date.now()) no('ถูกพักการแชตอีก ' + Math.ceil((m - Date.now()) / 6e4) + ' นาที'); }
}
const MONEY = new Set(['buy', 'sell', 'build', 'up', 'exp', 'claim', 'tip', 'drop']);
const ASK = { hug: 4, dance: 5, eat: 4, sit: 3, photo: 4, walk: 5, five: 2, date: 0, marry: 0 }, SOLO = ['greet', 'wave', 'cheer'], EVK = ['party', 'bday', 'wed', 'meet'];

// ---- คำสั่งจากผู้เล่น: u = ผู้สั่ง, a = พารามิเตอร์ ทุกอย่างตรวจฝั่งนี้ก่อนเสมอ
export const OPS = {
  // ย้ายทรัพย์สินจากตัวละครที่คัดลอกมา ทำได้ครั้งเดียวต่อบัญชี หลังที่มีเจ้าของแล้วจะได้เงินคืนแทน
  claim(u, a) {
    const me = this.one('SELECT * FROM users WHERE u=?', u); if (me.cl) no('ย้ายทรัพย์สินไปแล้ว'); const ok = [], bad = []; let ref = 0;
    for (const q of (Array.isArray(a.L) ? a.L : []).slice(0, 30)) { const i = q?.i, C = typeof i == 'string' && own(CAT, i) && CAT[i]; if (!C || !C.p) continue; const lv = INT(q.lv) && q.lv > 0 && q.lv < 6 ? q.lv : null, b = C.k == 'land' && q.b && okFp(C, q.b.fp) && INT(q.b.lv) && q.b.lv > 0 && q.b.lv < 6 ? { fp: q.b.fp, lv: q.b.lv, c: col(q.b.c), r: col(q.b.r) } : null; const row = { i, b: b && JSON.stringify(b), lv }; if (this.one('SELECT 1 FROM props WHERE i=?', i)) { bad.push(i); ref += valOf(row); continue; } this.sql.exec('INSERT INTO props(i,u,b,lv,pp) VALUES(?,?,?,?,?)', i, u, row.b, C.k == 'house' || b ? lv : null, C.p); ok.push(i); }
    const m = Math.min(IMPORT_CAP, Math.max(0, Math.round((+a.m || 0) + ref))); this.sql.exec('UPDATE users SET cl=1,vm=?,vt=? WHERE u=?', m, Date.now(), u); for (const i of ok) this.castP(i); return { ok, bad, ref, m };
  },
  buy(u, a) {
    const C = typeof a.id == 'string' && own(CAT, a.id) && CAT[a.id]; if (!C?.p) no('ซื้อที่นี่ไม่ได้'); const q = this.one('SELECT p.u,u.n FROM props p JOIN users u ON u.u=p.u WHERE p.i=?', a.id); if (q) no(q.u == u ? 'เป็นของคุณอยู่แล้ว' : q.n + ' ซื้อไปก่อนแล้ว');
    if (this.one('SELECT COUNT(*) n FROM props WHERE u=?', u).n >= 40) no('ถือทรัพย์สินได้สูงสุด 40 แห่ง'); const v = this.debit(u, r100(C.p * (C.npc ? 1.25 : 1)), a.m); this.sql.exec('INSERT INTO props(i,u,pp) VALUES(?,?,?)', a.id, u, v); this.castP(a.id); return { v };
  },
  sell(u, a) { this.done(a.id); const q = this.mine(u, a.id); if (!own(CAT, a.id)) no('ห้องเช่าขายไม่ได้'); if (q.cs) no('รอก่อสร้างเสร็จก่อน'); if (this.one('SELECT home FROM users WHERE u=?', u).home == a.id) no('ย้ายไปอยู่บ้านอื่นก่อน'); const v = Math.round(valOf(q) * .8 / 10) * 10; this.sql.exec('DELETE FROM props WHERE i=?', a.id); this.sql.exec('DELETE FROM pass WHERE i=?', a.id); this.sql.exec('UPDATE users SET vm=vm+? WHERE u=?', v, u); this.castP(a.id); this.kick(a.id); return { v }; },
  drop(u, a) { this.mine(u, a.id); if (!own(CAT, a.id)) no('ห้องเช่าคืนเองเมื่อย้ายออก'); this.sql.exec('DELETE FROM props WHERE i=?', a.id); this.castP(a.id); return {}; },
  build(u, a) { this.done(a.id); const q = this.mine(u, a.id), C = CAT[a.id] || {}; if (C.k != 'land') no('สร้างได้เฉพาะบนที่ดิน'); if (q.b || q.cs) no('ที่ดินนี้มีบ้านหรือกำลังสร้างอยู่'); if (!okFp(C, a.fp) || !INT(a.lv) || a.lv < 1 || a.lv > 5) no('แบบบ้านไม่ถูกต้อง'); const v = this.debit(u, bldC(HFP[a.fp], a.lv), a.m), t = Date.now(), cs = { k: 'n', lv: a.lv, fp: a.fp, c: col(a.c), r: col(a.r), a: t, z: t + BDAY[a.lv] * this.day }; this.sql.exec('UPDATE props SET cs=? WHERE i=?', JSON.stringify(cs), a.id); this.castP(a.id); return { v, a: cs.a, z: cs.z }; },
  up(u, a) { this.done(a.id); const q = this.mine(u, a.id), I = this.inf(q); if (!I.f || q.cs) no('ยังอัปเกรดไม่ได้'); const l = I.lv + 1; if (l > 5 || a.lv !== l) no('ระดับไม่ตรงกับเซิร์ฟเวอร์ ตอนนี้ระดับ ' + I.lv); const v = this.debit(u, upC(HFP[I.f], l), a.m), t = Date.now(), cs = { k: 'u', lv: l, a: t, z: t + UDAY[l] * this.day }; this.sql.exec('UPDATE props SET cs=? WHERE i=?', JSON.stringify(cs), a.id); this.castP(a.id); return { v, a: cs.a, z: cs.z }; },
  exp(u, a) { this.done(a.id); const q = this.mine(u, a.id), C = CAT[a.id] || {}, I = this.inf(q); if (!I.b || q.cs || !okFp(C, a.fp)) no('ขยายไม่ได้'); const f = HFP[a.fp], g = HFP[I.f]; if (f[0] * f[1] <= g[0] * g[1]) no('ต้องใหญ่กว่าเดิม'); const v = this.debit(u, Math.max(800, r100((bldC(f, I.lv) - bldC(g, I.lv)) * 1.15)), a.m), t = Date.now(), cs = { k: 'e', lv: I.lv, fp: a.fp, a: t, z: t + 2 * this.day }; this.sql.exec('UPDATE props SET cs=? WHERE i=?', JSON.stringify(cs), a.id); this.castP(a.id); return { v, a: cs.a, z: cs.z }; },
  home(u, a) { if (!own(CAT, a.id)) no('ไม่พบบ้านนี้'); if (CAT[a.id].k != 'rent') this.mine(u, a.id); this.sql.exec('UPDATE users SET home=? WHERE u=?', a.id, u); const r = 'r' + u; if (CAT[a.id].k == 'rent') this.sql.exec('INSERT INTO props(i,u,rm) VALUES(?,?,?) ON CONFLICT DO UPDATE SET rm=excluded.rm', r, u, a.id); else this.sql.exec('DELETE FROM props WHERE i=?', r); this.castP(r); return {}; },
  acc(u, a) { this.mine(u, a.id); if (!['p', 'f', 'a'].includes(a.a)) no('ค่าไม่ถูกต้อง'); this.sql.exec('UPDATE props SET acc=? WHERE i=?', a.a, a.id); if (a.a == 'p') this.sql.exec('DELETE FROM pass WHERE i=?', a.id); this.castP(a.id); this.kick(a.id); return {}; },
  // ภายในบ้านที่เจ้าของแต่งไว้ ให้คนอื่นเห็นตอนเจ้าของออฟไลน์
  hs(u, a) { this.mine(u, a.id); const d = JSON.stringify(a.d || {}), y = JSON.stringify(Array.isArray(a.yd) ? a.yd.slice(0, 40) : []), sh = a.sh ? JSON.stringify({ n: clean(a.sh.n).slice(0, 24), t: String(a.sh.t || '').replace(/\W/g, '').slice(0, 8) }) : null; if (d.length > 14000 || y.length > 4000 || /[<>]/.test(d + y)) no('ข้อมูลบ้านใหญ่เกินไป'); const q = this.one('SELECT yd,sh FROM props WHERE i=?', a.id); this.sql.exec('UPDATE props SET d=?,yd=?,sh=? WHERE i=?', d, y, sh, a.id); if (q.yd != y || q.sh != sh) this.castP(a.id); return {}; },
  house(u, a) { if (typeof a.id != 'string') no('ไม่พบบ้านนี้'); if (!this.canIn(u, a.id)) no('เจ้าของบ้านยังไม่เปิดให้เข้า ลองขอเป็นเพื่อนหรือรอคำเชิญ'); this.done(a.id); const q = this.one('SELECT p.*,u.n FROM props p JOIN users u ON u.u=p.u WHERE p.i=?', a.id) || no('ยังไม่มีเจ้าของ'); return { P: this.pub(q, 0), d: JSON.parse(q.d || '{}') }; },
  // อุดหนุนร้านของผู้เล่น: เงินย้ายจากผู้ซื้อไปเจ้าของในรายการเดียว
  tip(u, a) { const q = typeof a.id == 'string' && own(CAT, a.id) && this.one('SELECT * FROM props WHERE i=?', a.id); if (!q || !q.sh || q.u == u) no('ร้านนี้ยังไม่เปิด'); if (this.blocked(u, q.u)) no('อุดหนุนร้านนี้ไม่ได้'); const v = [40, 90, 180].includes(a.v) ? a.v : no('ราคาไม่ถูกต้อง'), d = Math.floor(Date.now() / 864e5), n = this.one('SELECT n FROM tips WHERE a=? AND i=? AND day=?', u, a.id, d)?.n || 0; if (n >= 5) no('วันนี้อุดหนุนร้านนี้ครบ 5 ครั้งแล้ว'); this.debit(u, v, a.m); this.sql.exec('INSERT INTO tips VALUES(?,?,?,1) ON CONFLICT DO UPDATE SET n=n+1', u, a.id, d); this.sql.exec('UPDATE users SET pend=pend+? WHERE u=?', v, q.u); this.pay(q.u); this.love(u, q.u, 2); return { v }; },

  where(u, a) { const o = this.tgt(u, a.u), q = this.sockOf(o)?.[1], s = this.prO(o).loc; if (!q || !(s == 'a' || s == 'f' && this.fr(u, o))) no('เพื่อนไม่ได้เปิดให้เห็นตำแหน่ง'); if (q.p != 'town') no('เพื่อนเข้าไปในอาคารแล้ว'); const e = q.path.at(-1) || [q.x, q.y]; return { x: e[0], y: e[1] }; },
  // ---- สังคม
  find(u, a) { const r = this.one('SELECT u,n FROM users WHERE n=?', String(a.n || '').trim().slice(0, 20)); if (!r || r.u == u || this.blocked(u, r.u)) no('ไม่พบผู้เล่นชื่อนี้'); return r; },
  folk(u) { const L = []; for (const [, q] of this.socks()) if (q.u != u && !this.blocked(u, q.u)) { const s = this.prO(q.u).loc; L.push({ u: q.u, n: q.n, p: s == 'a' || s == 'f' && this.fr(u, q.u) ? q.p : undefined }); } return { L: L.slice(0, 80) }; },
  freq(u, a) { const o = this.tgt(u, a.u), A = Math.min(u, o), B = Math.max(u, o), r = this.one('SELECT * FROM rel WHERE a=? AND b=?', A, B); if (r?.k == 'f') no('เป็นเพื่อนกันอยู่แล้ว'); if (r?.k == 'r' + o) return OPS.facc.call(this, u, { u: o }); if (r) no('ส่งคำขอไปแล้ว รอเพื่อนตอบ'); if (!this.prO(o).rq) no('ผู้เล่นคนนี้ปิดรับคำขอเพื่อน'); if (this.one("SELECT COUNT(*) n FROM rel WHERE k=?", 'r' + u).n >= 30) no('มีคำขอค้างอยู่เยอะแล้ว'); this.sql.exec('INSERT INTO rel(a,b,k) VALUES(?,?,?)', A, B, 'r' + u); this.soc(u); this.soc(o); this.toU(o, { t: 'note', ic: '👋', m: this.one('SELECT n FROM users WHERE u=?', u).n + ' ขอเป็นเพื่อน' }); return {}; },
  facc(u, a) { const o = this.tgt(u, a.u), A = Math.min(u, o), B = Math.max(u, o); if (this.one('SELECT k FROM rel WHERE a=? AND b=?', A, B)?.k != 'r' + o) no('ไม่มีคำขอนี้แล้ว'); this.sql.exec("UPDATE rel SET k='f',l=5 WHERE a=? AND b=?", A, B); this.soc(u); this.soc(o); this.toU(o, { t: 'note', ic: '🎉', m: this.one('SELECT n FROM users WHERE u=?', u).n + ' รับเป็นเพื่อนแล้ว' }); return {}; },
  fdel(u, a) { if (!INT(a.u)) no('ไม่พบผู้เล่น'); this.sql.exec('DELETE FROM rel WHERE a=? AND b=?', Math.min(u, a.u), Math.max(u, a.u)); this.soc(u); this.soc(a.u); return {}; },
  blk(u, a) { const o = INT(a.u) && a.u != u ? a.u : no('ไม่พบผู้เล่น'); this.sql.exec('INSERT OR IGNORE INTO blocks VALUES(?,?)', u, o); this.sql.exec('DELETE FROM rel WHERE a=? AND b=?', Math.min(u, o), Math.max(u, o)); this.sql.exec('DELETE FROM pass WHERE u=? AND i IN (SELECT i FROM props WHERE u=?)', o, u); this.soc(u); this.soc(o); this.toU(u, { t: 'out', u: o }); this.toU(o, { t: 'out', u }); for (const q of this.all('SELECT i FROM props WHERE u=? OR u=?', u, o)) this.kick(q.i); return {}; },
  ublk(u, a) { this.sql.exec('DELETE FROM blocks WHERE a=? AND b=?', u, INT(a.u) ? a.u : 0); this.soc(u); return {}; },
  // รายงาน: ผู้ใช้ 3 คนขึ้นไปใน 24 ชม. ระบบพักแชตอัตโนมัติ 6 ชม.
  rep(u, a) { const o = INT(a.u) && a.u != u ? a.u : no('ไม่พบผู้เล่น'), t = Date.now(); if (this.one('SELECT COUNT(*) n FROM reports WHERE a=? AND ts>?', u, t - 864e5).n >= 10) no('วันนี้รายงานครบแล้ว'); const why = ['chat', 'name', 'bully', 'other'].includes(a.w) ? a.w : 'other', L = [...this.chat.filter(c => c.u == o).slice(-5).map(c => c.m), ...this.all('SELECT t FROM dms WHERE a=? AND b=? ORDER BY id DESC LIMIT 5', o, u).map(q => q.t)]; this.sql.exec('INSERT INTO reports(a,b,why,ctx,ts) VALUES(?,?,?,?,?)', u, o, why, JSON.stringify(L), t); if (this.one('SELECT COUNT(DISTINCT a) n FROM reports WHERE b=? AND ts>?', o, t - 864e5).n >= 3) this.sql.exec('UPDATE users SET mute=MAX(mute,?) WHERE u=?', t + 6 * 36e5, o); return {}; },
  priv(u, a) { const p = { loc: ['a', 'f', 'n'].includes(a.loc) ? a.loc : 'f', rq: a.rq ? 1 : 0, inv: a.inv ? 1 : 0 }; this.sql.exec('UPDATE users SET pr=? WHERE u=?', JSON.stringify(p), u); this.tellFr(u); return p; },
  say(u, a, ws, me) { this.notMute(u); const r = this.rl.get(ws) || {}, t = Date.now(); if (t - (r.say || 0) < 1500) no('พิมพ์ช้าลงหน่อยนะ'); r.say = t; const m = clean(a.m), o = { t: 'say', u, n: me.n, m, c: a.c == 'city' ? 1 : 0, ts: t }; if (o.c) { this.chat.push({ u, n: me.n, m, ts: t }); if (this.chat.length > 50) this.chat.shift(); } for (const [w, q] of this.socks()) if ((o.c || q.p == me.p && q.f == me.f && (q.p != 'town' || Math.hypot(q.x - me.x, q.y - me.y) < 46)) && !this.blocked(u, q.u)) this.send(w, o); return {}; },
  dm(u, a, ws, me) { this.notMute(u); const o = this.tgt(u, a.u); if (!this.fr(u, o)) no('ส่งข้อความได้เฉพาะเพื่อน'); const m = clean(a.m), t = Date.now(); this.sql.exec('INSERT INTO dms(a,b,t,ts) VALUES(?,?,?,?)', u, o, m, t); this.sql.exec('DELETE FROM dms WHERE (a=? AND b=? OR a=? AND b=?) AND id NOT IN (SELECT id FROM dms WHERE a=? AND b=? OR a=? AND b=? ORDER BY id DESC LIMIT 100)', u, o, o, u, u, o, o, u); this.toU(o, { t: 'dm', u, n: me.n, m, ts: t }); this.love(u, o, .5); return { m, ts: t }; },
  dms(u, a) { const o = INT(a.u) ? a.u : 0; this.sql.exec('UPDATE dms SET rd=1 WHERE a=? AND b=?', o, u); return { L: this.all('SELECT a u,t m,ts FROM dms WHERE a=? AND b=? OR a=? AND b=? ORDER BY id DESC LIMIT 60', u, o, o, u).reverse() }; },
  // ---- ทำกิจกรรมร่วมกัน: ท่าที่แตะตัวหรือทำด้วยกันต้องให้อีกฝ่ายตอบรับ
  act(u, a, ws, me) {
    const o = this.tgt(u, a.u), q = this.sockOf(o)?.[1]; if (!q) no('เพื่อนออฟไลน์อยู่'); if (q.p != me.p || q.f != me.f || Math.hypot(q.x - me.x, q.y - me.y) > 14) no('เข้าไปใกล้กันก่อน');
    if (SOLO.includes(a.k)) { this.love(u, o, 1); this.cast({ t: 'do', k: a.k, a: u, b: o, n: me.n, m: q.n }, z => z.p == me.p); return {}; } if (!own(ASK, a.k)) no('ไม่รู้จักท่านี้');
    if (a.k == 'date' || a.k == 'marry') this.canLove(u, o, a.k, me.p); for (const [k, v] of this.asks) if (v.z < Date.now()) this.asks.delete(k); if ([...this.asks.values()].filter(v => v.a == u).length > 3) no('รอเพื่อนตอบคำชวนก่อน');
    const i = rnd(8); this.asks.set(i, { a: u, b: o, k: a.k, z: Date.now() + 30000 }); this.toU(o, { t: 'ask', i, u, n: me.n, k: a.k }); return { w: 1 };
  },
  ans(u, a, ws, me) {
    const q = this.asks.get(a.i); this.asks.delete(a.i); if (!q || q.b != u || q.z < Date.now()) no('คำชวนหมดเวลาแล้ว'); if (!a.y) { this.toU(q.a, { t: 'note', ic: '🙂', m: me.n + ' ยังไม่สะดวกตอนนี้' }); return {}; }
    const s = this.sockOf(q.a)?.[1]; if (!s || s.p != me.p) no('อีกฝ่ายไม่อยู่ตรงนี้แล้ว'); if (q.k == 'date' || q.k == 'marry') { this.canLove(q.a, u, q.k, me.p); this.sql.exec('UPDATE rel SET s=? WHERE a=? AND b=?', q.k == 'date' ? 1 : 2, Math.min(u, q.a), Math.max(u, q.a)); this.soc(u); this.soc(q.a); } else this.love(u, q.a, ASK[q.k]);
    this.cast({ t: 'do', k: q.k, a: q.a, b: u, n: s.n, m: me.n }, z => z.p == me.p); return {};
  },
  brk(u, a) { const F = this.fr(u, INT(a.u) ? a.u : 0); if (!F?.s) no('ไม่ได้คบกันอยู่'); this.sql.exec('UPDATE rel SET s=0,l=l/2 WHERE a=? AND b=?', F.a, F.b); this.soc(u); this.soc(a.u); return {}; },
  inv(u, a, ws, me) { const o = this.tgt(u, a.u); if (!this.fr(u, o)) no('ชวนได้เฉพาะเพื่อน'); if (!this.prO(o).inv) no('เพื่อนปิดรับคำเชิญอยู่'); if (!this.sockOf(o)) no('เพื่อนออฟไลน์อยู่'); const q = this.mine(u, a.id); this.sql.exec('INSERT INTO pass VALUES(?,?,?) ON CONFLICT DO UPDATE SET z=excluded.z', a.id, o, Date.now() + 36e5); this.toU(o, { t: 'inv', u, n: me.n, id: a.id, sh: q.sh ? JSON.parse(q.sh).n : undefined }); return {}; },
  ev(u, a) { if (!EVK.includes(a.k)) no('ไม่รู้จักกิจกรรมนี้'); const at = String(a.at || ''); const hs = own(CAT, at) || UNIT.test(at); if (hs ? CAT[at]?.k == 'shop' : !LOC_RE.test(at)) no('จัดที่นี่ไม่ได้'); if (hs) this.mine(u, at); if (this.one('SELECT 1 FROM evs WHERE u=? AND z>?', u, Date.now())) no('มีกิจกรรมของคุณเปิดอยู่แล้ว'); if (a.k == 'wed' && !this.one('SELECT 1 FROM rel WHERE s=1 AND (a=? OR b=?)', u, u)) no('ต้องมีคนรักก่อนจึงจัดงานแต่งได้'); const z = Date.now() + Math.max(10, Math.min(60, +a.min || 30)) * 6e4; this.sql.exec('INSERT INTO evs(u,k,at,n,acc,a,z) VALUES(?,?,?,?,?,?,?)', u, a.k, at, clean(a.n).slice(0, 40), a.acc == 'a' ? 'a' : 'f', Date.now(), z); this.evAll(); return { z }; },
  evx(u) { this.sql.exec('DELETE FROM evs WHERE u=?', u); this.evAll(); return {}; },
  bye(u, a, ws) { if (a.y !== 'ลบบัญชี') no('ยืนยันไม่ถูกต้อง'); const P = this.all('SELECT i FROM props WHERE u=?', u), F = this.all("SELECT a,b FROM rel WHERE a=? OR b=?", u, u); for (const q of ['DELETE FROM props WHERE u=?', 'DELETE FROM pass WHERE u=?', 'DELETE FROM ops WHERE u=?', 'DELETE FROM evs WHERE u=?', 'DELETE FROM tips WHERE a=?', 'DELETE FROM users WHERE u=?']) this.sql.exec(q, u); for (const q of ['rel', 'blocks', 'dms', 'reports']) this.sql.exec(`DELETE FROM ${q} WHERE a=? OR b=?`, u, u); for (const q of P) this.castP(q.i); for (const r of F) this.soc(r.a == u ? r.b : r.a); this.cast({ t: 'out', u }); const s = this.at(ws); this.put(ws, { ...s, off: 1 }); return {}; },
};
City.prototype.canLove = function (a, b, k, p) { const F = this.fr(a, b); if (!F) no('ต้องเป็นเพื่อนกันก่อน'); for (const u of [a, b]) if (!this.one('SELECT ad FROM users WHERE u=?', u).ad) no('ใช้ได้เมื่อตัวละครทั้งคู่อายุ 18 ปีขึ้นไป'); if (k == 'date') { if (F.s) no('คบกันอยู่แล้ว'); if (this.partner(a) || this.partner(b)) no('มีคนรักอยู่แล้ว'); if (F.l < 20) no('ความสนิทต้องถึง 20 ก่อน ตอนนี้ ' + Math.round(F.l)); } else { if (F.s != 1) no(F.s == 2 ? 'แต่งงานกันแล้ว' : 'ต้องคบกันก่อน'); if (F.l < 50) no('ความสนิทต้องถึง 50 ก่อน ตอนนี้ ' + Math.round(F.l)); const at = p.startsWith('h:') ? p.slice(2) : p; if (!this.one("SELECT 1 FROM evs WHERE k='wed' AND at=? AND z>? AND (u=? OR u=?)", at, Date.now(), a, b)) no('จัดงานแต่งงานที่นี่ก่อน แล้วสาบานรักในงาน'); } };
function okFp(C, f) { if (typeof f != 'string' || !own(HFP, f)) return false; if (C.sm) return f == '3x5'; return f != '3x5' && HFP[f][0] <= C.w && HFP[f][1] <= C.d; }
export function valOf(q) { const C = CAT[q.i], b = q.b && JSON.parse(q.b); let v = C.p || 0, f = C.fp && HFP[C.fp], bl = C.lv; if (b) { f = HFP[b.fp]; bl = b.lv; v += bldC(f, bl); } if (f && q.lv) for (let l = bl + 1; l <= q.lv; l++) v += upC(f, l); return v; }

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname == '/ws' || u.pathname.startsWith('/api/')) {
      // รับเฉพาะหน้าเกมจากโดเมนเดียวกัน
      const o = req.headers.get('origin'); if (o && new URL(o).host != u.host) return json({ e: 'ไม่อนุญาต' }, 403);
      return env.CITY.get(env.CITY.idFromName('dream-city')).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};
