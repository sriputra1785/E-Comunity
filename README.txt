ระบบสารสนเทศสำหรับศูนย์ตาดีกา — GitHub Pages + Supabase
==========================================================
สิ่งที่ได้:
- หน้าเว็บหลักแสดงเมนูเป็นไอคอน กดแล้วเปิดลิงก์ปลายทาง
- ผู้ดูแลเพิ่ม/แก้ไข/ลบ/ซ่อนเมนูผ่านหน้าเว็บหลัก
- ค้นหาและแบ่งหมวดหมู่
- บันทึกข้อมูลใน Supabase Database (Postgres)
- ใช้ Supabase Auth สำหรับล็อกอินผู้ดูแล
- ใช้ Row Level Security (RLS) จำกัดสิทธิ์การแก้ไขข้อมูล

ไฟล์:
index.html, style.css, app.js, config.js, supabase_setup.sql

ขั้นตอน A — ตั้งค่า Supabase
1. เข้า https://supabase.com/ สร้าง Project ใหม่
2. เปิด SQL Editor > New query
3. วางเนื้อหาทั้งหมดจาก supabase_setup.sql แล้วกด Run
4. ไปที่ Project Settings > API
5. คัดลอก Project URL และ anon/public key
6. เปิด config.js แล้วใส่ค่าทั้งสอง:
   window.SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
   window.SUPABASE_ANON_KEY = "YOUR-ANON-PUBLIC-KEY";
   ใช้ได้เฉพาะ anon/public key เท่านั้น ห้ามใช้ service_role key ในหน้าเว็บ

ขั้นตอน B — สร้างผู้ดูแลระบบ
1. Supabase > Authentication > Users > Add user
2. สร้างผู้ใช้ด้วยอีเมลและรหัสผ่านของผู้ดูแล (แนะนำปิด Confirm email เฉพาะกรณีทดสอบ หรือยืนยันอีเมลตามระบบ)
3. คัดลอก UUID ของผู้ใช้จากรายการ Users
4. กลับไป SQL Editor แล้วรัน โดยแทน UUID จริง:
   insert into public.admins (user_id)
   values ('UUID-ของผู้ใช้');
5. ผู้ใช้รายนี้จึงจะมีสิทธิ์เพิ่ม แก้ไข และลบเมนูได้
6. ผู้ดูแลเข้าสู่ระบบจากปุ่ม “ผู้ดูแลระบบ” บนหน้าเว็บหลักได้เลย

ขั้นตอน C — เผยแพร่ GitHub Pages
1. สร้าง Repository บน GitHub เช่น tadeka-information-system
2. อัปโหลด index.html, style.css, app.js, config.js
3. ไป Settings > Pages
4. Build and deployment: Deploy from a branch
5. เลือก branch main และ folder /(root) แล้ว Save
6. เปิด URL GitHub Pages ที่แสดง

การจัดการเมนู:
- เข้าหน้าเว็บไซต์หลัก กด “ผู้ดูแลระบบ” และล็อกอิน
- เพิ่มเมนู: กด “เพิ่มเมนูใหม่” กรอกชื่อ URL ไอคอน หมวดหมู่ ลำดับ และสถานะ
- แก้ไข/ลบ: กดปุ่มข้างรายการเมนู
- เมนูที่เลือก “ซ่อนเมนู” จะไม่แสดงแก่ผู้เข้าชมทั่วไป
- ผู้ดูแลเปลี่ยนรหัสผ่านได้จากเมนูผู้ดูแล

ความปลอดภัย:
- anon/public key ใช้ใน frontend ได้เมื่อเปิด RLS และกำหนด policies ถูกต้องตาม SQL ที่ให้
- ห้ามใส่ service_role key ใน GitHub หรือไฟล์หน้าเว็บเด็ดขาด
- เพิ่มผู้ดูแลผ่านตาราง public.admins เท่านั้น อย่าเปิด policy ให้ผู้ใช้ทั่วไปแก้ admins
- หากต้องการเพิ่มผู้ดูแลคนอื่น ให้สร้าง Auth user และเพิ่ม UUID ลง admins ผ่าน SQL Editor
- เมนู URL เป็นข้อมูลที่ผู้ดูแลเพิ่ม ควรตรวจสอบความถูกต้องก่อนบันทึก
- ก่อนใช้งานจริง ให้ทดสอบในโปรเจกต์ Supabase แยก และตรวจสอบ RLS policies ใน Dashboard
