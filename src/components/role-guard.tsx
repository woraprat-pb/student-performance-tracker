import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAccountFlags, getCurrentUser, isApprover } from "@/lib/permissions";
import { homePathFor, type AppRole } from "@/lib/routes";
import { AppShell } from "@/components/app-shell";

/**
 * ใช้ใน layout ของ /student และ /teacher
 * - ยังไม่ล็อกอิน → /login
 * - ล็อกอินแล้วแต่ role ไม่ตรง → ส่งไปหน้าแรกของ role ตัวเอง
 * - อาจารย์ที่รออนุมัติ/ถูกปฏิเสธ → /pending
 * ต้องอยู่ใน <Suspense> เพราะอ่าน headers (Next.js 16 cacheComponents)
 */
export async function RoleGuard({ role, children }: { role: AppRole; children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(homePathFor(user.role));

  // อาจารย์ที่ยังไม่ได้รับอนุมัติ เข้าหน้าอาจารย์ไม่ได้
  let canApprove = false;
  if (role === "TEACHER") {
    const flags = await getAccountFlags(user.id);
    if (flags?.approvalStatus !== "APPROVED") redirect("/pending");
    canApprove = await isApprover(user.id);
  }

  return (
    <AppShell user={{ name: user.name, email: user.email, role }} canApprove={canApprove}>
      {children}
    </AppShell>
  );
}
