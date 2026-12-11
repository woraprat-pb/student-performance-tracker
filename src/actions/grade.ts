"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ForbiddenError, requireRole } from "@/lib/permissions";
import { parseScore, type SimpleFormState } from "@/lib/validations";

async function currentTeacher() {
  try {
    return await requireRole("TEACHER");
  } catch (e) {
    if (e instanceof ForbiddenError) return null;
    throw e;
  }
}

/** งานต้องอยู่ในวิชาที่อาจารย์คนนี้สอน และนักศึกษาต้องลงทะเบียนวิชานั้น */
async function loadGradable(teacherId: string, assignmentId: string, studentId: string) {
  if (!assignmentId || !studentId) return null;
  return prisma.assignment.findFirst({
    where: {
      id: assignmentId,
      course: { teacherId, enrollments: { some: { studentId } } },
    },
    select: { id: true, maxScore: true },
  });
}

function revalidateGrading() {
  revalidatePath("/teacher", "layout");
  revalidatePath("/student", "layout");
}

/**
 * ให้คะแนน (หรือแก้คะแนน)
 * - งานที่ส่งแล้ว: อัปเดตคะแนนใน submission เดิม
 * - การสอบ หรืองานที่ไม่ส่ง: สร้าง submission ใหม่ที่ submittedAt = null แล้วใส่คะแนน
 */
export async function gradeSubmission(_prev: SimpleFormState, formData: FormData): Promise<SimpleFormState> {
  const teacher = await currentTeacher();
  if (!teacher) return { error: "คุณไม่มีสิทธิ์ให้คะแนน" };

  const assignmentId = String(formData.get("assignmentId") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  const raw = formData.get("score");
  const value = typeof raw === "string" ? raw : "";

  const assignment = await loadGradable(teacher.id, assignmentId, studentId);
  if (!assignment) return { error: "คุณไม่มีสิทธิ์ให้คะแนนงานนี้", value };

  const parsed = parseScore(raw, assignment.maxScore);
  if (!parsed.ok) return { error: parsed.error, value };

  const gradedAt = new Date();
  await prisma.submission.upsert({
    where: { assignmentId_studentId: { assignmentId, studentId } },
    create: { assignmentId, studentId, submittedAt: null, score: parsed.score, gradedAt },
    update: { score: parsed.score, gradedAt },
  });

  revalidateGrading();
  return { ok: true, message: `บันทึกคะแนน ${parsed.score} / ${assignment.maxScore} แล้ว`, value: String(parsed.score) };
}

/** ยกเลิกคะแนน: นักศึกษาจะกลับมาส่งงานใหม่ได้ */
export async function clearGrade(_prev: SimpleFormState, formData: FormData): Promise<SimpleFormState> {
  const teacher = await currentTeacher();
  if (!teacher) return { error: "คุณไม่มีสิทธิ์แก้คะแนน" };

  const assignmentId = String(formData.get("assignmentId") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  const assignment = await loadGradable(teacher.id, assignmentId, studentId);
  if (!assignment) return { error: "คุณไม่มีสิทธิ์แก้คะแนนงานนี้" };

  const existing = await prisma.submission.findUnique({
    where: { assignmentId_studentId: { assignmentId, studentId } },
    select: { id: true, submittedAt: true },
  });
  if (!existing) return { ok: true, message: "ยังไม่มีคะแนน" };

  if (existing.submittedAt) {
    await prisma.submission.update({ where: { id: existing.id }, data: { score: null, gradedAt: null } });
  } else {
    // ไม่เคยส่งงาน (แถวนี้มีไว้เก็บคะแนนอย่างเดียว) → ลบทิ้งได้เลย
    await prisma.submission.delete({ where: { id: existing.id } });
  }

  revalidateGrading();
  return { ok: true, message: "ยกเลิกคะแนนแล้ว", value: "" };
}
