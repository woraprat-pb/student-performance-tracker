"use server";

import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ForbiddenError, requireRole } from "@/lib/permissions";
import { courseSchema, joinCodeSchema, type SimpleFormState } from "@/lib/validations";

// ไม่มีตัวที่สับสนกันง่าย (0/O, 1/I/L)
const JOIN_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function randomJoinCode(): string {
  return Array.from({ length: 6 }, () => JOIN_ALPHABET[randomInt(JOIN_ALPHABET.length)]).join("");
}

export type CourseFormState = {
  message?: string;
  fieldErrors?: Partial<Record<"code" | "name" | "semester", string>>;
  values?: Record<"code" | "name" | "semester", string>;
};

/** อาจารย์สร้างวิชาใหม่ ระบบสร้างรหัสเข้าเรียนแบบสุ่มให้ */
export async function createCourse(_prev: CourseFormState, formData: FormData): Promise<CourseFormState> {
  let teacher;
  try {
    teacher = await requireRole("TEACHER");
  } catch (e) {
    if (e instanceof ForbiddenError) return { message: "คุณไม่มีสิทธิ์สร้างวิชา" };
    throw e;
  }

  const values = {
    code: String(formData.get("code") ?? ""),
    name: String(formData.get("name") ?? ""),
    semester: String(formData.get("semester") ?? ""),
  };
  const parsed = courseSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: CourseFormState["fieldErrors"] = {};
    for (const i of parsed.error.issues) {
      const k = i.path[0] as "code" | "name" | "semester";
      if (!fieldErrors[k]) fieldErrors[k] = i.message;
    }
    return { fieldErrors, values };
  }

  let created = false;
  for (let attempt = 0; attempt < 5 && !created; attempt++) {
    try {
      await prisma.course.create({
        data: { ...parsed.data, teacherId: teacher.id, joinCode: randomJoinCode() },
      });
      created = true;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        const target = String(e.meta?.target ?? "");
        if (target.includes("joinCode")) continue; // รหัสสุ่มชน → สุ่มใหม่
        return { fieldErrors: { code: "คุณมีวิชารหัสนี้ในภาคเรียนนี้แล้ว" }, values };
      }
      throw e;
    }
  }
  if (!created) return { message: "สร้างรหัสเข้าเรียนไม่สำเร็จ กรุณาลองใหม่", values };

  revalidatePath("/teacher", "layout");
  redirect("/teacher?course=created");
}

/** นักศึกษากรอกรหัสเข้าเรียนเพื่อเข้าร่วมวิชา */
export async function joinCourse(_prev: SimpleFormState, formData: FormData): Promise<SimpleFormState> {
  let student;
  try {
    student = await requireRole("STUDENT");
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "เฉพาะบัญชีนักศึกษาเท่านั้น" };
    throw e;
  }

  const raw = String(formData.get("joinCode") ?? "");
  const parsed = joinCodeSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, value: raw };

  const course = await prisma.course.findUnique({
    where: { joinCode: parsed.data },
    select: { id: true, code: true, name: true },
  });
  if (!course) return { error: "ไม่พบวิชาที่ใช้รหัสนี้ กรุณาตรวจสอบกับอาจารย์", value: raw };

  const existing = await prisma.enrollment.findUnique({
    where: { courseId_studentId: { courseId: course.id, studentId: student.id } },
  });
  if (existing) return { error: `คุณอยู่ในวิชา ${course.code} แล้ว`, value: "" };

  await prisma.enrollment.create({ data: { courseId: course.id, studentId: student.id } });
  revalidatePath("/student", "layout");
  revalidatePath("/teacher", "layout");
  return { ok: true, message: `เข้าร่วมวิชา ${course.code} ${course.name} แล้ว`, value: "" };
}
