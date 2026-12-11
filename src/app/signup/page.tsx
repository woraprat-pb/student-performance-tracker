import { Suspense } from "react";
import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { RedirectIfLoggedIn } from "@/components/redirect-if-logged-in";
import { SignUpForm } from "./signup-form";

export const metadata = { title: "สมัครสมาชิก | Student Performance Tracker" };

export default function SignUpPage() {
  return (
    <>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <AuthCard
        wide
        title="สมัครสมาชิก"
        description="สร้างบัญชีนักศึกษาหรืออาจารย์"
        footer={
          <p>
            มีบัญชีแล้ว?{" "}
            <Link href="/login" className="font-medium text-blue-600 hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        }
      >
        <SignUpForm />
      </AuthCard>
    </>
  );
}
