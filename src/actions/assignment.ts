"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ForbiddenError, assertTeacherOfCourse, requireRole } from "@/lib/permissions";
import {
  fieldErrorsOf,
  parseAssignment,
  readAssignmentForm,
  type FormState,
} from "@/lib/validations";

const NO_PERMISSION: FormState = { message: "คุณไม่มีสิทธิ์จัดการงานนี้" };

/** หาอาจารย์ที่ล็อกอินอยู่ ถ้าไม่ใช่อาจารย์คืน null แทนการ throw เพื่อให้ฟอร์มแสดงข้อความได้ */
async function currentTeacher() {
  try {
    return await requireRole("TEACHER");
  } catch (e) {
    if (e instanceof ForbiddenError) return null;
    throw e;
  }
}

/** หางานพร้อมตรวจว่าอาจารย์คนนี้เป็นเจ้าของวิชา */
async function findOwnedAssignment(teacherId: string, assignmentId: string) {
  if (!assignmentId) return null;
  return prisma.assignment.findFirst({
    where: { id: assignmentId, course: { teacherId } },
    select: { id: true, courseId: true },
  });
}

// ───────────────────────────── สร้างงาน ─────────────────────────────
export async function createAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  const teacher = await currentTeacher();
  if (!teacher) return NO_PERMISSION;

  const values = readAssignmentForm(formData);
  if (!values.courseId) return { fieldErrors: { courseId: "กรุณาเลือกวิชา" }, values };

  const parsed = parseAssignment(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error), values };

  try {
    await assertTeacherOfCourse(teacher.id, values.courseId);
  } catch {
    return { ...NO_PERMISSION, values };
  }

  const created = await prisma.assignment.create({
    data: { ...parsed.data, courseId: values.courseId },
    select: { id: true },
  });

  revalidatePath("/teacher", "layout");
  redirect(`/teacher/assignments/${created.id}?saved=created`);
}

// ───────────────────────────── แก้ไขงาน ─────────────────────────────
export async function updateAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  const teacher = await currentTeacher();
  if (!teacher) return NO_PERMISSION;

  const id = String(formData.get("id") ?? "");
  const values = readAssignmentForm(formData);
  const owned = await findOwnedAssignment(teacher.id, id);
  if (!owned) return { ...NO_PERMISSION, values };

  const parsed = parseAssignment(values);
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error), values };

  // กฎ: ห้ามลดคะแนนเต็มให้ต่ำกว่าคะแนนที่ให้นักศึกษาไปแล้ว
  const { _max } = await prisma.submission.aggregate({
    where: { assignmentId: id },
    _max: { score: true },
  });
  if (_max.score !== null && parsed.data.maxScore < _max.score) {
    return {
      fieldErrors: { maxScore: `มีนักศึกษาได้คะแนน ${_max.score} แล้ว คะแนนเต็มต้องไม่น้อยกว่านี้` },
      values,
    };
  }

  // ไม่อนุญาตให้ย้ายงานไปวิชาอื่น จึงไม่อัปเดต courseId
  await prisma.assignment.update({ where: { id }, data: parsed.data });

  revalidatePath("/teacher", "layout");
  redirect(`/teacher/assignments/${id}?saved=updated`);
}

// ───────────────────────────── ลบงาน ─────────────────────────────
export async function deleteAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  const teacher = await currentTeacher();
  if (!teacher) return NO_PERMISSION;

  const id = String(formData.get("id") ?? "");
  const owned = await findOwnedAssignment(teacher.id, id);
  if (!owned) return NO_PERMISSION;

  // cascade: ลบการส่งงาน คะแนน และโน้ตของงานนี้ไปด้วย
  await prisma.assignment.delete({ where: { id } });

  revalidatePath("/teacher", "layout");
  redirect("/teacher?deleted=1");
}
