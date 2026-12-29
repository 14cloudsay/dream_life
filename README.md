# dream_life

DREAM LIFE เกมจำลองชีวิตพิกเซลในเมืองไทย ทั้งเกมอยู่ในไฟล์เดียว

## เล่น

เปิด `DREAM_LIFE.html` ในเบราว์เซอร์ เซฟเก็บไว้ในเบราว์เซอร์ของแต่ละเครื่อง สำรองหรือย้ายเซฟได้ที่เมนู ตั้งค่า

## ทดสอบ

ต้องมี Node.js และ Playwright (`npm i playwright && npx playwright install chromium`)

- `node tests/menu.js` เมนูหลัก
- `node tests/hud.js` หน้าเล่นบนจอหลายขนาด
- `node tests/city.js` ผังเมืองเดิมไม่ขยับและทุกที่เดินถึงกัน
- `node tests/gameplay.js` เวลา อากาศ และการเล่น
- `node tests/old-save.js` เซฟเก่าและจอแนวนอน
- `node tests/frame-time.js` ความเร็วการวาด
