import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CourseForm } from "@/components/course-form";
import { requireRole } from "@/lib/permissions";

export const metadata = { title: "สร้างวิชา | อาจารย์" };

export default async function NewCoursePage() {
  await requireRole("TEACHER");
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/teacher" className="text-sm text-slate-500 hover:text-slate-900">
        ← กลับหน้าภาพรวม
      </Link>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">สร้างวิชาใหม่</CardTitle>
          <CardDescription>
            ระบบจะสร้าง <strong>รหัสเข้าเรียน</strong> 6 ตัวให้ ส่งรหัสนี้ให้นักศึกษาเพื่อเข้าร่วมวิชา
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CourseForm />
        </CardContent>
      </Card>
    </div>
  );
}
