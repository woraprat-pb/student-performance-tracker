import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/permissions";
import { homePathFor } from "@/lib/routes";
import { LoginForm } from "./login-form";

export const metadata = { title: "เข้าสู่ระบบ | Student Performance Tracker" };

/** ถ้าล็อกอินอยู่แล้ว ไม่ต้องเห็นหน้า login ให้ส่งไปหน้าแรกของ role */
async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return null;
}

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-blue-50 to-slate-50 p-4">
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-blue-600 text-2xl text-white">
            🎓
          </div>
          <CardTitle className="text-xl">Student Performance Tracker</CardTitle>
          <CardDescription>ระบบติดตามผลการเรียน งานที่ได้รับมอบหมาย และการสอบ</CardDescription>
        </CardHeader>
        <CardContent>
          {/* LoginForm อ่าน ?next= จาก URL จึงต้องอยู่ใน Suspense */}
          <Suspense>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
