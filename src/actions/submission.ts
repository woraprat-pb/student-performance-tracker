"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ForbiddenError, requireRole } from "@/lib/permissions";
import { getStorage } from "@/lib/storage";
import { fileExtension, safeFileName, submissionPathPrefix, validateFile } from "@/lib/files";

type Fail = { ok: false; message: string };
export type UploadUrlResult = { ok: true; uploadUrl: string; path: string } | Fail;
export type SubmitResult = { ok: true; late: boolean } | Fail;

const MAX_TEXT = 5000;

async function currentStudent() {
  try {
    return await requireRole("STUDENT");
  } catch (e) {
    if (e instanceof ForbiddenError) return null;
    throw e;
  }
}

/**
 * ตรวจว่านักศึกษาคนนี้ส่งงานชิ้นนี้ได้ไหม
 * ต้องลงทะเบียนวิชา, เป็นงานที่ต้องส่งผ่านระบบ และอาจารย์ยังไม่ได้ให้คะแนน
 */
async function loadSubmittable(studentId: string, assignmentId: string) {
  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, course: { enrollments: { some: { studentId } } } },
    select: {
      id: true,
      dueDate: true,
      requiresSubmission: true,
      submissions: { where: { studentId }, select: { score: true, filePath: true } },
    },
  });
  if (!assignment) return { error: "ไม่พบงานนี้ หรือคุณไม่ได้ลงทะเบียนวิชานี้" } as const;
  if (!assignment.requiresSubmission) return { error: "งานนี้เป็นการสอบ ไม่ต้องส่งผ่านระบบ" } as const;
  const existing = assignment.submissions[0] ?? null;
  if (existing?.score != null) return { error: "อาจารย์ให้คะแนนแล้ว ส่งงานใหม่ไม่ได้" } as const;
  return { assignment, existing } as const;
}

/** ขั้นที่ 1: ขอ URL สำหรับอัปโหลดไฟล์ตรงไปที่ storage */
export async function createUploadUrl(
  assignmentId: string,
  fileName: string,
  size: number,
): Promise<UploadUrlResult> {
  const student = await currentStudent();
  if (!student) return { ok: false, message: "กรุณาเข้าสู่ระบบด้วยบัญชีนักศึกษา" };

  const fileError = validateFile(fileName, size);
  if (fileError) return { ok: false, message: fileError };

  const check = await loadSubmittable(student.id, assignmentId);
  if ("error" in check) return { ok: false, message: check.error ?? "ส่งงานไม่ได้" };

  const path = `${submissionPathPrefix(assignmentId, student.id)}${Date.now()}-${safeFileName(fileName)}`;
  try {
    const target = await getStorage().createUploadTarget(path);
    return { ok: true, ...target };
  } catch (e) {
    console.error("[createUploadUrl]", e);
    return { ok: false, message: "ระบบเก็บไฟล์มีปัญหา กรุณาลองใหม่อีกครั้ง" };
  }
}

/** ขั้นที่ 2: บันทึกการส่งงาน (หลังอัปโหลดไฟล์เสร็จ หรือส่งเป็นข้อความอย่างเดียว) */
export async function submitAssignment(input: {
  assignmentId: string;
  textAnswer: string;
  file?: { path: string; name: string } | null;
}): Promise<SubmitResult> {
  const student = await currentStudent();
  if (!student) return { ok: false, message: "กรุณาเข้าสู่ระบบด้วยบัญชีนักศึกษา" };

  const check = await loadSubmittable(student.id, input.assignmentId);
  if ("error" in check) return { ok: false, message: check.error ?? "ส่งงานไม่ได้" };
  const { assignment, existing } = check;

  const textAnswer = (input.textAnswer ?? "").trim();
  if (textAnswer.length > MAX_TEXT) return { ok: false, message: `คำตอบยาวเกิน ${MAX_TEXT} ตัวอักษร` };

  // path ของไฟล์ต้องเป็นของงานนี้ + นักศึกษาคนนี้เท่านั้น (กันการอ้างไฟล์ของคนอื่น)
  const file = input.file ?? null;
  if (file) {
    const prefix = submissionPathPrefix(assignment.id, student.id);
    if (!file.path.startsWith(prefix) || file.path.includes("..") || validateFile(file.name, 1)) {
      return { ok: false, message: "ไฟล์ไม่ถูกต้อง" };
    }
    if (fileExtension(file.path) !== fileExtension(file.name)) return { ok: false, message: "ไฟล์ไม่ถูกต้อง" };
  }

  if (!textAnswer && !file && !existing?.filePath) {
    return { ok: false, message: "กรุณาพิมพ์คำตอบหรือแนบไฟล์อย่างน้อย 1 อย่าง" };
  }

  const submittedAt = new Date(); // ใช้เวลาของ server เสมอ ห้ามรับจาก client
  const fileData = file ? { filePath: file.path, fileName: file.name.slice(0, 200) } : {};

  await prisma.submission.upsert({
    where: { assignmentId_studentId: { assignmentId: assignment.id, studentId: student.id } },
    create: {
      assignmentId: assignment.id,
      studentId: student.id,
      textAnswer: textAnswer || null,
      submittedAt,
      ...fileData,
    },
    update: { textAnswer: textAnswer || null, submittedAt, ...fileData },
  });

  // ส่งไฟล์ใหม่ทับ → ลบไฟล์เก่าทิ้ง (ถ้าลบไม่สำเร็จก็ไม่เป็นไร งานยังบันทึกแล้ว)
  if (file && existing?.filePath && existing.filePath !== file.path) {
    await getStorage()
      .remove([existing.filePath])
      .catch((e) => console.error("[submitAssignment] remove old file", e));
  }

  revalidatePath("/student", "layout");
  revalidatePath("/teacher", "layout");
  return { ok: true, late: submittedAt > assignment.dueDate };
}
