"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/permissions";
import { noteSchema, type SimpleFormState } from "@/lib/validations";

/**
 * เพิ่มโน้ตประกอบการประเมิน (งาน 1 ชิ้น × นักศึกษา 1 คน)
 * - นักศึกษา: เขียนได้เฉพาะเรื่องของตัวเอง (studentId = ตัวเองเสมอ ไม่รับจากฟอร์ม)
 * - อาจารย์: เขียนถึงนักศึกษาที่ลงทะเบียนวิชาที่ตัวเองสอนเท่านั้น
 */
export async function addNote(_prev: SimpleFormState, formData: FormData): Promise<SimpleFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "กรุณาเข้าสู่ระบบ" };

  const assignmentId = String(formData.get("assignmentId") ?? "");
  const raw = String(formData.get("content") ?? "");
  const parsed = noteSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, value: raw };

  let studentId: string;
  if (user.role === "STUDENT") {
    studentId = user.id;
    const ok = await prisma.assignment.count({
      where: { id: assignmentId, course: { enrollments: { some: { studentId } } } },
    });
    if (!ok) return { error: "คุณไม่มีสิทธิ์เขียนโน้ตในงานนี้", value: raw };
  } else if (user.role === "TEACHER") {
    studentId = String(formData.get("studentId") ?? "");
    const ok = await prisma.assignment.count({
      where: {
        id: assignmentId,
        course: { teacherId: user.id, enrollments: { some: { studentId } } },
      },
    });
    if (!ok || !studentId) return { error: "คุณไม่มีสิทธิ์เขียนโน้ตในงานนี้", value: raw };
  } else {
    return { error: "คุณไม่มีสิทธิ์เขียนโน้ต" };
  }

  await prisma.note.create({
    data: { assignmentId, studentId, authorId: user.id, content: parsed.data },
  });

  revalidatePath("/teacher", "layout");
  revalidatePath("/student", "layout");
  return { ok: true, value: "" };
}
