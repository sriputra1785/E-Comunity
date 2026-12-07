ระบบสารสนเทศสำหรับศูนย์ตาดีกา — GitHub Pages + Google Sheets
==============================================================

ไฟล์
- index.html : หน้าเว็บ
- style.css  : รูปแบบหน้าเว็บ
- app.js     : การทำงานของหน้าเว็บและหน้าผู้ดูแล
- config.js  : URL ของ API ที่ต้องตั้งค่า
- Code.gs    : Google Apps Script API เชื่อม Google Sheets

ส่วนที่ 1: สร้างฐานข้อมูล Google Sheets และ API
1. เข้า https://script.google.com/ แล้วสร้าง New project
2. วางโค้ดใน Code.gs ลงในไฟล์ Code.gs
3. กด Save
4. เลือกฟังก์ชัน setup แล้วกด Run และอนุญาตสิทธิ์
   ระบบสร้าง Google Sheets ให้อัตโนมัติ
5. ไปที่ Deploy > New deployment > เลือก Web app
6. Execute as: Me
7. Who has access: Anyone (หรือจำกัดตามนโยบายการใช้งาน)
8. กด Deploy และคัดลอก URL ที่ลงท้ายด้วย /exec

ส่วนที่ 2: ตั้งค่าเว็บไซต์
1. เปิดไฟล์ config.js
2. แทนที่ข้อความ วาง_URL_GOOGLE_APPS_SCRIPT_WEB_APP_ที่นี่ ด้วย URL /exec ที่ได้
   ตัวอย่าง:
   const API_URL = "https://script.google.com/macros/s/xxxxxxxx/exec";
3. Save

ส่วนที่ 3: เผยแพร่บน GitHub Pages
1. เข้า https://github.com/ และสร้าง repository ใหม่ เช่น tadeka-information-system
2. เลือก Public (สำหรับ GitHub Pages ฟรี)
3. อัปโหลดไฟล์ index.html, style.css, app.js, config.js
   (ไม่จำเป็นต้องอัปโหลด Code.gs และ README.txt ไปในเว็บ แต่เก็บไว้ใน repo ได้)
4. เข้า Settings ของ repository
5. เลือก Pages จากเมนูด้านซ้าย
6. ใน Build and deployment เลือก Deploy from a branch
7. Branch เลือก main และ folder เลือก /(root) แล้วกด Save
8. รอ GitHub สร้างเว็บไซต์ แล้วเปิด URL ที่แสดงในหน้า Pages

รหัสผ่านผู้ดูแลเริ่มต้น: Tadeka@2027
เข้าสู่ระบบผู้ดูแลจากปุ่มบนหน้าเว็บ แล้วเปลี่ยนรหัสผ่านทันที

การใช้งาน
- ผู้ดูแลเพิ่ม/แก้ไข/ลบเมนูได้
- ระบุชื่อเมนู, URL, ไอคอน, หมวดหมู่ และลำดับ
- ผู้ใช้งานกดไอคอนเพื่อเปิดลิงก์ปลายทางในแท็บใหม่
- ข้อมูลเมนูถูกเก็บใน Google Sheets

ข้อควรทราบด้านความปลอดภัย
- GitHub Pages เป็น Static hosting; ไม่เก็บรหัสผ่านหรือข้อมูลลับไว้ในไฟล์ config.js
- ตัวอย่างนี้ใช้ JSONP เพื่อเชื่อม Apps Script ข้ามโดเมน จึงส่งพารามิเตอร์ผ่าน URL
  ไม่ควรใช้กับข้อมูลส่วนบุคคล/ข้อมูลลับ และควรใช้บัญชีผู้ดูแลเฉพาะ
- จำกัดสิทธิ์การเข้าถึง Web App ให้เหมาะสมกับกลุ่มผู้ใช้ และอย่าเผยแพร่ข้อมูลในชีต
- รหัสผ่านเริ่มต้นควรเปลี่ยนทันที
- หากต้องการระบบที่มีความปลอดภัยสูงขึ้น ควรเปลี่ยนเป็น backend ที่รองรับ POST และการยืนยันตัวตนจริง เช่น Firebase/Supabase หรือ server ขององค์กร

การอัปเดต
แก้ไขไฟล์ใน repository แล้ว Commit changes; GitHub Pages จะเผยแพร่เวอร์ชันใหม่ให้อัตโนมัติ
