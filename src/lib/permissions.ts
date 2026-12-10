import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth, type SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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
 * ใช้ตอนต้นของทุก Server Action
 * Server Action ถูกเรียกตรงจากภายนอกได้ จึงต้องตรวจสิทธิ์ที่ server ทุกครั้ง
 */
export async function requireRole(role: AppRole): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== role) throw new ForbiddenError();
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
