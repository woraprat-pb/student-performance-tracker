import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

/**
 * Better Auth (server)
 * - ใช้ email + password อย่างเดียว
 * - ปิดการสมัครเอง (disableSignUp) บัญชีทั้งหมดสร้างจาก seed หรืออาจารย์เท่านั้น
 * - role และข้อมูลนักศึกษาเป็น additionalFields ที่ผู้ใช้แก้เองไม่ได้ (input: false)
 *
 * env ที่ใช้: BETTER_AUTH_SECRET, BETTER_AUTH_URL
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: { type: "string", required: true, defaultValue: "STUDENT", input: false },
      studentCode: { type: "string", required: false, input: false },
      yearLevel: { type: "number", required: false, input: false },
      major: { type: "string", required: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 วัน
    updateAge: 60 * 60 * 24, // ต่ออายุทุก 1 วันที่มีการใช้งาน
    // เก็บข้อมูล session (รวม role) ไว้ใน cookie ที่เซ็นแล้ว 5 นาที
    // ช่วงนั้นไม่ต้อง query DB ทุกครั้งที่เปลี่ยนหน้า ทำให้เว็บเร็วขึ้นมาก
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  // ให้ Server Action ตั้ง cookie ได้ (ต้องเป็น plugin ตัวสุดท้าย)
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type SessionUser = Session["user"];
