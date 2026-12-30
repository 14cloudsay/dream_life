// สร้าง server/catalog.json จากข้อมูลในเกมจริง รันใหม่ทุกครั้งที่แก้ PROPS: npm run catalog
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
module.exports = async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'DREAM_LIFE.html')); await p.waitForFunction('ready');
  const c = await p.evaluate(() => Object.fromEntries(Object.entries(PROPS).filter(([, p]) => !['no', 'tower'].includes(p.k)).map(([i, p]) => { const o = { k: p.k }; if (p.p) o.p = p.p; if (p.npc) o.npc = 1; if (p.k == 'land') { o.w = p.w; o.d = p.d; if (p.sm) o.sm = 1; } if (p.k == 'house') { const D = BLD[p.m]; o.fp = D[0] + 'x' + D[1]; o.lv = lvM(p.m); } return [i, o]; })));
  await b.close(); return c;
};
if (require.main == module) module.exports().then(c => { fs.writeFileSync(path.join(__dirname, 'catalog.json'), '{\n' + Object.entries(c).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(Object.keys(c).length + ' รายการ'); });
