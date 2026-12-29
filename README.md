# dream_life

DREAM LIFE เกมจำลองชีวิตพิกเซลในเมืองไทย ทั้งเกมอยู่ในไฟล์เดียว

## เล่น

เปิด `DREAM_LIFE.html` ในเบราว์เซอร์ เซฟเก็บไว้ในเบราว์เซอร์ของแต่ละเครื่อง สำรองหรือย้ายเซฟได้ที่เมนู ตั้งค่า

## ทดสอบ

ต้องมี Node.js และ Playwright (`npm i playwright && npx playwright install chromium`)

- `node tests/menu.js` เมนูหลัก
- `node tests/hud.js` หน้าเล่นบนจอหลายขนาด
- `node tests/city.js` ผังเมืองเดิมไม่ขยับและทุกที่เดินถึงกัน
- `node tests/career.js` ฐานข้อมูล 28 อาชีพ 280 ตำแหน่ง เงินเดือน เลื่อนตำแหน่ง และเซฟ เทียบกับ `career-spec.json`
- `node tests/career-play.js` เล่นกะจริงครบทุกอาชีพด้วยการกดปุ่ม
- `node tests/gameplay.js` เวลา อากาศ และการเล่น
- `node tests/old-save.js` เซฟเก่าและจอแนวนอน
- `node tests/frame-time.js` ความเร็วการวาด

## แก้ข้อมูลอาชีพ

ชื่อตำแหน่ง เงินเดือน ทักษะ และวุฒิอยู่ใน `CAREERS` ใน `DREAM_LIFE.html` ที่เดียว ระบบงานและ CAREER GUIDE อ่านจากชุดเดียวกัน ถ้าตั้งใจเปลี่ยนค่า ให้แก้ `tests/career-spec.json` ตามด้วย
