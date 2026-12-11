import { Suspense } from "react";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { RedirectIfLoggedIn } from "@/components/redirect-if-logged-in";
import { LoginForm } from "@/app/login/login-form";

export const metadata = { title: "ทดลองใช้ | Student Performance Tracker" };

export default function DemoPage() {
  return (
    <>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <AuthCard
        title="ทดลองใช้ระบบ"
        description="เข้าสู่ระบบด้วยบัญชีตัวอย่างที่มีข้อมูลพร้อมดู ไม่ต้องสมัคร"
        footer={
          <p>
            ใช้งานจริง?{" "}
            <Link href="/signup" className="font-medium text-blue-600 hover:underline">
              สมัครสมาชิก
            </Link>{" "}
            ·{" "}
            <Link href="/login" className="font-medium text-blue-600 hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        }
      >
        <div className="space-y-4">
          <ul className="space-y-1 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            <li>• บัญชีอาจารย์: สร้างงาน ให้คะแนน เขียนโน้ต</li>
            <li>• บัญชีนักศึกษา: ส่งงาน ดูคะแนน ตอบโน้ต</li>
            <li>• ข้อมูลตัวอย่างใช้ร่วมกันกับทุกคน และอาจถูกรีเซ็ตเป็นค่าเริ่มต้นได้</li>
          </ul>
          <Suspense>
            <LoginForm mode="demo" />
          </Suspense>
        </div>
      </AuthCard>
    </>
  );
}
