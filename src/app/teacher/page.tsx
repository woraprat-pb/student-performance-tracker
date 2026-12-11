import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { isApprover, requireRole } from "@/lib/permissions";
import { daysUntil, formatDateTimeTH } from "@/lib/date";
import { ASSIGNMENT_TYPE_LABEL_TH } from "@/lib/validations";

export const metadata = { title: "ภาพรวม | อาจารย์" };

// อยู่ใน <Suspense> ของ teacher/layout.tsx แล้ว จึง query ข้อมูลได้เลย
export default async function TeacherHomePage({ searchParams }: PageProps<"/teacher">) {
  const user = await requireRole("TEACHER");
  const { deleted, course: courseCreated } = await searchParams;

  // query เดียวได้ทั้งวิชา งาน และจำนวนการส่ง (ลดจำนวนรอบไป DB)
  const courses = await prisma.course.findMany({
    where: { teacherId: user.id },
    orderBy: { code: "asc" },
    include: {
      _count: { select: { enrollments: true } },
      assignments: {
        orderBy: { dueDate: "asc" },
        include: {
          submissions: { select: { submittedAt: true, score: true } },
        },
      },
    },
  });

  const now = new Date();
  const data = courses.map((c) => {
    const assignments = c.assignments.map((a) => {
      const submitted = a.submissions.filter((s) => s.submittedAt).length;
      const waiting = a.submissions.filter((s) => s.submittedAt && s.score === null).length;
      const graded = a.submissions.filter((s) => s.score !== null).length;
      return { ...a, submitted, waiting, graded };
    });
    const waiting = assignments.reduce((sum, a) => sum + a.waiting, 0);
    return { ...c, assignments, waiting };
  });
  const totalWaiting = data.reduce((sum, c) => sum + c.waiting, 0);

  // ผู้ดูแลระบบเห็นจำนวนอาจารย์ที่รออนุมัติ
  const pendingTeachers = (await isApprover(user.id))
    ? await prisma.user.count({ where: { role: "TEACHER", approvalStatus: "PENDING" } })
    : 0;

  return (
    <div className="space-y-6">
      {courseCreated && (
        <p role="status" className="rounded-md bg-green-50 px-4 py-2 text-sm text-green-800">
          ✅ สร้างวิชาเรียบร้อยแล้ว ส่ง<strong>รหัสเข้าเรียน</strong>ให้นักศึกษาเพื่อเข้าร่วมวิชา
        </p>
      )}
      {pendingTeachers > 0 && (
        <Link
          href="/teacher/approvals"
          className="block rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-800 hover:bg-amber-100"
        >
          🧑‍🏫 มีอาจารย์รออนุมัติ {pendingTeachers} คน → ตรวจสอบ
        </Link>
      )}
      {deleted && (
        <p role="status" className="rounded-md bg-green-50 px-4 py-2 text-sm text-green-800">
          ✅ ลบงานเรียบร้อยแล้ว
        </p>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">สวัสดี {user.name} 👋</h1>
          <p className="text-slate-600">
            {totalWaiting > 0 ? `มีงานรอให้คะแนน ${totalWaiting} ชิ้น` : "ไม่มีงานค้างให้คะแนน"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/teacher/courses/new" className={buttonVariants({ variant: "outline" })}>
            + สร้างวิชา
          </Link>
          {data.length > 0 && (
            <Link href="/teacher/assignments/new" className={buttonVariants()}>
              + สร้างงาน
            </Link>
          )}
        </div>
      </div>

      {data.length === 0 && (
        <Card>
          <CardContent className="space-y-3 py-6 text-center">
            <p className="text-4xl">📚</p>
            <p className="font-medium">ยังไม่มีวิชาที่สอน</p>
            <p className="text-sm text-slate-500">สร้างวิชาแรก แล้วส่งรหัสเข้าเรียนให้นักศึกษา</p>
            <Link href="/teacher/courses/new" className={buttonVariants()}>
              + สร้างวิชา
            </Link>
          </CardContent>
        </Card>
      )}

      {data.map((c) => (
        <Card key={c.id}>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">
                  {c.code} {c.name}
                </CardTitle>
                <CardDescription>
                  ภาคเรียน {c.semester} · รหัสเข้าเรียน{" "}
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono font-semibold tracking-widest text-blue-700">
                    {c.joinCode}
                  </span>
                </CardDescription>
              </div>
              <dl className="grid w-full grid-cols-3 gap-2 text-center sm:w-auto">
                <Stat label="นักศึกษา" value={c._count.enrollments} />
                <Stat label="งาน/การสอบ" value={c.assignments.length} />
                <Stat label="รอให้คะแนน" value={c.waiting} highlight />
              </dl>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {c.assignments.length === 0 ? (
              <p className="text-slate-500">
                ยังไม่มีงาน{" "}
                <Link href={`/teacher/assignments/new?courseId=${c.id}`} className="text-blue-600 underline">
                  สร้างงานแรก
                </Link>
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-3 font-medium">งาน</th>
                    <th className="hidden py-2 pr-3 font-medium md:table-cell">ประเภท</th>
                    <th className="py-2 pr-3 font-medium">กำหนด</th>
                    <th className="whitespace-nowrap py-2 pr-3 text-right font-medium">ส่งแล้ว</th>
                    <th className="hidden py-2 text-right font-medium sm:table-cell">ให้คะแนนแล้ว</th>
                  </tr>
                </thead>
                <tbody>
                  {c.assignments.map((a) => {
                    const days = daysUntil(a.dueDate, now);
                    return (
                      <tr key={a.id} className="border-b last:border-0 hover:bg-slate-50">
                        <td className="py-3 pr-3">
                          <Link href={`/teacher/assignments/${a.id}`} className="font-medium hover:text-blue-600">
                            {a.title}
                          </Link>
                          {a.waiting > 0 && (
                            <Badge className="ml-2 border-transparent bg-orange-100 text-orange-800">
                              รอให้คะแนน {a.waiting}
                            </Badge>
                          )}
                        </td>
                        <td className="hidden py-3 pr-3 text-slate-600 md:table-cell">{ASSIGNMENT_TYPE_LABEL_TH[a.type]}</td>
                        <td className="py-3 pr-3 text-slate-600">
                          {formatDateTimeTH(a.dueDate)}
                          <span className={`block text-xs ${days < 0 ? "text-slate-400" : "text-blue-600"}`}>
                            {days >= 0 ? `อีก ${days} วัน` : "เลยกำหนดแล้ว"}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-right tabular-nums">
                          {a.requiresSubmission ? `${a.submitted} / ${c._count.enrollments}` : "—"}
                        </td>
                        <td className="hidden py-3 text-right tabular-nums sm:table-cell">
                          {a.graded} / {c._count.enrollments}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="min-w-20 rounded-lg bg-slate-50 px-3 py-2">
      <dd className={`text-xl font-bold ${highlight && value > 0 ? "text-orange-600" : ""}`}>{value}</dd>
      <dt className="text-xs text-slate-500">{label}</dt>
    </div>
  );
}
