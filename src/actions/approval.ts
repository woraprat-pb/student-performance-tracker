"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ForbiddenError, requireApprover } from "@/lib/permissions";
import type { SimpleFormState } from "@/lib/validations";

/** อนุมัติ / ปฏิเสธ / ย้อนกลับเป็นรออนุมัติ บัญชีอาจารย์ (เฉพาะผู้อนุมัติ) */
export async function reviewTeacher(_prev: SimpleFormState, formData: FormData): Promise<SimpleFormState> {
  let approver;
  try {
    approver = await requireApprover();
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "คุณไม่มีสิทธิ์อนุมัติอาจารย์" };
    throw e;
  }

  const userId = String(formData.get("userId") ?? "");
  const intent = String(formData.get("intent") ?? "");
  const status = intent === "approve" ? "APPROVED" : intent === "reject" ? "REJECTED" : null;
  if (!status) return { error: "คำสั่งไม่ถูกต้อง" };
  if (userId === approver.id) return { error: "แก้สถานะของตัวเองไม่ได้" };

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, isDemo: true, name: true },
  });
  if (!target || target.role !== "TEACHER" || target.isDemo) return { error: "ไม่พบบัญชีอาจารย์นี้" };

  await prisma.user.update({ where: { id: userId }, data: { approvalStatus: status } });
  revalidatePath("/teacher", "layout");
  return {
    ok: true,
    message: status === "APPROVED" ? `อนุมัติ ${target.name} แล้ว` : `ปฏิเสธ ${target.name} แล้ว`,
  };
}
