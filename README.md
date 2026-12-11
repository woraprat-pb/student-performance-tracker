# 🎓 Student Performance Tracker

ระบบติดตามผลการเรียนของนักศึกษา ใช้ประเมินเกรดจากงานที่ได้รับมอบหมายและการสอบ
มีหน้าสำหรับ **นักศึกษา** และ **อาจารย์** ทั้งสองฝั่งเขียนโน้ตประกอบการประเมินได้

> Skill Test for Fullstack Developer Trainee: เลือกโจทย์ **ข้อ 4 Performance Tracking**
> ขอบเขตตามโจทย์คือ "ลองทำของนักศึกษาคนเดียวก่อน และฝั่งอาจารย์ง่ายๆ" แต่ออกแบบฐานข้อมูลไว้ให้รองรับนักศึกษาหลายคนได้ทันที

| รายการ | ลิงก์ / ข้อมูล |
|---|---|
| 🌐 Demo | https://student-performance-tracker-five.vercel.app |
| 💻 Source code | `https://github.com/woraprat-pb/student-performance-tracker` |
| 📝 ใช้งานจริง | สมัครสมาชิกที่หน้า `/signup` (นักศึกษาใช้ได้ทันที · อาจารย์ต้องรออนุมัติ) |
| 🧪 ทดลองใช้ (`/demo`) | อาจารย์ `teacher@demo.com` / `Teacher123!` · นักศึกษา `student@demo.com` / `Student123!` · รหัสเข้าเรียนวิชาตัวอย่าง `DEMO01` |

## 📌 ความคืบหน้า

| Phase | งาน | สถานะ |
|---|---|---|
| 0 | สร้างโปรเจกต์ + dependencies | ✅ เสร็จ |
| 1 | Database schema + migration + seed | ✅ เสร็จ (รันบน Supabase จริงแล้ว) |
| 2 | หน้าล็อกอิน + แยก role + deploy ครั้งแรก | ✅ เสร็จ (ขึ้น Vercel แล้ว) |
| 3 | อาจารย์จัดการงาน | ✅ เสร็จ |
| 4 | นักศึกษาส่งงาน + อัปโหลดไฟล์ | ✅ เสร็จ (Supabase Storage + env บน Vercel ตั้งแล้ว) |
| 5 | ให้คะแนน + โน้ต | ✅ เสร็จ (ครบตามโจทย์ทุกข้อแล้ว) |
| 5.5 | สมัครสมาชิก + อนุมัติอาจารย์ (เฉพาะผู้ดูแลระบบ) + สร้าง/เข้าร่วมวิชา | ✅ เสร็จ (deploy แล้ว) |
| 6 | Dashboard | ⏳ ทำต่อรอบหน้า (ไม่บังคับ) |
| 7 | ทดสอบ + เก็บงาน | ⬜ |
| 8 | Deploy จริง + ส่งงานขึ้น Drive | ⬜ |

### 📝 บันทึกการทำงาน

#### 12 ธ.ค. 2569: จำกัดสิทธิ์อนุมัติอาจารย์ให้ผู้ดูแลระบบเท่านั้น

**ปัญหา:** เดิมอาจารย์ทุกคนที่ได้รับอนุมัติแล้ว อนุมัติหรือระงับอาจารย์คนอื่นได้ด้วย ซึ่งหลวมเกินไป

**แก้:**
- **ผู้ดูแลระบบ (Admin)** = บัญชีอาจารย์ที่อีเมลอยู่ใน `ADMIN_EMAILS` บน Vercel เป็นคนเดียวที่อนุมัติ/ปฏิเสธ/ระงับสิทธิ์อาจารย์ได้
- อาจารย์ทั่วไปไม่เห็นเมนู "อนุมัติอาจารย์" และเปิดหน้า `/teacher/approvals` ได้ 404 (Server Action ก็ปฏิเสธ)
- บัญชีผู้ดูแลไม่แสดงในรายการ และไม่มีใครแก้สถานะได้
- header แสดงป้าย **"ผู้ดูแลระบบ"** แทน "อาจารย์"
- เพิ่ม/ลบผู้ดูแลได้โดยแก้ `ADMIN_EMAILS` บน Vercel แล้ว Redeploy ไม่ต้องแก้โค้ด

**ผลการทดสอบ:** `npm test` 49/49 · lint/build ผ่าน · Chromium: Admin อนุมัติ 2 คนได้ · อาจารย์ที่อนุมัติแล้วไม่มีเมนูและเปิดหน้าอนุมัติไม่ได้ (404) · Admin ระงับสิทธิ์แล้วอาจารย์คนนั้นถูกบล็อกทันที · Admin ไม่อยู่ในรายการที่ระงับได้

**แก้เพิ่ม:** บัญชีผู้ดูแลถูกตั้งเป็น "ไม่ได้รับอนุมัติ" (REJECTED) ไว้ตั้งแต่ตอนที่ใครก็อนุมัติ/ปฏิเสธได้ ทำให้เข้าหน้าอาจารย์ไม่ได้ และไม่มีใครปลดล็อกให้ได้ → แก้ให้อีเมลใน `ADMIN_EMAILS` **ถือว่าอนุมัติแล้วเสมอ** ไม่ว่าใน DB จะเป็นสถานะอะไร (ทดสอบแล้ว: ตั้ง REJECTED ใน DB แล้วยังเข้าได้ และมีป้ายผู้ดูแลระบบ)

**ข้อควรรู้:** ต้องสมัครด้วยอีเมลใน `ADMIN_EMAILS` ด้วยตัวเองก่อนคนอื่น (ถ้าคนอื่นรู้อีเมลแล้วสมัครก่อน เขาจะได้สิทธิ์ admin) ถ้าใช้งานจริงควรเพิ่มการยืนยันอีเมล

#### 11 ธ.ค. 2569 (ดึก): ระบบสมัครสมาชิก + อนุมัติอาจารย์

**ทำไม:** เปลี่ยนจาก "ล็อกอินด้วยบัญชีทดลอง" เป็นระบบสมาชิกจริง และกันไม่ให้นักศึกษาสมัครเป็นอาจารย์

**ออกแบบ**
| เรื่อง | วิธี |
|---|---|
| สมัครสมาชิก | Server Action `signUp` สร้างบัญชีเอง (Better Auth ยังปิด sign-up endpoint) จึงควบคุม role ได้ทั้งหมด สมัครเสร็จล็อกอินให้ทันที |
| นักศึกษา | กรอกรหัสนักศึกษา, ชั้นปี, สาขา ใช้งานได้ทันที |
| อาจารย์ | สถานะ **รออนุมัติ** (`approvalStatus = PENDING`) เข้าหน้าอาจารย์และเรียก Server Action ไม่ได้ จนกว่าจะได้รับอนุมัติ |
| ใครอนุมัติได้ | ~~อาจารย์ที่อนุมัติแล้วทุกคน~~ → แก้แล้ว (12 ธ.ค.): **เฉพาะผู้ดูแลระบบใน `ADMIN_EMAILS`** |
| อาจารย์คนแรก | อีเมลใน `ADMIN_EMAILS` (env) ได้รับอนุมัติทันทีตอนสมัคร |
| ตรวจสถานะ | อ่านจาก DB ทุกครั้ง (`getAccountFlags`) ไม่ใช้ค่าใน session cookie cache จึงมีผลทันทีหลังอนุมัติ/ระงับ |
| เข้าวิชา | อาจารย์สร้างวิชา → ระบบสุ่ม **รหัสเข้าเรียน 6 ตัว** (ไม่มี 0/O/1/I/L) → นักศึกษากรอกเพื่อเข้าร่วม ใช้รหัสสุ่มเพราะรหัสวิชาอย่าง CS201 เดาง่าย |
| บัญชีทดลอง | ย้ายไปหน้า `/demo` แยกจากหน้า login |

**Database (migration `auth_v2_signup_approval`)**
- `user.approvalStatus` (APPROVED/PENDING/REJECTED, ค่าเริ่มต้น APPROVED) และ `user.isDemo`
- `course.joinCode` (unique) โดยสร้างรหัสสุ่มให้วิชาที่มีอยู่แล้วก่อน แล้วค่อยบังคับ NOT NULL **ข้อมูลเดิมไม่หาย**
- รหัสวิชาซ้ำได้ระหว่างอาจารย์คนละคน (`@@unique([teacherId, code, semester])`)

**หน้าใหม่:** `/signup`, `/demo`, `/pending`, `/teacher/approvals`, `/teacher/courses/new` + กล่อง "เข้าร่วมวิชาใหม่" ใน dashboard นักศึกษา + รหัสเข้าเรียนในการ์ดวิชาของอาจารย์

**ผลการทดสอบ**
- `npm test` 46/46 (เพิ่ม test ของสมัครสมาชิก/วิชา 6 ข้อ) · `lint` ผ่าน · `build` ผ่าน · migration ตรงกับ schema (ไม่มี drift)
- ทดสอบใน Chromium ผ่าน 33/33 ข้อ
  - สมัครกรอกผิดได้ error ภาษาไทยรายช่อง, อีเมลหรือรหัสนักศึกษาซ้ำถูกปฏิเสธ
  - นักศึกษาสมัครแล้วเข้าวิชาด้วยรหัสได้ รหัสผิดหรือเข้าซ้ำถูกปฏิเสธ
  - อาจารย์ใหม่ไปหน้ารออนุมัติ และเข้าหน้าอาจารย์ไม่ได้
  - **บัญชีทดลองเข้าหน้าอนุมัติไม่ได้ (404)**
  - อีเมลใน `ADMIN_EMAILS` อนุมัติ/ปฏิเสธได้ อาจารย์ที่ได้รับอนุมัติสร้างวิชาได้รหัสสุ่ม และนักศึกษาเข้าร่วมได้
  - ล็อกอินด้วยอีเมลตัวพิมพ์ใหญ่/เล็กต่างกันได้
- ทดสอบ Phase 5 ซ้ำ (ให้คะแนน + โน้ต) ผ่าน 24/24

**ต้องทำก่อน push (ลำดับสำคัญ)**
1. `npx prisma migrate deploy` (จากเครื่องตัวเองที่ `.env` ชี้ไป Supabase) **ต้องทำก่อน push** เพราะโค้ดใหม่ต้องใช้คอลัมน์ใหม่
2. `npx prisma db seed` เพื่อให้วิชาตัวอย่างใช้รหัสเข้าเรียน `DEMO01` (ข้อมูลตัวอย่างจะรีเซ็ต)
3. Vercel → Environment Variables: เพิ่ม `ADMIN_EMAILS` = อีเมลของคุณ
4. `git push` แล้วสมัครเป็นอาจารย์ด้วยอีเมลนั้น

**ข้อจำกัดที่รู้อยู่ (ทำเพิ่มได้ถ้าใช้งานจริง)**
- ยังไม่ยืนยันอีเมล (ต้องมีบริการส่งอีเมล เช่น Resend)
- ยังไม่มี "ลืมรหัสผ่าน"

#### 11 ธ.ค. 2569 (เย็น): Phase 5 ✅ ครบตามโจทย์แล้ว

