import { Suspense } from "react";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { RedirectIfLoggedIn } from "@/components/redirect-if-logged-in";
import { LoginForm } from "./login-form";

export const metadata = { title: "เข้าสู่ระบบ | Student Performance Tracker" };

export default function LoginPage() {
  return (
    <>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <AuthCard
        title="เข้าสู่ระบบ"
        description="Student Performance Tracker: ระบบติดตามผลการเรียน งาน และการสอบ"
        footer={
          <>
            <p>
              ยังไม่มีบัญชี?{" "}
              <Link href="/signup" className="font-medium text-blue-600 hover:underline">
                สมัครสมาชิก
              </Link>
            </p>
            <p>
              อยากลองดูระบบก่อน?{" "}
              <Link href="/demo" className="font-medium text-blue-600 hover:underline">
                ทดลองใช้ด้วยบัญชีตัวอย่าง
              </Link>
            </p>
          </>
        }
      >
        {/* LoginForm อ่าน ?next= จาก URL จึงต้องอยู่ใน Suspense */}
        <Suspense>
          <LoginForm />
        </Suspense>
      </AuthCard>
    </>
  );
}
