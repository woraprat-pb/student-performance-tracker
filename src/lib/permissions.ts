import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth, type SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";
import type { AppRole } from "@/lib/routes";

export type { AppRole };

export class ForbiddenError extends Error {
  constructor(message = "FORBIDDEN") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * คืน user ที่ล็อกอินอยู่ หรือ null
 * ห่อด้วย cache() ของ React: ใน 1 request ถึงเรียกหลายที่ (layout + page) ก็ query DB แค่ครั้งเดียว
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});

/**
 * สถานะอนุมัติ/บัญชีทดลองแบบล่าสุดจาก DB
 * (session เก็บใน cookie cache 5 นาที ถ้าใช้ค่าจาก session อาจารย์ที่เพิ่งได้รับอนุมัติต้องรอ 5 นาที)
 */
export const getAccountFlags = cache(async (userId: string) => {
  const flags = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, approvalStatus: true, isDemo: true, email: true },
  });
  // ผู้ดูแลระบบ (ADMIN_EMAILS) ถือว่าอนุมัติแล้วเสมอ ไม่ว่าใน DB จะเป็นสถานะอะไร
  // (กันกรณีสมัครก่อนตั้ง ADMIN_EMAILS หรือเคยถูกระงับ แล้วไม่มีใครปลดล็อกให้ได้)
  if (flags && flags.role === "TEACHER" && !flags.isDemo && isAdminEmail(flags.email)) {
    return { ...flags, approvalStatus: "APPROVED" as const };
  }
  return flags;
});

/**
 * ใช้ตอนต้นของทุก Server Action
 * Server Action ถูกเรียกตรงจากภายนอกได้ จึงต้องตรวจสิทธิ์ที่ server ทุกครั้ง
 * อาจารย์ต้อง "อนุมัติแล้ว" เท่านั้น อาจารย์ที่รออนุมัติทำอะไรไม่ได้เลย
 */
export async function requireRole(role: AppRole): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== role) throw new ForbiddenError();
  if (role === "TEACHER") {
    const flags = await getAccountFlags(user.id);
    if (flags?.approvalStatus !== "APPROVED") throw new ForbiddenError("TEACHER_NOT_APPROVED");
  }
  return user;
}

/**
 * ผู้ดูแลระบบ (Admin): คนเดียวที่อนุมัติ/ปฏิเสธ/ระงับบัญชีอาจารย์ได้
 * = บัญชีอาจารย์ที่อีเมลอยู่ใน ADMIN_EMAILS (ตั้งบน Vercel) และไม่ใช่บัญชีทดลอง
 * อาจารย์ทั่วไปที่ได้รับอนุมัติแล้ว "ไม่มี" สิทธิ์นี้
 */
export async function isApprover(userId: string): Promise<boolean> {
  const flags = await getAccountFlags(userId);
  return (
    flags?.role === "TEACHER" &&
    flags.approvalStatus === "APPROVED" &&
    !flags.isDemo &&
    isAdminEmail(flags.email)
  );
}

export async function requireApprover(): Promise<SessionUser> {
  const user = await requireRole("TEACHER");
  if (!(await isApprover(user.id))) throw new ForbiddenError("NOT_APPROVER");
  return user;
}

/** อาจารย์คนนี้สอนวิชานี้จริงไหม */
export async function assertTeacherOfCourse(teacherId: string, courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId },
    select: { id: true },
  });
  if (!course) throw new ForbiddenError("NOT_COURSE_TEACHER");
}

/** นักศึกษาคนนี้ลงทะเบียนวิชานี้จริงไหม */
export async function assertEnrolled(studentId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { courseId_studentId: { courseId, studentId } },
    select: { courseId: true },
  });
  if (!enrollment) throw new ForbiddenError("NOT_ENROLLED");
}