**เขียนโค้ด**
- `src/actions/grade.ts`
  - `gradeSubmission`: ให้คะแนนหรือแก้คะแนน ตรวจว่าเป็นอาจารย์ของวิชาและนักศึกษาลงทะเบียนวิชานั้น คะแนน 0 ถึงคะแนนเต็ม ทศนิยมไม่เกิน 2 ตำแหน่ง
  - การสอบ หรืองานที่ไม่ส่ง ให้คะแนนได้โดยไม่ต้องมีการส่ง
  - `clearGrade`: ยกเลิกคะแนนแล้วนักศึกษาส่งงานใหม่ได้
- `src/actions/note.ts` (`addNote`)
  - นักศึกษาเขียนได้เฉพาะเรื่องของตัวเอง (ไม่รับ `studentId` จากฟอร์ม)
  - อาจารย์เขียนถึงนักศึกษาในวิชาที่สอนเท่านั้น
- หน้าให้คะแนน `/teacher/assignments/[id]/students/[studentId]`: งานที่ส่ง (ข้อความ + ไฟล์), ฟอร์มให้คะแนน, โน้ต และปุ่มไปนักศึกษาคนก่อนหน้า/ถัดไป
- ตารางนักศึกษาในหน้างาน: มีปุ่ม **ให้คะแนน / ดู/แก้คะแนน** ถ้าส่งแล้วแต่ยังไม่ให้คะแนน ปุ่มจะเป็นสีหลัก
- `NoteThread`: โน้ตแบบแชต แยกฝั่งข้อความของเรากับอีกฝ่าย มีชื่อ บทบาท และเวลา แสดงทั้งในหน้าอาจารย์และหน้านักศึกษา
- unit test ของการตรวจคะแนนและโน้ต (4 ข้อ)

**ผลการทดสอบ**
- `npm test` 40/40 · `lint` ผ่าน · `build` ผ่าน
- ทดสอบใน Chromium ผ่าน 24/24 ข้อ
  - ให้คะแนนเกินคะแนนเต็มถูกปฏิเสธและค่าที่กรอกยังอยู่, ให้ 8.5 ได้, ยกเลิกคะแนนแล้วให้ใหม่ได้
  - ให้คะแนนการสอบ และให้ 0 กับงานที่ไม่ส่งได้
  - โน้ตว่างถูกปฏิเสธ, โน้ตไปกลับระหว่างอาจารย์และนักศึกษาได้
  - หลังให้คะแนน Dashboard นักศึกษาอัปเดตเป็น 78.44% (B+) และฟอร์มส่งงานถูกซ่อน
  - **นักศึกษาคนอื่นไม่เห็นโน้ตของเพื่อน** และเปิดหน้าให้คะแนนไม่ได้

#### 11 ธ.ค. 2569 (บ่าย): Phase 4

**เขียนโค้ด**
- `src/lib/storage.ts`: ที่เก็บไฟล์ 2 แบบ คือ **Supabase Storage** (production) และ **local** (`.uploads/` สำหรับพัฒนาบนเครื่อง ไม่ต้องตั้งค่าอะไร) ทั้งคู่ใช้ URL ที่มีลายเซ็นและหมดอายุ
- `src/lib/files.ts`: กฎไฟล์ (PDF/PNG/JPG/DOCX/ZIP ≤ 10 MB) และทำชื่อไฟล์ให้ปลอดภัยโดยเก็บภาษาไทยไว้
- `src/actions/submission.ts`: `createUploadUrl` + `submitAssignment`
  - ตรวจว่าลงทะเบียนวิชา, เป็นงานที่ต้องส่ง และยังไม่ถูกให้คะแนน
  - path ไฟล์ต้องเป็นของงานนี้ + นักศึกษาคนนี้เท่านั้น
  - เวลาส่งใช้เวลาของ server เสมอ และส่งไฟล์ใหม่ทับจะลบไฟล์เก่าให้
- `/api/files/[submissionId]`: เปิดไฟล์ได้เฉพาะเจ้าของงานหรืออาจารย์ของวิชา ได้ลิงก์ดาวน์โหลดอายุ 60 วินาที
- `/api/dev-storage`: จำลอง API ของ Supabase Storage (ใช้เฉพาะ local driver ถ้าใช้ Supabase จะตอบ 404)
- หน้า `/student/assignments`: งานทั้งหมดพร้อมตัวกรอง (ทั้งหมด / ยังไม่ส่ง / เลยกำหนด / ส่งแล้ว / ส่งช้า / การสอบ)
- หน้า `/student/assignments/[id]`: รายละเอียดงาน, ผลการประเมิน, งานที่ส่งแล้ว และฟอร์มส่งงาน/ส่งใหม่
- Dashboard นักศึกษา: เพิ่มกล่อง **"ใกล้ถึงกำหนดส่ง (7 วัน)"** และลิงก์ไปงานทั้งหมด
- หน้ารายละเอียดงานของอาจารย์: เพิ่มคอลัมน์ **"งานที่ส่ง"** (ลิงก์ไฟล์ + คำตอบ)
- เปลี่ยนชื่อ env ของ storage เป็น `SUPABASE_URL` / `SUPABASE_SECRET_KEY` / `SUPABASE_BUCKET` ใช้เฉพาะฝั่ง server ไม่ต้องมี key ฝั่ง browser

**ผลการทดสอบ**
- `npm test` 36/36 (เพิ่ม test ของไฟล์และลายเซ็น storage 8 ข้อ) · `lint` ผ่าน · `build` ผ่าน
- ทดสอบใน Chromium ผ่าน 22/22 ข้อ: ตัวกรองนับถูก, ส่งว่างหรือไฟล์ .exe ถูกปฏิเสธ, ส่งไฟล์ชื่อภาษาไทยหลังกำหนดได้สถานะ "ส่งช้า", ดาวน์โหลดได้ชื่อไฟล์ถูกต้อง, ส่งใหม่แล้วไฟล์เก่าถูกลบ, งานที่ได้คะแนนแล้วส่งไม่ได้, การสอบไม่มีฟอร์มส่ง, **นักศึกษาคนอื่นเปิดไฟล์ไม่ได้ (404)**, ไม่ล็อกอินถูกส่งไปหน้า login, อาจารย์เห็นคำตอบและดาวน์โหลดไฟล์ได้
- อัปโหลดด้วยลายเซ็นปลอมได้ 403

**สิ่งที่ต้องทำเอง (ก่อน push ขึ้น Vercel)**
- [ ] สร้าง bucket `submissions` บน Supabase (ข้อ 9.1)
- [ ] ใส่ `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_BUCKET` บน Vercel แล้ว Redeploy (ข้อ 9.2) ถ้าไม่ใส่ หน้าส่งงานบน production จะขึ้น "ระบบเก็บไฟล์มีปัญหา"

**แก้บั๊กหลัง deploy: ล็อกอินบน Vercel ขึ้น "ลองเข้าสู่ระบบบ่อยเกินไป" ค้าง**
- สาเหตุ: Better Auth หา IP ของผู้ใช้ไม่เจอ จึงรวมทุกคนเป็นกลุ่มเดียว ทำให้ล็อกอินได้แค่ 3 ครั้งต่อ 10 วินาทีทั้งเว็บ และยิ่งกดซ้ำยิ่งโดนบล็อกนานขึ้น
- แก้: ให้อ่าน IP จาก header `x-vercel-forwarded-for` (Vercel ตั้งเอง ปลอมไม่ได้) และผ่อนเกณฑ์ล็อกอินเป็น 10 ครั้งต่อนาทีต่อ IP
- ทดสอบ: IP เดียวกันครั้งที่ 11 ได้ 429 แต่ IP อื่นยังล็อกอินได้ปกติ


#### 11 ธ.ค. 2569 (บ่าย): Phase 3

**เขียนโค้ด**
- `src/lib/validations.ts`: Zod schema ของฟอร์มงาน ข้อความ error ภาษาไทยรายช่อง แปลงเวลาไทยเป็น UTC
- `src/actions/assignment.ts`: Server Actions `createAssignment` / `updateAssignment` / `deleteAssignment`
  - ทุกตัวตรวจ `requireRole("TEACHER")` และตรวจว่าเป็นอาจารย์ของวิชานั้นจริง
  - กฎ: ห้ามลดคะแนนเต็มให้ต่ำกว่าคะแนนที่ให้นักศึกษาไปแล้ว และห้ามย้ายงานไปวิชาอื่น
  - ถ้า validate ไม่ผ่าน ค่าที่กรอกไว้ยังอยู่ ไม่ต้องกรอกใหม่
- หน้า `/teacher`: ตารางงานทั้งหมดของแต่ละวิชา (ประเภท, กำหนด, จำนวนที่ส่ง, จำนวนที่ให้คะแนน, ป้าย "รอให้คะแนน") และปุ่ม **+ สร้างงาน**
- หน้า `/teacher/assignments/new`: ฟอร์มสร้างงาน เลือกวิชาให้อัตโนมัติ และตั้งกำหนดส่งเริ่มต้นเป็นอีก 7 วัน 23:59 น.
- หน้า `/teacher/assignments/[id]`: ตารางสถานะของนักศึกษาทุกคน + ฟอร์มแก้ไข + ลบแบบ 2 ขั้น (ไม่ใช้ `confirm()`) ถ้าเป็นงานของอาจารย์คนอื่นจะได้ 404
- เลือกประเภทเป็นการสอบ (Quiz/กลางภาค/ปลายภาค) แล้วระบบจะเอาติ๊ก "ต้องส่งงานผ่านระบบ" ออกให้อัตโนมัติ
- component ใหม่: `StatusBadge` (ป้ายสถานะ ใช้ร่วมกับฝั่งนักศึกษาใน Phase 4), `AssignmentForm`, `DeleteAssignmentButton`, `ui/textarea`, `ui/native-select`
- **ความเร็ว:** เปิด `cookieCache` ของ Better Auth (5 นาที) ทำให้ไม่ต้อง query session จาก DB ทุกครั้งที่เปลี่ยนหน้า และหน้า `/teacher` ดึงข้อมูลด้วย query เดียว
- ปรับ header และตารางให้พอดีจอมือถือ

**ผลการทดสอบ**
- `npm test` 28/28 (เพิ่ม test ของ validations 5 ข้อ) · `lint` ผ่าน · `build` ผ่าน
- ทดสอบใน Chromium ผ่าน 17/17 ข้อ: สร้างงาน (รวมกรณีกรอกผิด), แก้ไข, ลบ, กฎคะแนนเต็ม, เวลาไทยถูกต้อง, งานที่ลบแล้วได้ 404, นักศึกษาเข้าหน้าอาจารย์ไม่ได้ และหน้ามือถือ

**ข้อควรรู้**
- Next.js 16 เก็บหน้าก่อนหน้าไว้ใน DOM แบบซ่อน (ใช้ตอนกด Back) เวลาเขียน test ด้วย Playwright ให้เลือก element ให้เจาะจง อย่านับ `tbody tr` ทั้งหน้า

#### 11 ธ.ค. 2569: Phase 2

