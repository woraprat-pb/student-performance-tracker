"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ForbiddenError, requireApprover } from "@/lib/permissions";
import { isAdminEmail } from "@/lib/admin";
import type { SimpleFormState } from "@/lib/validations";

/** อนุมัติ / ปฏิเสธ / ระงับสิทธิ์ บัญชีอาจารย์ (เฉพาะผู้ดูแลระบบใน ADMIN_EMAILS) */
export async function reviewTeacher(_prev: SimpleFormState, formData: FormData): Promise<SimpleFormState> {
  let approver;
  try {
    approver = await requireApprover();
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "เฉพาะผู้ดูแลระบบเท่านั้นที่อนุมัติหรือระงับสิทธิ์อาจารย์ได้" };
    throw e;
  }

  const userId = String(formData.get("userId") ?? "");
  const intent = String(formData.get("intent") ?? "");
  const status = intent === "approve" ? "APPROVED" : intent === "reject" ? "REJECTED" : null;
  if (!status) return { error: "คำสั่งไม่ถูกต้อง" };
  if (userId === approver.id) return { error: "แก้สถานะของตัวเองไม่ได้" };

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, isDemo: true, name: true, email: true },
  });
  if (!target || target.role !== "TEACHER" || target.isDemo) return { error: "ไม่พบบัญชีอาจารย์นี้" };
  if (isAdminEmail(target.email)) return { error: "แก้สถานะของผู้ดูแลระบบไม่ได้" };

  await prisma.user.update({ where: { id: userId }, data: { approvalStatus: status } });
  revalidatePath("/teacher", "layout");
  return {
    ok: true,
    message: status === "APPROVED" ? `อนุมัติ ${target.name} แล้ว` : `ปฏิเสธ ${target.name} แล้ว`,
  };
}
