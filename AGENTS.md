<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project rules: Student Performance Tracker

อ่าน `README.md` ก่อนเริ่มงานทุกครั้ง (สถาปัตยกรรม, schema, ลำดับ Phase, ข้อ 5 business logic)

## Stack (ห้ามเปลี่ยนเวอร์ชันหลักโดยไม่ถาม)
- Next.js 16 App Router + TypeScript, Tailwind v4, shadcn/ui
- Prisma **6** (`prisma@6`, `@prisma/client@6`) ห้ามอัปเป็น 7/8 เพราะรูปแบบ config ต่างกัน
- Better Auth (email/password, `disableSignUp: true`) ห้ามใช้ next-auth / Auth.js · การสมัครสมาชิกทำผ่าน Server Action `src/actions/auth.ts` เท่านั้น
- Supabase: PostgreSQL + Storage (bucket `submissions` แบบ private) ตอนพัฒนาบนเครื่องใช้ local driver (`.uploads/`) ได้

## กฎความปลอดภัย (สำคัญที่สุด)
- ทุก Server Action ต้องเริ่มด้วย `requireRole()` จาก `src/lib/permissions.ts` แล้วตามด้วย `assertTeacherOfCourse()` หรือ `assertEnrolled()`
- ฝั่งนักศึกษา: ใช้ `user.id` จาก session เสมอ ห้ามรับ `studentId` มาจาก client
- `submittedAt`, `gradedAt` ใช้ `new Date()` ที่ server เท่านั้น ห้ามรับเวลามาจาก client
- ตรวจ input ทุกตัวด้วย Zod ที่ server (`src/lib/validations.ts`)
- `SUPABASE_SECRET_KEY` ใช้ได้เฉพาะไฟล์ที่มี `import "server-only"` (ตอนนี้คือ `src/lib/storage.ts` ที่เดียว)
- ไฟล์งาน: อัปโหลดผ่าน `createUploadUrl` → PUT ตรงไปที่ storage → `submitAssignment` และเปิดไฟล์ผ่าน `/api/files/[submissionId]` เท่านั้น ห้ามส่ง URL ของ storage ตรงๆ ไปให้ client

- อาจารย์ต้อง `approvalStatus = APPROVED`: `requireRole("TEACHER")` ตรวจจาก DB ให้แล้ว ห้ามเช็ก role จาก session อย่างเดียวในโค้ดฝั่งอาจารย์
- อนุมัติ/ระงับอาจารย์ใช้ `requireApprover()` = ผู้ดูแลระบบเท่านั้น (อีเมลใน `ADMIN_EMAILS` + อนุมัติแล้ว + `isDemo = false`) อาจารย์ทั่วไปและบัญชีทดลองห้ามเด็ดขาด

## Business logic
- สถานะการส่งไม่เก็บใน DB: ใช้ `getSubmissionStatus()` / `getExamStatus()` จาก `src/lib/status.ts`
- เปอร์เซ็นต์และเกรด: ใช้ `calcPercent()` / `toLetterGrade()` จาก `src/lib/grade.ts` อย่าคำนวณซ้ำที่อื่น
- เวลา: เก็บ UTC, แสดงผลผ่าน `src/lib/date.ts` (Asia/Bangkok) เท่านั้น

## ขั้นตอนหลังแก้โค้ดทุกครั้ง
1. `npm test`
2. `npm run lint`
3. `npm run build`
ทั้ง 3 ต้องผ่านก่อนบอกว่างานเสร็จ ถ้าแก้ schema ให้รัน `npx prisma migrate dev --name <ชื่อ>` และ commit โฟลเดอร์ `prisma/migrations` ด้วย

## สไตล์
- UI และข้อความที่ผู้ใช้เห็นเป็นภาษาไทย ชื่อตัวแปร/ฟังก์ชันเป็นภาษาอังกฤษ
- Server Component เป็นค่าเริ่มต้น ใช้ `"use client"` เฉพาะ component ที่ต้องมี state/event
- ทำทีละ Phase ตาม README ข้อ 8 และอัปเดตตารางความคืบหน้าใน README เมื่อจบ Phase