**เขียนโค้ด**
- หน้า `/login`: ฟอร์ม email/password แสดงข้อความ error เป็นภาษาไทย และมีปุ่มบัญชีทดลอง (อาจารย์/นักศึกษา) ที่กดแล้วเข้าสู่ระบบได้ทันที
- `src/proxy.ts` (ชื่อใหม่ของ middleware ใน Next.js 16): ถ้าเข้า `/student` หรือ `/teacher` โดยไม่มี session cookie จะส่งไป `/login?next=...`
- `RoleGuard` ใน layout ของ `/student` และ `/teacher`: ตรวจ session จริงกับ DB ถ้า role ไม่ตรง จะส่งไปหน้าของ role ตัวเอง
- หน้า `/` ส่งไปหน้าแรกตาม role
- `AppShell`: header มีเมนู ชื่อผู้ใช้ ป้าย role และปุ่มออกจากระบบ รองรับมือถือ
- หน้า `/student`: ข้อมูลนักศึกษา (รหัส ชั้นปี สาขา) และการ์ดแต่ละวิชาแสดงเกรด, %, จำนวนงานแยกตามสถานะ
- หน้า `/teacher`: วิชาที่สอน จำนวนนักศึกษา จำนวนงาน และงานที่รอให้คะแนน
- component แบบ shadcn/ui: `button`, `card`, `input`, `label`, `badge` + `components.json` และ theme สี (ใช้ `npx shadcn@latest add <ชื่อ>` เพิ่มตัวอื่นได้เลย)
- `getCurrentUser()` ใช้ `cache()` ของ React ให้ query session แค่ครั้งเดียวต่อ request

**ผลการทดสอบ**
- `npm test` 23/23 · `lint` ผ่าน · `build` ผ่าน
- ทดสอบใน Chromium: ไม่ล็อกอินเข้า `/student` จะถูกส่งไป `/login` · รหัสผิดขึ้นข้อความ "อีเมลหรือรหัสผ่านไม่ถูกต้อง" · ปุ่มบัญชีทดลองเข้าได้ทั้ง 2 role · logout แล้วกลับหน้า login
- นักศึกษาเปิด `/teacher` จะถูกส่งไป `/student` (และกลับกัน) · cookie ปลอมจะถูกส่งไป `/login`
- ตัวเลขใน dashboard ตรงกับ seed: ส่งแล้ว 2 · ส่งช้า 1 · ไม่ส่ง 1 · รอส่ง 1 · สอบมีคะแนน 2 · **74.44% = B** · อาจารย์เห็นรอให้คะแนน 1 ชิ้น

**Deploy ขึ้น Vercel**
- สร้างโปรเจกต์ Vercel (แผน Hobby) เชื่อมกับ GitHub `woraprat-pb/student-performance-tracker` branch `main` ทุกครั้งที่ push จะ deploy ใหม่อัตโนมัติ
- ตั้ง Environment Variables 4 ตัว: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET` (ค่าใหม่ ไม่ใช่ค่าเดียวกับ dev), `BETTER_AUTH_URL`
- ไม่ได้กด Add ใน Optional Integrations (Prisma Postgres / Supabase) เพราะใช้ Supabase ที่มีอยู่แล้ว
- ทดสอบบน production: ล็อกอินได้ทั้ง 2 role และตัวเลขใน dashboard ตรงกับ seed

**ปัญหาที่เจอและวิธีแก้**
| ปัญหา | วิธีแก้ |
|---|---|
| ชื่อ `student-performance-tracker.vercel.app` มีคนใช้แล้ว Vercel เลยให้ URL เป็น `...-five.vercel.app` ทำให้ไม่ตรงกับ `BETTER_AUTH_URL` และล็อกอินไม่ได้ | แก้ `BETTER_AUTH_URL` ให้ตรงกับ URL จริง แล้วกด **Redeploy** (ค่า env ใหม่ใช้ได้กับการ deploy ครั้งถัดไปเท่านั้น) |
| วาง env ทั้งไฟล์แล้วได้ `BETTER_AUTH_SECRET=change-me...` และ `BETTER_AUTH_URL=http://localhost:3000` ติดมา | กดรูปตาเพื่อเช็กค่าทุกตัวก่อน deploy |
| เว็บช้า | Vercel ตั้ง Function Region เริ่มต้นไว้ที่สหรัฐฯ แต่ DB อยู่สิงคโปร์ แก้ที่ Settings → Functions → **Function Region = Singapore (sin1)** แล้ว Redeploy |
| Next.js 16 เปิด `cacheComponents` ไว้ตั้งแต่ต้น การอ่าน session หรือ query DB นอก `<Suspense>` จะ error | ครอบ `RoleGuard` ด้วย `<Suspense>` ใน layout ทำให้ทุกหน้าใต้ `/student` และ `/teacher` query ได้เลย |
| logout แล้วกลับมาหน้า login ปุ่มค้างที่ "กำลังเข้าสู่ระบบ..." (Next.js 16 เก็บ state ของหน้าเดิมไว้) | ล้าง state หลังล็อกอินสำเร็จ |

**งานที่ยังค้าง (ความปลอดภัย)**
- [ ] สร้าง `BETTER_AUTH_SECRET` ใหม่บน Vercel (ค่าเดิมเคยแสดงในภาพหน้าจอ) แล้ว Redeploy
- [ ] Reset database password บน Supabase แล้วอัปเดตทั้งใน `.env` และบน Vercel
- [ ] เปลี่ยน `BETTER_AUTH_SECRET` ใน `.env` บนเครื่องเป็นค่าสุ่ม
- [ ] จำกัดสิทธิ์ Vercel บน GitHub เป็น *Only select repositories*

**Phase ถัดไปจะปรับความเร็ว:** เปิด cookie cache ของ Better Auth และลดจำนวนรอบที่ query ฐานข้อมูลต่อหน้า

#### 11 ธ.ค. 2569: Phase 0–1

**เขียนโค้ด**
- สร้างโปรเจกต์ Next.js 16 + TypeScript + Tailwind v4 ใช้ฟอนต์ไทย IBM Plex Sans Thai จาก npm (ไม่ต้องโหลดจาก Google ตอน build)
- เขียน Prisma schema ครบ 9 ตาราง ได้แก่ `user`, `session`, `account`, `verification` (ของ Better Auth) และ `course`, `enrollment`, `assignment`, `submission`, `note` (ของระบบ) พร้อม migration `init`
- เขียน seed ที่รันซ้ำได้: บัญชีอาจารย์ 1 + นักศึกษา 1, วิชา CS201, งาน 8 ชิ้นครอบคลุมทุกสถานะ และโน้ตทั้งสองฝั่ง 5 ข้อความ
- ตั้งค่า Better Auth แบบ email/password ปิดการสมัครเอง และเพิ่ม `role`/`studentCode`/`yearLevel`/`major` เป็น field ที่ผู้ใช้แก้เองไม่ได้
- เขียนตัวช่วยตรวจสิทธิ์ `src/lib/permissions.ts`: `getCurrentUser`, `requireRole`, `assertTeacherOfCourse`, `assertEnrolled`
- เขียน logic `status.ts` (สถานะการส่ง/การสอบ), `grade.ts` (เปอร์เซ็นต์และเกรด) และ `date.ts` (เวลาไทย) พร้อม unit test 23 ข้อ
- เพิ่ม `AGENTS.md` / `CLAUDE.md` เป็นกฎสำหรับ AI ที่ช่วยเขียนโค้ดต่อ

**ผลการทดสอบ** (บน PostgreSQL 16)
- `npm test` ผ่าน 23/23 · `npm run lint` ผ่าน · `npm run build` ผ่าน
- `prisma migrate dev` + `prisma db seed` ผ่าน และรัน seed ซ้ำได้โดยไม่ error
- ทดสอบผ่าน API: ล็อกอินนักศึกษา/อาจารย์ได้ (200), รหัสผิดได้ 401, สมัครบัญชีเองถูกปฏิเสธ (`EMAIL_PASSWORD_SIGN_UP_DISABLED`), session ส่ง `role` และ `yearLevel` กลับมาถูกต้อง

**ตั้งค่าบนเครื่อง + Cloud**
- สร้าง Supabase project `student-performance-tracker` (region Singapore) แล้วใส่ `DATABASE_URL` / `DIRECT_URL` จากแท็บ **Connect → ORM → Prisma**
- รัน `prisma migrate deploy` และ `prisma db seed` บน Supabase สำเร็จ
- เปิด `npm run dev` ที่ http://localhost:3000 ได้
- Push ขึ้น GitHub `woraprat-pb/student-performance-tracker`

**ปัญหาที่เจอและวิธีแก้**
| ปัญหา | วิธีแก้ |
|---|---|
| `npm i prisma` ได้ Prisma 8 (RC) ที่ config ต่างจากเดิม | ล็อกเวอร์ชันเป็น `prisma@6` และ `@prisma/client@6` |
| Auth.js ไม่แนะนำให้ใช้กับโปรเจกต์ใหม่แล้ว (ทีมย้ายไปดูแล Better Auth) | เปลี่ยนมาใช้ Better Auth |
| `vitest` ติดตั้งไม่ได้เพราะ `@types/node@20` ชนกับ peer dependency | อัปเป็น `@types/node@^22` |
| `.gitignore` เดิม (`.env*`) บล็อก `.env.example` ไปด้วย | เพิ่มบรรทัด `!.env.example` |
| `git push` ได้ 403 *Permission denied to <บัญชีอื่น>* | Windows จำบัญชี GitHub เก่าไว้ ลบด้วย `cmdkey /delete:git:https://github.com` แล้ว push ใหม่ |

**ข้อควรรู้สำหรับ Phase ถัดไป**
- Next.js 16 เปลี่ยนชื่อ `middleware.ts` เป็น **`proxy.ts`** แล้ว
- ยังไม่ได้ติดตั้ง shadcn/ui ให้รัน `npx shadcn@latest init` ตอนเริ่ม Phase 2
- Supabase เปลี่ยนชื่อ key เป็น **publishable key** / **secret key** (เดิมชื่อ anon / service_role) ต้องแก้ชื่อตัวแปรใน `.env` ตอน Phase 4
- หลัง setup เสร็จ ควร reset รหัสผ่าน database ใน Supabase แล้วอัปเดต `.env`

---

## สารบัญ

