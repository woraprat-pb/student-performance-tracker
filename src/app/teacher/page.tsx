import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";

export const metadata = { title: "ภาพรวม | อาจารย์" };

// อยู่ใน <Suspense> ของ teacher/layout.tsx แล้ว จึง query ข้อมูลได้เลย
export default async function TeacherHomePage() {
  const user = await requireRole("TEACHER");

  const courses = await prisma.course.findMany({
    where: { teacherId: user.id },
    orderBy: { code: "asc" },
    include: {
      _count: { select: { enrollments: true, assignments: true } },
    },
  });

  // งานที่นักศึกษาส่งแล้วแต่ยังไม่ได้ให้คะแนน แล้วนับแยกตามวิชา
  const waiting = await prisma.submission.findMany({
    where: {
      submittedAt: { not: null },
      score: null,
      assignment: { course: { teacherId: user.id } },
    },
    select: { assignment: { select: { courseId: true } } },
  });
  const waitingByCourse = new Map<string, number>();
  for (const w of waiting) {
    const id = w.assignment.courseId;
    waitingByCourse.set(id, (waitingByCourse.get(id) ?? 0) + 1);
  }
  const totalWaiting = waiting.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">สวัสดี {user.name} 👋</h1>
        <p className="text-slate-600">
          {totalWaiting > 0 ? `มีงานรอให้คะแนน ${totalWaiting} ชิ้น` : "ไม่มีงานค้างให้คะแนน"}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">วิชาที่สอน</h2>
        {courses.length === 0 && <p className="text-slate-500">ยังไม่มีวิชาที่สอน</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <CardTitle>
                  {c.code} {c.name}
                </CardTitle>
                <CardDescription>ภาคเรียน {c.semester}</CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-3 gap-2 text-center">
                  <Stat label="นักศึกษา" value={c._count.enrollments} />
                  <Stat label="งาน/การสอบ" value={c._count.assignments} />
                  <Stat label="รอให้คะแนน" value={waitingByCourse.get(c.id) ?? 0} highlight />
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <dd className={`text-2xl font-bold ${highlight && value > 0 ? "text-orange-600" : ""}`}>{value}</dd>
      <dt className="text-xs text-slate-500">{label}</dt>
    </div>
  );
}
