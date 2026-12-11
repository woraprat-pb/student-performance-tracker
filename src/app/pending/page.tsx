import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { LogoutButton } from "@/components/logout-button";
import { getAccountFlags, getCurrentUser } from "@/lib/permissions";
import { homePathFor } from "@/lib/routes";

export const metadata = { title: "รออนุมัติ | Student Performance Tracker" };

async function PendingContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const flags = await getAccountFlags(user.id);
  // อนุมัติแล้ว หรือไม่ใช่อาจารย์ → ไม่ต้องอยู่หน้านี้
  if (!flags || flags.role !== "TEACHER" || flags.approvalStatus === "APPROVED") {
    redirect(homePathFor(user.role));
  }
  const rejected = flags.approvalStatus === "REJECTED";

  return (
    <AuthCard
      title={rejected ? "บัญชีอาจารย์ไม่ได้รับอนุมัติ" : "บัญชีอาจารย์กำลังรออนุมัติ"}
      description={user.email}
    >
      <div className="space-y-4 text-center">
        <p className="text-5xl">{rejected ? "🚫" : "⏳"}</p>
        <p className="text-slate-600">
          {rejected
            ? "บัญชีนี้ถูกปฏิเสธโดยผู้ดูแล หากคิดว่าเป็นความผิดพลาด กรุณาติดต่อผู้ดูแลระบบ"
            : "อาจารย์ในระบบจะตรวจสอบและอนุมัติบัญชีของคุณ หลังได้รับอนุมัติ ให้รีเฟรชหน้านี้เพื่อเริ่มใช้งาน"}
        </p>
        <LogoutButton />
      </div>
    </AuthCard>
  );
}

export default function PendingPage() {
  return (
    <Suspense fallback={<p className="m-auto text-slate-500">กำลังโหลด...</p>}>
      <PendingContent />
    </Suspense>
  );
}