1. [ความต้องการของระบบ (Requirements)](#1-ความต้องการของระบบ-requirements)
2. [Tech Stack และเหตุผลที่เลือก](#2-tech-stack-และเหตุผลที่เลือก)
3. [สถาปัตยกรรมระบบ (System Architecture)](#3-สถาปัตยกรรมระบบ-system-architecture)
4. [การออกแบบฐานข้อมูล](#4-การออกแบบฐานข้อมูล)
5. [Business Logic สำคัญ](#5-business-logic-สำคัญ)
6. [หน้าจอและสิทธิ์การใช้งาน](#6-หน้าจอและสิทธิ์การใช้งาน)
7. [โครงสร้างโฟลเดอร์](#7-โครงสร้างโฟลเดอร์)
8. [ลำดับการพัฒนา (ทำอะไรก่อน-หลัง)](#8-ลำดับการพัฒนา-ทำอะไรก่อน-หลัง)
9. [การ Deploy แบบละเอียด](#9-การ-deploy-แบบละเอียด)
10. [การรันบนเครื่องตัวเอง](#10-การรันบนเครื่องตัวเอง)
11. [การทดสอบ](#11-การทดสอบ)
12. [การส่งงานขึ้น Google Drive](#12-การส่งงานขึ้น-google-drive)

---

## 1. ความต้องการของระบบ (Requirements)

### 1.1 จับคู่โจทย์กับฟีเจอร์

| สิ่งที่โจทย์ต้องการ | ฟีเจอร์ในระบบ |
|---|---|
| ข้อมูลนักศึกษา (เช่น ชั้นปี) | โปรไฟล์นักศึกษา: รหัสนักศึกษา, ชื่อ, ชั้นปี, สาขา |
| รายการงานที่อาจารย์มอบหมาย | อาจารย์สร้างงาน/การสอบได้ แบ่งประเภทเป็น การบ้าน, Quiz, กลางภาค, ปลายภาค, โปรเจกต์ |
| วันกำหนดส่ง | แต่ละงานมี `dueDate` และแสดงจำนวนวันที่เหลือ |
| สถานะการส่ง (ยังไม่ส่ง / ส่งแล้ว / ส่งช้า) | ระบบคำนวณสถานะให้อัตโนมัติจากเวลาส่งเทียบกับวันกำหนดส่ง |
| อาจารย์ให้คะแนน | อาจารย์กรอกคะแนนเต็ม/คะแนนที่ได้ ระบบคำนวณเปอร์เซ็นต์และเกรด |
| โน้ตทั้งสองฝั่ง | มีช่องโน้ตแบบ thread ต่อ (งาน × นักศึกษา) ทั้งนักศึกษาและอาจารย์เขียนได้ |

### 1.2 ฟีเจอร์ฝั่งนักศึกษา

- ล็อกอินและดูโปรไฟล์ของตัวเอง
- Dashboard: คะแนนรวม, เกรดโดยประมาณ, จำนวนงานแยกตามสถานะ, งานที่ใกล้ถึงกำหนดส่ง
- ดูรายการงานทั้งหมด กรองตามสถานะหรือประเภทได้
- ส่งงาน: พิมพ์คำตอบ และ/หรือ แนบไฟล์ (PDF, รูปภาพ, DOCX ไม่เกิน 10 MB) ส่งใหม่ทับได้จนกว่าอาจารย์จะให้คะแนน
- ดูคะแนนและโน้ตจากอาจารย์ และเขียนโน้ตตอบกลับ

### 1.3 ฟีเจอร์ฝั่งอาจารย์ (แบบง่าย)

- ล็อกอินแล้วดูรายวิชาที่สอน
- สร้าง แก้ไข และลบงานหรือการสอบ
- ดูรายการงานที่นักศึกษาส่ง พร้อมสถานะ และเปิดไฟล์ได้
- ให้คะแนน (ทั้งงานที่ส่งไฟล์ และการสอบที่ไม่ต้องส่งไฟล์)
- เขียนโน้ตประกอบการประเมิน
- ดูหน้าสรุปผลของนักศึกษาแต่ละคน

### 1.4 Non-functional Requirements

- **Deploy ใช้งานได้ทันที:** เปิดลิงก์แล้วล็อกอินด้วยบัญชี demo ได้เลย
- **Responsive:** ใช้บนมือถือได้
- **Security:** ตรวจสิทธิ์ที่ฝั่ง server ทุกครั้ง นักศึกษาเห็นแค่ข้อมูลของตัวเอง และไฟล์ไม่เปิดเป็น public
- **Timezone:** เก็บเวลาเป็น UTC ในฐานข้อมูล แล้วแสดงผลเป็นเวลาไทย (Asia/Bangkok)

---

## 2. Tech Stack และเหตุผลที่เลือก

| ส่วน | เทคโนโลยี | เหตุผล |
|---|---|---|
| Framework | **Next.js 16 (App Router) + TypeScript** | ทำได้ทั้ง frontend และ backend ในโปรเจกต์เดียว deploy บน Vercel ง่าย |
| UI | **Tailwind CSS v4 + shadcn/ui** + ฟอนต์ IBM Plex Sans Thai | ได้ component สวยและพร้อมใช้ ทำ responsive ง่าย |
| Database | **PostgreSQL (Supabase)** | มี free tier และเป็น relational DB ที่เหมาะกับข้อมูลที่มีความสัมพันธ์กันเยอะ |
| ORM | **Prisma 6** | type-safe, มีระบบ migration และ seed ข้อมูลได้ (ล็อกไว้ที่ v6 เพราะ `npm i prisma` เฉยๆ จะได้ v8 ที่ยังเป็น RC) |
| Auth | **Better Auth** (email + password) | library ที่ทีม Auth.js แนะนำสำหรับโปรเจกต์ใหม่ เก็บ user/session ในฐานข้อมูลเราเอง เพิ่ม field `role` ได้ และใช้คู่กับ Prisma ได้ตรงๆ |
| File Storage | **Supabase Storage** (private bucket) | เก็บไฟล์งาน และเปิดดูผ่าน signed URL ที่มีอายุจำกัด |
| Validation | **Zod** | ตรวจ input ทั้งในฟอร์มและที่ server |
| Charts | **Recharts** | กราฟคะแนนใน Dashboard |
| Testing | **Vitest** | ทดสอบ logic คำนวณสถานะและเกรด |
| Hosting | **Vercel** (แอป) + **Supabase** (DB/Storage) | ใช้ฟรี, ได้ HTTPS อัตโนมัติ, deploy ทุกครั้งที่ push ขึ้น GitHub |

---

## 3. สถาปัตยกรรมระบบ (System Architecture)

### 3.1 ภาพรวม

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser (PC / Mobile)"]
        UI["Next.js Pages<br/>React Server + Client Components"]
    end

    subgraph Vercel["☁️ Vercel"]
        SC["Server Components<br/>(ดึงข้อมูลแสดงผล)"]
        SA["Server Actions<br/>(สร้าง/แก้ไข/ให้คะแนน)"]
        AUTH["Better Auth<br/>/api/auth/*"]
        LIB["lib/<br/>status.ts · grade.ts · permissions.ts"]
    end

    subgraph Supabase["🗄️ Supabase"]
        DB[("PostgreSQL")]
        ST[("Storage<br/>bucket: submissions (private)")]
    end

    UI -->|HTTP / RSC| SC
    UI -->|form submit| SA
    UI -->|login| AUTH
    SC --> LIB
    SA --> LIB
    SC -->|Prisma| DB
    SA -->|Prisma| DB
    AUTH -->|Prisma| DB
    SA -->|"สร้าง signed upload URL<br/>(service role key)"| ST
    UI -->|"อัปโหลดไฟล์ตรงด้วย signed URL"| ST
```

### 3.2 หลักการออกแบบ

1. **Monolith ใน Next.js:** โปรเจกต์ขนาดนี้ไม่จำเป็นต้องแยก backend ใช้ Server Components อ่านข้อมูล และใช้ Server Actions เขียนข้อมูล
2. **Prisma เป็นช่องทางเดียวในการเข้าถึง DB:** ทุก query ผ่าน `src/lib/prisma.ts`
3. **ตรวจสิทธิ์ 2 ชั้น**
   - ชั้นหน้าเว็บ: `layout.tsx` ของ `/student` และ `/teacher` เช็ก session และ role ถ้าไม่ผ่านจะ redirect
   - ชั้นข้อมูล: ทุก Server Action เรียก `requireRole()` และเช็กความเป็นเจ้าของข้อมูลซ้ำ **(สำคัญที่สุด เพราะ Server Action เรียกตรงได้)**
4. **สถานะการส่งไม่เก็บใน DB:** คำนวณจาก `submittedAt` เทียบกับ `dueDate` ทุกครั้ง ข้อมูลจึงไม่มีทางขัดกันเอง เช่น อาจารย์เลื่อนวันส่ง สถานะก็เปลี่ยนตามทันที
5. **อัปโหลดไฟล์ตรงไปที่ Storage:** Vercel จำกัดขนาด request ของ function ไว้ (ประมาณ 4.5 MB) จึงให้ server ออกแค่ *signed upload URL* แล้วให้ browser อัปโหลดไฟล์ไปที่ Supabase เอง

### 3.3 Flow การส่งงาน (Sequence)

```mermaid
sequenceDiagram
    actor S as นักศึกษา
    participant B as Browser
    participant A as Server Action
    participant DB as PostgreSQL
    participant ST as Supabase Storage

    S->>B: เลือกไฟล์ + กด "ส่งงาน"
    B->>A: createUploadUrl(assignmentId, fileName)
    A->>A: requireRole(STUDENT) + เช็กว่าลงทะเบียนวิชานี้
    A->>DB: ตรวจว่ายังไม่ถูกให้คะแนน
    A->>ST: createSignedUploadUrl(path)
    ST-->>A: { path, token }
    A-->>B: { path, token }
    B->>ST: uploadToSignedUrl(path, token, file)
    ST-->>B: OK
    B->>A: submitAssignment({ assignmentId, path, textAnswer })
    A->>DB: upsert Submission (submittedAt = now)
    A-->>B: สำเร็จ → revalidatePath()
    B-->>S: แสดงสถานะ "ส่งแล้ว" หรือ "ส่งช้า"
```

### 3.4 Flow การให้คะแนน

```mermaid
sequenceDiagram
    actor T as อาจารย์
    participant A as Server Action
    participant DB as PostgreSQL
    T->>A: gradeSubmission({ assignmentId, studentId, score })
    A->>A: requireRole(TEACHER) + เช็กว่าเป็นอาจารย์ของวิชานี้
    A->>A: Zod: 0 ≤ score ≤ maxScore
    A->>DB: upsert Submission (score, gradedAt = now)
    Note over A,DB: การสอบที่ไม่มีการส่งไฟล์ จะสร้าง Submission ใหม่<br/>โดย submittedAt = null
    A-->>T: สำเร็จ
```

---

## 4. การออกแบบฐานข้อมูล

### 4.1 ER Diagram

```mermaid
erDiagram
    User ||--o{ Course : "teaches"
    User ||--o{ Enrollment : "enrolls"
    Course ||--o{ Enrollment : "has"
    Course ||--o{ Assignment : "has"
    Assignment ||--o{ Submission : "receives"
    User ||--o{ Submission : "submits"
    Assignment ||--o{ Note : "has"
    User ||--o{ Note : "writes"
    User ||--o{ Session : "Better Auth"
    User ||--o{ Account : "Better Auth (เก็บรหัสผ่าน)"

    User {
        string id PK
        string email UK
        string name
        enum role "STUDENT | TEACHER"
        string studentCode UK "เฉพาะนักศึกษา"
        int yearLevel "ชั้นปี 1-4"
        string major
    }
    Course {
        string id PK
        string code UK
        string name
        string semester
        string teacherId FK
    }
    Enrollment {
        string courseId PK,FK
        string studentId PK,FK
    }
    Assignment {
        string id PK
        string courseId FK
        string title
        enum type "HOMEWORK | QUIZ | MIDTERM | FINAL | PROJECT"
        boolean requiresSubmission
        datetime dueDate
        float maxScore
        float weight
    }
    Submission {
        string id PK
        string assignmentId FK
        string studentId FK
        string textAnswer
        string filePath
        datetime submittedAt "null = ยังไม่ส่ง/การสอบ"
        float score "null = ยังไม่ให้คะแนน"
        datetime gradedAt
    }
    Note {
        string id PK
        string assignmentId FK
        string studentId FK "โน้ตนี้เกี่ยวกับนักศึกษาคนไหน"
        string authorId FK "ใครเขียน"
        string content
        datetime createdAt
    }
```

### 4.2 Prisma Schema

ดูฉบับเต็มที่ [`prisma/schema.prisma`](prisma/schema.prisma) แบ่งเป็น 2 กลุ่ม:

| กลุ่ม | ตาราง | หมายเหตุ |
|---|---|---|
| Better Auth | `user`, `session`, `account`, `verification` | รูปแบบตามที่ Better Auth กำหนด รหัสผ่าน (แฮชแล้ว) อยู่ใน `account.password` ไม่ได้อยู่ใน `user` และ `user` มี field เพิ่มคือ `role`, `studentCode`, `yearLevel`, `major` |
| ระบบของเรา | `course`, `enrollment`, `assignment`, `submission`, `note` | ตาม ER Diagram ข้างบน |

ทุก model ใช้ `@@map("ชื่อตัวเล็ก")` ชื่อตารางใน PostgreSQL จึงเป็นตัวพิมพ์เล็กทั้งหมด เวลาเขียน SQL เองจะได้ไม่ต้องใส่เครื่องหมายคำพูด

### 4.3 เหตุผลของการออกแบบ

- **มีตาราง `Course` และ `Enrollment`** แม้โจทย์ให้ทำนักศึกษาคนเดียว เพื่อให้ขยายเป็นหลายคนหรือหลายวิชาได้โดยไม่ต้องแก้ schema
- **`Submission` มี `@@unique([assignmentId, studentId])`:** การส่งใหม่จึงเป็นการ `upsert` ไม่ใช่การสร้างแถวซ้ำ
- **`submittedAt` เป็น nullable:** การสอบในห้องไม่มีการส่งไฟล์ อาจารย์จึงกรอกคะแนนได้โดยตรง (สร้างแถวที่ `submittedAt = null` แต่มี `score`)
- **`Note` แยกเป็นตาราง** แทนที่จะเป็นแค่ field เพื่อให้คุยกันได้หลายข้อความแบบ thread และรู้ว่าใครเขียน เมื่อไหร่
- **โน้ตผูกกับ `assignmentId + studentId`** ไม่ได้ผูกกับ `Submission` เพื่อให้นักศึกษาเขียนโน้ตได้แม้ยังไม่ได้ส่งงาน เช่น "ขอส่งช้า 1 วัน เพราะป่วย"

---

## 5. Business Logic สำคัญ

### 5.1 สถานะการส่ง (`src/lib/status.ts`)

| สถานะ | เงื่อนไข | สีที่แสดง |
|---|---|---|
| `NOT_SUBMITTED` ยังไม่ส่ง | ไม่มี `submittedAt` และยังไม่ถึงกำหนด | เทา |
| `MISSING` เลยกำหนด/ไม่ส่ง | ไม่มี `submittedAt` และเลยกำหนดแล้ว | แดง |
| `SUBMITTED` ส่งแล้ว | `submittedAt ≤ dueDate` | เขียว |
| `LATE` ส่งช้า | `submittedAt > dueDate` | ส้ม |
| + ป้าย `GRADED` | `score != null` (แสดงคู่กับสถานะข้างบน) | น้ำเงิน |

```ts
export type SubmissionStatus = "NOT_SUBMITTED" | "MISSING" | "SUBMITTED" | "LATE";

export function getSubmissionStatus(
  dueDate: Date,
  submittedAt: Date | null | undefined,
  now: Date = new Date(),
): SubmissionStatus {
  if (!submittedAt) return now > dueDate ? "MISSING" : "NOT_SUBMITTED";
  return submittedAt > dueDate ? "LATE" : "SUBMITTED";
}
```

> สำหรับงานที่ `requiresSubmission = false` (การสอบ) ใช้ `getExamStatus()` แทน ได้สถานะ `UPCOMING` ยังไม่ถึงวันสอบ / `AWAITING_SCORE` รอคะแนน / `SCORED` มีคะแนนแล้ว

### 5.2 การคำนวณเกรด (`src/lib/grade.ts`)

- **แบบไม่ถ่วงน้ำหนัก** (ทุกงานมี `weight = 0`): `% = Σscore / ΣmaxScore × 100` คิดเฉพาะงานที่ให้คะแนนแล้ว
- **แบบถ่วงน้ำหนัก** (มีงานที่ `weight > 0`): `% = Σ(score/maxScore × weight) / Σweight × 100` คิดเฉพาะงานที่ให้คะแนนแล้ว
- แปลงเป็นเกรดตามเกณฑ์มาตรฐานไทย ปรับได้ใน config

| % | ≥80 | ≥75 | ≥70 | ≥65 | ≥60 | ≥55 | ≥50 | <50 |
|---|---|---|---|---|---|---|---|---|
| เกรด | A | B+ | B | C+ | C | D+ | D | F |

```ts
const SCALE = [
  [80, "A"], [75, "B+"], [70, "B"], [65, "C+"],
  [60, "C"], [55, "D+"], [50, "D"], [0, "F"],
] as const;

export function toLetterGrade(percent: number) {
  return SCALE.find(([min]) => percent >= min)![1];
}

type Item = { score: number | null; maxScore: number; weight: number };

export function calcPercent(items: Item[]): number | null {
  const graded = items.filter((i) => i.score !== null);
  if (graded.length === 0) return null;
  const weighted = graded.some((i) => i.weight > 0);
  if (!weighted) {
    const got = graded.reduce((s, i) => s + i.score!, 0);
    const max = graded.reduce((s, i) => s + i.maxScore, 0);
    return (got / max) * 100;
  }
  const w = graded.reduce((s, i) => s + i.weight, 0);
  const got = graded.reduce((s, i) => s + (i.score! / i.maxScore) * i.weight, 0);
  return (got / w) * 100;
}
```

### 5.3 กฎทางธุรกิจอื่นๆ

- นักศึกษา **ส่งใหม่ทับได้** จนกว่าจะถูกให้คะแนน (`score != null` แล้วล็อก)
- **ส่งหลังกำหนดได้** แต่จะถูกทำเครื่องหมาย `LATE` ระบบไม่หักคะแนนอัตโนมัติ ให้อาจารย์ตัดสินเอง
- คะแนนต้องอยู่ในช่วง `0 ≤ score ≤ maxScore` ตรวจด้วย Zod ที่ server
- ถ้าอาจารย์ลดค่า `maxScore` ให้ต่ำกว่าคะแนนที่ให้ไปแล้ว ระบบจะปฏิเสธการแก้ไข
- ไฟล์ที่รับ: `.pdf .png .jpg .jpeg .docx .zip` ไม่เกิน 10 MB (ตรวจทั้งฝั่ง browser และ server)

---

## 6. หน้าจอและสิทธิ์การใช้งาน

### 6.1 Routes

| Path | Role | หน้าที่ |
|---|---|---|
| `/login` | ทุกคน | หน้าล็อกอิน แล้วพาไป dashboard ตาม role |
| `/signup` | ทุกคน | สมัครสมาชิก (นักศึกษา / อาจารย์) |
| `/demo` | ทุกคน | เข้าสู่ระบบด้วยบัญชีทดลอง |
| `/pending` | อาจารย์ที่รออนุมัติ | แจ้งสถานะรออนุมัติ/ถูกปฏิเสธ |
| `/teacher/approvals` | ผู้ดูแลระบบ (`ADMIN_EMAILS`) | อนุมัติ/ปฏิเสธ/ระงับบัญชีอาจารย์ |
| `/teacher/courses/new` | TEACHER | สร้างวิชา (ได้รหัสเข้าเรียนอัตโนมัติ) |
| `/student` | STUDENT | Dashboard: โปรไฟล์, % และเกรด, กราฟคะแนน, งานใกล้ถึงกำหนด |
| `/student/assignments` | STUDENT | รายการงานทั้งหมด กรองตามสถานะ/ประเภท/วิชา |
| `/student/assignments/[id]` | STUDENT | รายละเอียดงาน, ฟอร์มส่งงาน, คะแนน, thread โน้ต |
| `/teacher` | TEACHER | ภาพรวม: วิชาที่สอน, งานที่รอให้คะแนน |
| `/teacher/assignments/new` | TEACHER | สร้างงาน/การสอบ |
| `/teacher/assignments/[id]` | TEACHER | แก้ไขงาน + ตารางนักศึกษาทุกคนพร้อมสถานะ |
| `/teacher/assignments/[id]/students/[studentId]` | TEACHER | ดูงานที่ส่ง, เปิดไฟล์, ให้คะแนน, thread โน้ต |
| `/teacher/students/[studentId]` | TEACHER | สรุปผลการเรียนของนักศึกษาคนนั้น |

### 6.2 Server Actions

| Action | Role | ตรวจสอบอะไรบ้าง |
|---|---|---|
| `createAssignment` / `updateAssignment` / `deleteAssignment` | TEACHER | เป็นอาจารย์ของวิชานั้น |
| `createUploadUrl` | STUDENT | ลงทะเบียนวิชานั้น, งานต้องส่งไฟล์, ยังไม่ถูกให้คะแนน |
| `submitAssignment` | STUDENT | เหมือนข้างบน + `path` ต้องขึ้นต้นด้วย `{assignmentId}/{studentId}/` |
| `gradeSubmission` | TEACHER | เป็นอาจารย์ของวิชา, คะแนนอยู่ในช่วงที่กำหนด |
| `addNote` | ทั้งสอง | นักศึกษา: `studentId` ต้องเป็นตัวเอง / อาจารย์: ต้องสอนวิชานั้น |
| `getFileUrl` | ทั้งสอง | เจ้าของงาน หรืออาจารย์ของวิชา → ได้ signed URL อายุ 60 วินาที |

### 6.3 Permission Matrix

| การกระทำ | นักศึกษา | อาจารย์ |
|---|:-:|:-:|
| ดูงานในวิชาที่ลงทะเบียน | ✅ | ✅ (วิชาที่สอน) |
| สร้าง/แก้ไข/ลบงาน | ❌ | ✅ |
| ส่งงาน | ✅ (ของตัวเอง) | ❌ |
| ดูงานที่ส่งของคนอื่น | ❌ | ✅ |
| ให้คะแนน | ❌ | ✅ |
| เขียนโน้ต | ✅ (เรื่องของตัวเอง) | ✅ |

---

## 7. โครงสร้างโฟลเดอร์

```
student-performance-tracker/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/              # สร้างโดย prisma migrate
│   └── seed.ts                  # บัญชี demo + ข้อมูลตัวอย่าง
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx             # redirect ไป /login หรือ dashboard
│   │   ├── login/page.tsx
│   │   ├── api/auth/[...all]/route.ts   # endpoint ของ Better Auth
│   │   ├── student/
│   │   │   ├── layout.tsx       # guard: role = STUDENT
│   │   │   ├── page.tsx
│   │   │   └── assignments/
│   │   │       ├── page.tsx
│   │   │       └── [id]/page.tsx
│   │   └── teacher/
│   │       ├── layout.tsx       # guard: role = TEACHER
│   │       ├── page.tsx
│   │       ├── assignments/
│   │       │   ├── new/page.tsx
│   │       │   └── [id]/
│   │       │       ├── page.tsx
│   │       │       └── students/[studentId]/page.tsx
│   │       └── students/[studentId]/page.tsx
│   ├── actions/                 # Server Actions ("use server")
│   │   ├── assignment.ts
│   │   ├── submission.ts
│   │   ├── grade.ts
│   │   └── note.ts
│   ├── components/
│   │   ├── ui/                  # shadcn/ui
│   │   ├── status-badge.tsx
│   │   ├── score-chart.tsx
│   │   ├── note-thread.tsx
│   │   └── submit-form.tsx
│   ├── lib/
│   │   ├── prisma.ts            # PrismaClient singleton
│   │   ├── auth.ts              # Better Auth (server)
│   │   ├── auth-client.ts       # Better Auth (client)
│   │   ├── permissions.ts       # requireRole, assertTeacherOfCourse, ...
│   │   ├── supabase-admin.ts    # ใช้ service role key (server เท่านั้น)
│   │   ├── status.ts
│   │   ├── grade.ts
│   │   ├── date.ts              # format เวลาไทย
│   │   └── validations.ts       # Zod schemas
├── tests/
│   ├── status.test.ts
│   └── grade.test.ts
├── .env.example
├── vitest.config.mts
├── package.json
└── README.md
```

---

## 8. ลำดับการพัฒนา (ทำอะไรก่อน-หลัง)

> **หลักคิด:** ทำ **ฐานข้อมูล → ล็อกอิน → ฝั่งอาจารย์สร้างงาน → ฝั่งนักศึกษาส่งงาน → ให้คะแนน → โน้ต → Dashboard → ทดสอบ → Deploy**
> ต้องทำตามลำดับนี้ เพราะนักศึกษาจะส่งงานได้ก็ต่อเมื่อมีงานอยู่แล้ว และอาจารย์จะให้คะแนนได้ก็ต่อเมื่อมีงานที่ส่งมาแล้ว
> **แนะนำให้ deploy ครั้งแรกตั้งแต่ Phase 2** อย่ารอทำตอนท้าย จะได้เจอปัญหา deploy เร็วๆ

```mermaid
gantt
    title แผนการพัฒนา (ประมาณ 8–10 วัน)
    dateFormat  YYYY-MM-DD
    axisFormat  วัน %d
    section พื้นฐาน
    Phase 0 Setup โปรเจกต์          :p0, 2026-01-01, 1d
    Phase 1 Database + Seed         :p1, after p0, 1d
    Phase 2 Auth + Deploy ครั้งแรก   :p2, after p1, 1d
    section ฟีเจอร์
    Phase 3 อาจารย์จัดการงาน         :p3, after p2, 1d
    Phase 4 นักศึกษาส่งงาน           :p4, after p3, 2d
    Phase 5 ให้คะแนน + โน้ต          :p5, after p4, 1d
    Phase 6 Dashboard               :p6, after p5, 1d
    section ส่งมอบ
    Phase 7 ทดสอบ + เก็บงาน          :p7, after p6, 1d
    Phase 8 Deploy จริง + ส่งงาน     :p8, after p7, 1d
```

---

### Phase 0: เตรียมเครื่องมือและสร้างโปรเจกต์

**สิ่งที่ต้องมี:** Node.js LTS, Git, บัญชี GitHub, บัญชี Supabase, บัญชี Vercel และ VS Code

```bash
# 1) สร้างโปรเจกต์
npx create-next-app@latest student-performance-tracker \
  --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd student-performance-tracker

# 2) ติดตั้ง dependencies
#    ⚠️ ต้องระบุ @6 เพราะ npm i prisma เฉยๆ จะได้ Prisma 8 ที่ยังเป็น RC
npm i -D prisma@6 tsx vitest @types/node@^22
npm i @prisma/client@6 better-auth zod @supabase/supabase-js recharts server-only @fontsource/ibm-plex-sans-thai

# 3) shadcn/ui (ทำตอนเริ่ม Phase 2 ที่เริ่มทำหน้า UI)
npx shadcn@latest init
npx shadcn@latest add button card input label textarea select table badge dialog form sonner tabs

# 4) Git
git init && git add . && git commit -m "chore: init project"
```

สร้าง repo บน GitHub แล้ว push ขึ้นไป

**Done เมื่อ:** `npm run dev` แล้วเปิด `http://localhost:3000` ได้

---

### Phase 1: ฐานข้อมูลและข้อมูลตัวอย่าง

1. **สร้างโปรเจกต์บน Supabase**
   - เลือก region **Southeast Asia (Singapore)** จะได้ latency ต่ำ
   - จดรหัสผ่านฐานข้อมูลไว้
2. **คัดลอก Connection String:** ไปที่ Supabase → Project → **Connect** → แท็บ **ORM** → เลือก **Prisma** (ไม่ต้องทำตามขั้นตอนในแท็บ Framework) แล้วเอามา 2 ค่า
   - **Transaction pooler** (port `6543`) ใช้เป็น `DATABASE_URL` และต่อท้ายด้วย `?pgbouncer=true&connection_limit=1`
   - เปลี่ยน `[YOUR-PASSWORD]` เป็นรหัสผ่านจริง **รวมถึงลบวงเล็บ `[ ]` ออก** (ถ้ารหัสมีอักขระพิเศษ `@ # / ? %` ให้ reset เป็นรหัสที่มีแค่ตัวอักษรกับตัวเลข)
   - **Direct / Session** (port `5432`) ใช้เป็น `DIRECT_URL`
3. **สร้างไฟล์ `.env`** (ใส่ไว้ใน `.gitignore`) และ `.env.example` (ไม่มีค่าจริง ใช้ commit ขึ้น repo)
   ```env
   DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
   DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
   BETTER_AUTH_SECRET="ข้อความสุ่มอย่างน้อย 32 ตัวอักษร (สร้างด้วยคำสั่งด้านล่าง)"
   BETTER_AUTH_URL="http://localhost:3000"
   # Phase 4: ที่เก็บไฟล์ (ไม่ใส่ก็ได้ตอนพัฒนา ระบบจะใช้ .uploads/ บนเครื่องแทน)
   SUPABASE_URL="https://[ref].supabase.co"
   SUPABASE_SECRET_KEY="sb_secret_...ห้ามขึ้น client และห้าม commit..."
   SUPABASE_BUCKET="submissions"
   ```
   สร้าง secret (ใช้ได้ทั้ง Windows และ Mac):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
4. **เขียน schema** ตามข้อ 4.2 แล้วรัน
   ```bash
   npx prisma init            # ถ้ายังไม่มีโฟลเดอร์ prisma/
   npx prisma migrate dev --name init
   ```
5. **สร้าง `src/lib/prisma.ts`** (singleton เพื่อกันปัญหา connection ล้นตอน hot reload)
   ```ts
   import { PrismaClient } from "@prisma/client";
   const g = globalThis as unknown as { prisma?: PrismaClient };
   export const prisma = g.prisma ?? new PrismaClient();
   if (process.env.NODE_ENV !== "production") g.prisma = prisma;
   ```
6. **เขียน `prisma/seed.ts`** ให้สร้างข้อมูลเหล่านี้
   - อาจารย์ 1 คน และนักศึกษา 1 คน (ชั้นปี 2 สาขาวิทยาการคอมพิวเตอร์) โดยแฮชรหัสผ่านด้วย `hashPassword()` จาก `better-auth/crypto` แล้วบันทึกลงตาราง `account` (`providerId = "credential"`)
   - วิชา 1–2 วิชา และ Enrollment
   - งานประมาณ 6 ชิ้นที่ครอบคลุมทุกสถานะ: ส่งตรงเวลา+ได้คะแนนแล้ว, ส่งช้า, เลยกำหนดไม่ส่ง, ยังไม่ถึงกำหนด, Midterm ที่มีคะแนน, Final ที่ยังไม่สอบ
   - โน้ตตัวอย่าง 2–3 ข้อความ
   - ใช้ `upsert` เพื่อให้รันซ้ำได้โดยไม่เกิด error

   เพิ่มใน `package.json`
   ```json
   "prisma": { "seed": "tsx prisma/seed.ts" },
   "scripts": {
     "postinstall": "prisma generate",
     "test": "vitest run",
     "db:migrate": "prisma migrate dev",
     "db:deploy": "prisma migrate deploy",
     "db:seed": "prisma db seed"
   }
   ```
   ```bash
   npx prisma db seed
   npx prisma studio   # เปิดดูข้อมูลว่า seed เข้าแล้ว
   ```

**Done เมื่อ:** เห็นข้อมูลครบใน Prisma Studio

---

### Phase 2: ระบบล็อกอินและแยก Role (+ deploy ครั้งแรก)

1. **Better Auth ตั้งค่าไว้แล้วใน Phase 1** ([`src/lib/auth.ts`](src/lib/auth.ts))
   - เปิดเฉพาะ email + password และ **ปิดการสมัครเอง** (`disableSignUp: true`) บัญชีมาจาก seed เท่านั้น
   - `role`, `studentCode`, `yearLevel`, `major` เป็น `additionalFields` แบบ `input: false` ผู้ใช้แก้เองไม่ได้
   - endpoint อยู่ที่ `src/app/api/auth/[...all]/route.ts` และ client อยู่ที่ `src/lib/auth-client.ts`
2. **ตัวช่วยตรวจสิทธิ์** ([`src/lib/permissions.ts`](src/lib/permissions.ts)) มีครบแล้ว: `getCurrentUser()`, `requireRole()`, `assertTeacherOfCourse()`, `assertEnrolled()`
3. **Guard ที่ layout:** ใน `student/layout.tsx` และ `teacher/layout.tsx` ให้เรียก `getCurrentUser()` ถ้าไม่มี user หรือ role ไม่ตรงก็ `redirect("/login")`
   > Next.js 16 เปลี่ยนชื่อ `middleware.ts` เป็น `proxy.ts` แล้ว จะใช้ proxy เช็กแค่ว่ามี session cookie ไหมเพื่อ redirect เร็วๆ ก็ได้ แต่ **การตรวจสิทธิ์จริงต้องอยู่ที่ layout และ Server Action เสมอ**
4. **หน้า `/login`:** ฟอร์ม email/password เรียก `authClient.signIn.email({ email, password })` พร้อมปุ่มกรอกบัญชี demo อัตโนมัติ (ช่วยให้กรรมการทดลองได้ง่าย) ล็อกอินแล้ว redirect ตาม role
5. **Deploy ครั้งแรก** ตามข้อ 9 เพื่อเช็กว่า DB, Auth และ env ทำงานบน production ได้

**Done เมื่อ:** ล็อกอินบัญชีอาจารย์แล้วเข้า `/teacher` ได้ แต่เข้า `/student` ไม่ได้ (และกลับกัน) ทั้งบน localhost และบน Vercel

---

### Phase 3: ฝั่งอาจารย์จัดการงาน

1. **Zod schema** `assignmentSchema`: title (จำเป็น), type, requiresSubmission, dueDate (ต้องเป็นวันที่), maxScore > 0, weight 0–100
2. **Server Actions** ใน `src/actions/assignment.ts`
   - ทุก action เริ่มด้วย `requireRole("TEACHER")` แล้วตามด้วย `assertTeacherOfCourse()`
   - เสร็จแล้วเรียก `revalidatePath("/teacher")`
3. **หน้า `/teacher`:** การ์ดของแต่ละวิชา แสดงจำนวนงาน และจำนวนงานที่ "รอให้คะแนน" (มี `submittedAt` แต่ `score = null`)
4. **หน้า `/teacher/assignments/new`:** ฟอร์มสร้างงาน ใช้ input แบบ `datetime-local` แล้วแปลงเวลาไทยเป็น UTC ก่อนบันทึก
5. **หน้า `/teacher/assignments/[id]`:** ฟอร์มแก้ไข + ตารางนักศึกษาทุกคนในวิชา (ชื่อ / สถานะ / เวลาที่ส่ง / คะแนน / ปุ่ม "ดูและให้คะแนน")
   - Query: ดึง `Enrollment` ของวิชา แล้ว `include` Submission ของงานนี้ นักศึกษาที่ไม่มี Submission คือคนที่ยังไม่ส่ง

**Done เมื่อ:** อาจารย์สร้างงาน แก้ไข และลบได้ และงานใหม่ขึ้นในตาราง

---

### Phase 4: ฝั่งนักศึกษาดูและส่งงาน

1. **ตั้งค่า Supabase Storage** (ดูขั้นตอนละเอียดในข้อ 9.1)
   - สร้าง bucket ชื่อ `submissions` แบบ **Private** จำกัดขนาดไฟล์ 10 MB
   - ไม่ต้องตั้ง RLS policy เพราะทุกการเข้าถึงผ่าน signed URL ที่ server สร้างให้
2. **`src/lib/storage.ts`** (server เท่านั้น) มี 2 driver ที่ทำงานเหมือนกัน
   - `supabase`: ใช้เมื่อมี `SUPABASE_URL` + `SUPABASE_SECRET_KEY`
   - `local`: เก็บไฟล์ใน `.uploads/` ใช้ตอนพัฒนาบนเครื่องโดยไม่ต้องตั้ง Supabase (`/api/dev-storage` จำลอง API อัปโหลด/ดาวน์โหลด และใช้ลายเซ็น HMAC แบบเดียวกัน)
3. **Server Actions** ใน `src/actions/submission.ts`
   - `createUploadUrl(assignmentId, fileName, size)`: ตรวจสิทธิ์ → ตรวจนามสกุล/ขนาด → `path = {assignmentId}/{studentId}/{timestamp}-{safeName}` → คืน `{ uploadUrl, path }`
   - `submitAssignment({ assignmentId, textAnswer, file })`: ตรวจสิทธิ์อีกครั้ง → path ต้องขึ้นต้นด้วย `{assignmentId}/{studentId}/` → `upsert` โดย `submittedAt = new Date()` ของ server → ลบไฟล์เก่าถ้าส่งไฟล์ใหม่ทับ
4. **`/api/files/[submissionId]`:** ตรวจว่าเป็นเจ้าของงานหรืออาจารย์ของวิชา แล้ว redirect ไป URL ดาวน์โหลดอายุ 60 วินาที
5. **Component `submit-form.tsx`:** เลือกไฟล์ → `createUploadUrl` → `fetch(uploadUrl, { method: "PUT", body: FormData })` (รูปแบบเดียวกับ `uploadToSignedUrl` ของ Supabase จึงไม่ต้องมี key ฝั่ง client) → `submitAssignment`
6. **หน้า `/student/assignments`:** การ์ดของงาน + `StatusBadge` + ตัวกรองสถานะ (`?status=missing` แชร์ลิงก์ได้)
7. **หน้า `/student/assignments/[id]`:** รายละเอียดงาน, นับถอยหลัง, งานที่ส่งแล้ว, คะแนน, ฟอร์มส่งงาน (ซ่อนถ้าได้คะแนนแล้วหรือเป็นการสอบ)

**Done เมื่อ:** นักศึกษาส่งงานพร้อมไฟล์ได้ สถานะเปลี่ยนถูกต้อง และอาจารย์เปิดไฟล์ที่ส่งได้

---

### Phase 5: การให้คะแนนและโน้ต

1. **`gradeSubmission`** ใน `src/actions/grade.ts`
   - `requireRole("TEACHER")` + `assertTeacherOfCourse`
   - Zod: `score` อยู่ระหว่าง 0 ถึง `maxScore` ของงาน
   - `upsert` Submission แล้วตั้ง `score` และ `gradedAt = now()` (กรณีการสอบจะสร้างแถวใหม่โดย `submittedAt = null`)
2. **`addNote`** ใน `src/actions/note.ts`
   - นักศึกษา: บังคับ `studentId = session.user.id` เสมอ ไม่รับค่าจาก client
   - อาจารย์: รับ `studentId` มาได้ แต่ต้องเช็กว่านักศึกษาคนนั้นลงทะเบียนวิชาที่ตนสอน
   - ความยาว 1–2000 ตัวอักษร
3. **Component `note-thread.tsx`:** แสดงโน้ตเรียงตามเวลา มีป้ายบอกว่าใครเขียน (🧑‍🏫 อาจารย์ / 🧑‍🎓 นักศึกษา) และมีช่องพิมพ์ข้อความใหม่
4. **หน้า `/teacher/assignments/[id]/students/[studentId]`:** ข้อมูลที่ส่ง + ปุ่มเปิดไฟล์ + ฟอร์มให้คะแนน + NoteThread
5. เพิ่ม NoteThread ในหน้า `/student/assignments/[id]` ด้วย

**Done เมื่อ:** อาจารย์ให้คะแนนแล้วนักศึกษาเห็นทันที และโน้ตไปมาได้ทั้งสองฝั่ง

---

### Phase 6: Dashboard และหน้าสรุปผล

1. **`/student` Dashboard**
   - การ์ดโปรไฟล์: ชื่อ, รหัส, ชั้นปี, สาขา
   - การ์ดตัวเลข: % รวม, เกรดโดยประมาณ, จำนวนงาน ส่งแล้ว / ส่งช้า / ขาดส่ง / รอส่ง
   - กราฟแท่งด้วย Recharts: % คะแนนของแต่ละงาน (เทียบกับเกณฑ์ 50%)
   - รายการ "ใกล้ถึงกำหนดภายใน 7 วัน"
   - คำนวณทั้งหมดด้วย `getSubmissionStatus` และ `calcPercent` จาก `lib/` ใช้ฟังก์ชันชุดเดียวกับฝั่งอาจารย์
2. **`/teacher/students/[studentId]`:** แสดงข้อมูลชุดเดียวกับ dashboard นักศึกษา + ตารางทุกงานพร้อมคะแนน
3. **ทำ UI ให้เรียบร้อย:** responsive บนมือถือ, empty state ("ยังไม่มีงาน"), `loading.tsx`, `error.tsx`, toast แจ้งผล

**Done เมื่อ:** ตัวเลขบน dashboard ตรงกับที่คำนวณด้วยมือจากข้อมูล seed

---

### Phase 7: ทดสอบและเก็บงาน

1. เขียน unit test ด้วย Vitest สำหรับ `status.ts` และ `grade.ts` (ดูข้อ 11)
2. ทดสอบด้วยมือตาม checklist ในข้อ 11.2 **ทั้งบนคอมและบนมือถือ**
3. ทดสอบความปลอดภัย: ล็อกอินเป็นนักศึกษาแล้วลองเปิด URL ของอาจารย์ หรือลองเปิดงานของนักศึกษาคนอื่น ต้องถูกปฏิเสธ
4. รัน `npm run lint` และ `npm run build` ให้ผ่านโดยไม่มี error
5. อัปเดต README: ลิงก์ demo, บัญชี demo, ภาพหน้าจอ

---

### Phase 8: Deploy จริงและส่งงาน

ทำตามข้อ 9 และข้อ 12

---

## 9. การ Deploy แบบละเอียด

### 9.1 เตรียม Supabase (Production)

> ใช้ Supabase project เดียวกับตอน dev ได้ หรือจะแยก project สำหรับ production ก็ได้ (ดีกว่า)

1. **สร้าง Storage bucket:** Supabase → **Storage** → **New bucket**
   - Name: `submissions` · **Public bucket: ปิด**
   - เปิด **Restrict file size** = `10 MB` (ไม่ต้องตั้ง Allowed MIME types เพราะ Windows ส่ง zip เป็น MIME ที่ไม่ตรงมาตรฐาน server ตรวจนามสกุลให้แล้ว)
   - ไม่ต้องสร้าง policy ใดๆ
2. **เอา key:** Supabase → **Project Settings → API Keys** → แท็บ **Secret keys** → คัดลอก (`sb_secret_...`) และ **Project URL** จากปุ่ม **Connect** หรือ **Data API**
3. รัน migration และ seed ไปที่ฐานข้อมูล production จากเครื่องตัวเอง โดยตั้ง env ชี้ไปที่ production ก่อน
   ```bash
   npx prisma migrate deploy   # ใช้ migrate deploy เท่านั้น ห้ามใช้ migrate dev กับ production
   npx prisma db seed
   ```

### 9.2 Deploy บน Vercel

1. เข้า [vercel.com](https://vercel.com) → **Add New → Project** → Import GitHub repo
2. Framework เลือก **Next.js** (Vercel ตรวจให้อัตโนมัติ)
3. **Build Command:** ใช้ค่า default (`next build`) ได้ เพราะ `postinstall` รัน `prisma generate` ให้แล้ว
4. **Environment Variables:** ใส่ให้ครบ (Phase 2 ใช้ 4 ตัวแรก ส่วนค่า Supabase Storage เพิ่มตอน Phase 4)

   | Key | หมายเหตุ |
   |---|---|
   | `DATABASE_URL` | pooler port 6543 + `?pgbouncer=true&connection_limit=1` |
   | `DIRECT_URL` | port 5432 |
   | `BETTER_AUTH_SECRET` | สุ่มใหม่ ห้ามใช้ค่าเดียวกับ dev |
   | `BETTER_AUTH_URL` | URL จริงของเว็บ เช่น `https://<your-app>.vercel.app` |
   | `ADMIN_EMAILS` | อีเมลผู้ดูแลระบบ (คั่นด้วย `,`) สมัครเป็นอาจารย์ด้วยอีเมลนี้จะได้สิทธิ์อนุมัติ/ระงับอาจารย์ |
   | `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `SUPABASE_SECRET_KEY` | Secret key (`sb_secret_...`) **ห้ามใส่ prefix `NEXT_PUBLIC_`** |
   | `SUPABASE_BUCKET` | `submissions` |

5. ข้ามส่วน **Optional Integrations** (ไม่ต้องกด Add) แล้วกด **Deploy** รอประมาณ 1–3 นาที
6. **เช็ก URL จริง** ถ้าชื่อซ้ำกับคนอื่น Vercel จะเติมคำต่อท้าย (เช่น `-five`) ให้แก้ `BETTER_AUTH_URL` ให้ตรง แล้วกด **Redeploy**
   (Environment Variables อยู่ที่ Settings → Environments → คลิก Production)
7. **ตั้ง Function Region ให้ใกล้ DB:** Settings → Functions → Function Region = **Singapore (sin1)** แล้วกด Redeploy ถ้าไม่ตั้ง server จะอยู่สหรัฐฯ ทุก query ต้องข้ามทวีป ทำให้เว็บช้ามาก
8. ตั้งแต่นี้ไป ทุกครั้งที่ `git push` ขึ้น branch `main` ระบบจะ deploy ใหม่ให้อัตโนมัติ ส่วน branch อื่นจะได้ Preview URL

### 9.3 ตรวจหลัง Deploy (Smoke Test)

- [ ] เปิด URL ด้วยโหมดไม่ระบุตัวตน (Incognito) แล้ว redirect ไปหน้า login
- [ ] ล็อกอินด้วยบัญชีอาจารย์และนักศึกษาได้
- [ ] นักศึกษาอัปโหลดไฟล์และส่งงานได้
- [ ] อาจารย์เปิดไฟล์ที่ส่งมาและให้คะแนนได้
- [ ] เวลาที่แสดงเป็นเวลาไทย ไม่คลาดเคลื่อนไป 7 ชั่วโมง
- [ ] เปิดบนมือถือแล้วใช้งานได้

### 9.4 ปัญหาที่เจอบ่อย

| อาการ | สาเหตุ / วิธีแก้ |
|---|---|
| `PrismaClientInitializationError` บน Vercel | `DATABASE_URL` ผิด หรือลืมต่อท้าย `?pgbouncer=true` |
| `prepared statement "s0" already exists` | ใช้ pooler แต่ลืม `pgbouncer=true` |
| `@prisma/client did not initialize yet` | ลืม `"postinstall": "prisma generate"` |
| ล็อกอินแล้วเด้งกลับหน้า login | ไม่ได้ตั้ง `BETTER_AUTH_SECRET` หรือ `BETTER_AUTH_URL` ไม่ตรงกับโดเมนจริง |
| ล็อกอินไม่ได้ ขึ้นว่า "ลองเข้าสู่ระบบบ่อยเกินไป" | จำกัดไว้ 10 ครั้ง/นาที ต่อ IP รอ 1 นาทีแล้วลองใหม่ ถ้าทุกคนโดนพร้อมกัน แปลว่าระบบหา IP ไม่เจอ ให้เช็ก `advanced.ipAddress` ใน `src/lib/auth.ts` |
| ล็อกอินบน Preview URL ไม่ได้ (Invalid origin) | Better Auth ยอมรับเฉพาะ origin ของ `BETTER_AUTH_URL` ให้ทดสอบบนโดเมน production หรือเพิ่ม `trustedOrigins` |
| อัปโหลดไฟล์แล้วได้ 400/403 | ชื่อ bucket ผิด หรือ path ที่ส่งไม่ตรงกับตอนสร้าง signed URL |
| เวลาเพี้ยนไป 7 ชั่วโมง | server บน Vercel ใช้ UTC ต้อง format ด้วย `Asia/Bangkok` ทุกจุดที่แสดงเวลา |
| เว็บช้ามาก (หลายวินาทีต่อหน้า) | Function Region ของ Vercel อยู่คนละที่กับ DB ให้ตั้งเป็น Singapore (sin1) |
| เว็บเปิดไม่ได้หลังทิ้งไว้นาน | Supabase free tier จะ pause โปรเจกต์ที่ไม่มีการใช้งาน ให้เข้าไปกด Restore และเช็กก่อนส่งงาน/ช่วงที่บริษัทตรวจ |

---

## 10. การรันบนเครื่องตัวเอง

```bash
git clone https://github.com/<username>/student-performance-tracker.git
cd student-performance-tracker
npm install
cp .env.example .env          # Windows (cmd) ใช้: copy .env.example .env  แล้วใส่ค่าจริง
npx prisma migrate dev
npx prisma db seed
npm run dev                   # http://localhost:3000
```

---

## 11. การทดสอบ

### 11.1 Unit Test (`tests/status.test.ts`)

```ts
import { describe, it, expect } from "vitest";
import { getSubmissionStatus } from "@/lib/status";

const due = new Date("2026-01-10T16:59:59Z"); // 23:59:59 เวลาไทย

describe("getSubmissionStatus", () => {
  it("ยังไม่ส่ง + ยังไม่ถึงกำหนด", () =>
    expect(getSubmissionStatus(due, null, new Date("2026-01-09T00:00:00Z"))).toBe("NOT_SUBMITTED"));
  it("ยังไม่ส่ง + เลยกำหนด", () =>
    expect(getSubmissionStatus(due, null, new Date("2026-01-11T00:00:00Z"))).toBe("MISSING"));
  it("ส่งตรงเวลา", () =>
    expect(getSubmissionStatus(due, new Date("2026-01-10T10:00:00Z"))).toBe("SUBMITTED"));
  it("ส่งช้า 1 วินาที", () =>
    expect(getSubmissionStatus(due, new Date("2026-01-10T17:00:00Z"))).toBe("LATE"));
});
```

ใน `tests/grade.test.ts` (มีแล้ว) ทดสอบ: ยังไม่มีคะแนนเลย (`null`), แบบไม่ถ่วงน้ำหนัก, แบบถ่วงน้ำหนัก, และค่าขอบของเกรด (79.99 → B+, 80 → A, 49.99 → F)

```bash
npm test
```

### 11.2 Manual Test Checklist

**นักศึกษา**
- [ ] เห็นเฉพาะงานของวิชาที่ลงทะเบียน
- [ ] ส่งงานแบบพิมพ์อย่างเดียว / แนบไฟล์อย่างเดียว / ทั้งสองแบบ ได้ครบ
- [ ] ระบบปฏิเสธไฟล์ที่ใหญ่เกิน 10 MB หรือนามสกุลไม่รองรับ
- [ ] ส่งใหม่ทับได้ก่อนได้คะแนน แต่ส่งไม่ได้หลังได้คะแนนแล้ว
- [ ] ส่งหลังกำหนดแล้วขึ้นสถานะ "ส่งช้า"
- [ ] เขียนโน้ตได้ และเห็นโน้ตจากอาจารย์
- [ ] ตัวเลขบน Dashboard ถูกต้อง

**อาจารย์**
- [ ] สร้าง แก้ไข และลบงาน/การสอบได้
- [ ] เห็นสถานะของนักศึกษาทุกคนถูกต้อง
- [ ] ให้คะแนนเกิน `maxScore` หรือติดลบไม่ได้
- [ ] กรอกคะแนนสอบได้โดยที่นักศึกษาไม่ต้องส่งไฟล์
- [ ] เปิดไฟล์ที่นักศึกษาส่งได้

**Security**
- [ ] นักศึกษาเข้า `/teacher/*` ไม่ได้
- [ ] นักศึกษาเปลี่ยน id ใน URL เพื่อดูงานคนอื่นไม่ได้
- [ ] ลิงก์ไฟล์หมดอายุภายใน 60 วินาที
- [ ] `SUPABASE_SECRET_KEY` ไม่โผล่ใน bundle ฝั่ง client (ค้นในแท็บ DevTools → Sources)

---

## 12. การส่งงานขึ้น Google Drive

โฟลเดอร์สำหรับส่งงาน: <https://drive.google.com/drive/folders/1AMlDdD071SuuenWiYJFYnwImu04L383y>

### 12.1 สิ่งที่ควรอัปโหลด

```
📁 [ชื่อ-นามสกุล]_Fullstack_Skill_Test/
├── README.md                          # ไฟล์นี้ (อัปเดตลิงก์ demo แล้ว)
├── LINKS.txt                          # Demo URL, GitHub URL, บัญชี demo
├── student-performance-tracker.zip    # source code
├── screenshots/                       # ภาพหน้าจอหลักๆ 6–8 ภาพ
└── demo-video.mp4                     # (ถ้ามี) วิดีโอสาธิต 2–3 นาที
```

### 12.2 ขั้นตอน

1. **สร้างไฟล์ zip ของ source code โดยไม่รวมไฟล์ที่ไม่ควรส่ง**
   ```bash
   git archive --format=zip --output=student-performance-tracker.zip HEAD
   ```
   `git archive` จะรวมเฉพาะไฟล์ที่ commit แล้ว จึงไม่มี `node_modules/`, `.next/` และ `.env` ติดไปด้วย **ห้ามส่งไฟล์ `.env` ที่มี key จริงเด็ดขาด**
2. **เขียน `LINKS.txt`**
   ```
   Demo:     https://<your-app>.vercel.app
   GitHub:   https://github.com/<username>/student-performance-tracker
   Teacher:  teacher@demo.com / Teacher123!
   Student:  student@demo.com / Student123!
   ```
3. **ถ่ายภาพหน้าจอ:** หน้า login, Dashboard นักศึกษา, รายการงาน, หน้าส่งงาน, ตารางของอาจารย์, หน้าให้คะแนน + โน้ต, มุมมองบนมือถือ
4. **อัดวิดีโอสาธิต (แนะนำ):** อาจารย์สร้างงาน → นักศึกษาส่งงาน → อาจารย์ให้คะแนน + โน้ต → นักศึกษาเห็นคะแนนบน Dashboard
5. **อัปโหลด:** เปิดลิงก์ Drive → **New → Folder** ตั้งชื่อตามรูปแบบข้างบน → ลากไฟล์ทั้งหมดใส่
6. **ถ้า GitHub repo เป็น private** ให้เพิ่มผู้ตรวจเป็น collaborator หรือเปลี่ยน repo เป็น public
7. **ก่อนส่ง:** เปิด Demo URL ในโหมด Incognito อีกรอบ แล้วล็อกอินทั้ง 2 บัญชีเพื่อยืนยันว่าใช้งานได้จริง

---

## ภาคผนวก: Checklist ส่งมอบ

- [ ] ครบตามโจทย์: ข้อมูลนักศึกษา/ชั้นปี, งานที่มอบหมาย, วันกำหนดส่ง, สถานะการส่ง, การให้คะแนน, โน้ตทั้งสองฝั่ง
- [ ] Deploy แล้วเปิดใช้ได้ทันที
- [ ] มีบัญชี demo พร้อมข้อมูลตัวอย่าง
- [ ] `npm run build` และ `npm test` ผ่าน
- [ ] README มีลิงก์และวิธีใช้งาน
- [ ] Source code ไม่มี secret หลุด
- [ ] อัปโหลดขึ้น Google Drive เรียบร้อย
