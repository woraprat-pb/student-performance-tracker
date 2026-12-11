"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { readSignUpForm, signUpSchema, type SignUpField, type SignUpState } from "@/lib/validations";

/**
 * สมัครสมาชิก
 * สร้างบัญชีเองที่ server (Better Auth ปิด sign-up endpoint ไว้) เพื่อควบคุม role ได้เต็มที่
 * - นักศึกษา: ใช้งานได้ทันที
 * - อาจารย์: สถานะ "รออนุมัติ" จนกว่าอาจารย์ที่อนุมัติแล้วจะกดอนุมัติ
 *   (ยกเว้นอีเมลใน ADMIN_EMAILS ที่อนุมัติทันที ใช้สร้างผู้ดูแลคนแรก)
 */
export async function signUp(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const raw = readSignUpForm(formData);
  // ห้ามส่งรหัสผ่านกลับไปที่ browser
  const values = { ...raw, password: "", confirmPassword: "" };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: SignUpState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = (issue.path[0] ?? "role") as SignUpField;
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { fieldErrors, values };
  }
  const d = parsed.data;

  const approvalStatus = d.role === "TEACHER" && !isAdminEmail(d.email) ? "PENDING" : "APPROVED";
  const passwordHash = await hashPassword(d.password);

  try {
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: d.name,
          email: d.email,
          role: d.role,
          approvalStatus,
          ...(d.role === "STUDENT"
            ? { studentCode: d.studentCode, yearLevel: d.yearLevel, major: d.major }
            : {}),
        },
      });
      // Better Auth เก็บรหัสผ่านไว้ในตาราง account (providerId = "credential")
      await tx.account.create({
        data: { userId: user.id, accountId: user.id, providerId: "credential", password: passwordHash },
      });
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const target = String((e.meta?.target as string[] | string | undefined) ?? "");
      if (target.includes("studentCode")) {
        return { fieldErrors: { studentCode: "รหัสนักศึกษานี้ถูกใช้สมัครแล้ว" }, values };
      }
      return { fieldErrors: { email: "อีเมลนี้ถูกใช้สมัครแล้ว" }, values };
    }
    throw e;
  }

  // ล็อกอินให้ทันทีหลังสมัคร (plugin nextCookies ตั้ง cookie ให้ใน Server Action)
  await auth.api.signInEmail({
    body: { email: d.email, password: d.password },
    headers: await headers(),
  });

  if (d.role === "STUDENT") redirect("/student?welcome=1");
  redirect(approvalStatus === "APPROVED" ? "/teacher" : "/pending");
}
