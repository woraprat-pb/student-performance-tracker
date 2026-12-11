import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AssignmentForm } from "@/components/assignment-form";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { defaultDueInput } from "@/lib/date";

export const metadata = { title: "สร้างงาน | อาจารย์" };

export default async function NewAssignmentPage({ searchParams }: PageProps<"/teacher/assignments/new">) {
  const user = await requireRole("TEACHER");
  const { courseId } = await searchParams;

  const courses = await prisma.course.findMany({
    where: { teacherId: user.id },
    select: { id: true, code: true, name: true },
    orderBy: { code: "asc" },
  });

  // เลือกวิชาให้อัตโนมัติ ถ้ามาจากปุ่มของวิชานั้น หรือสอนอยู่วิชาเดียว
  const preset =
    typeof courseId === "string" && courses.some((c) => c.id === courseId)
      ? courseId
      : courses.length === 1
        ? courses[0].id
        : "";

  // ค่าเริ่มต้นกำหนดส่ง: อีก 7 วัน เวลา 23:59 น. (เวลาไทย)
  const dueInput = defaultDueInput(7);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/teacher" className="text-sm text-slate-500 hover:text-slate-900">
        ← กลับหน้าภาพรวม
      </Link>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">สร้างงาน / การสอบใหม่</CardTitle>
          <CardDescription>นักศึกษาทุกคนในวิชาจะเห็นงานนี้ทันทีหลังบันทึก</CardDescription>
        </CardHeader>
        <CardContent>
          {courses.length === 0 ? (
            <p className="text-slate-500">
              คุณยังไม่มีวิชาที่สอน{" "}
              <Link href="/teacher/courses/new" className="text-blue-600 underline">
                สร้างวิชาก่อน
              </Link>
            </p>
          ) : (
            <AssignmentForm
              mode="create"
              courses={courses}
              cancelHref="/teacher"
              defaults={{
                courseId: preset,
                title: "",
                description: "",
                type: "HOMEWORK",
                requiresSubmission: "on",
                dueDate: dueInput,
                maxScore: "10",
                weight: "0",
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
