import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { getExamStatus, getSubmissionStatus } from "@/lib/status";
import { calcPercent, round2, toLetterGrade } from "@/lib/grade";

export const metadata = { title: "ภาพรวม | นักศึกษา" };

// อยู่ใน <Suspense> ของ student/layout.tsx แล้ว จึง query ข้อมูลได้เลย
export default async function StudentHomePage() {
  const user = await requireRole("STUDENT");

  const [profile, enrollments] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { name: true, email: true, studentCode: true, yearLevel: true, major: true },
    }),
    prisma.enrollment.findMany({
      where: { studentId: user.id },
      include: {
        course: {
          include: {
            teacher: { select: { name: true } },
            assignments: {
              orderBy: { dueDate: "asc" },
              include: { submissions: { where: { studentId: user.id } } },
            },
          },
        },
      },
    }),
  ]);

  const now = new Date();
  const courses = enrollments.map(({ course }) => {
    const counts = { submitted: 0, late: 0, missing: 0, pending: 0, examsScored: 0 };
    for (const a of course.assignments) {
      const sub = a.submissions[0];
      if (!a.requiresSubmission) {
        if (getExamStatus(a.dueDate, sub?.score, now) === "SCORED") counts.examsScored++;
        continue;
      }
      const status = getSubmissionStatus(a.dueDate, sub?.submittedAt, now);
      if (status === "SUBMITTED") counts.submitted++;
      else if (status === "LATE") counts.late++;
      else if (status === "MISSING") counts.missing++;
      else counts.pending++;
    }
    const percent = calcPercent(
      course.assignments.map((a) => ({
        score: a.submissions[0]?.score ?? null,
        maxScore: a.maxScore,
        weight: a.weight,
      })),
    );
    return { course, counts, percent };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">สวัสดี {profile.name} 👋</h1>
        <p className="text-slate-600">ภาพรวมผลการเรียนของคุณ</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ข้อมูลนักศึกษา</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <Info label="รหัสนักศึกษา" value={profile.studentCode ?? "-"} />
            <Info label="ชั้นปี" value={profile.yearLevel ? `ปี ${profile.yearLevel}` : "-"} />
            <Info label="สาขา" value={profile.major ?? "-"} />
            <Info label="อีเมล" value={profile.email} />
          </dl>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">วิชาที่ลงทะเบียน</h2>
        {courses.length === 0 && <p className="text-slate-500">ยังไม่ได้ลงทะเบียนวิชาใด</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map(({ course, counts, percent }) => (
            <Card key={course.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle>
                      {course.code} {course.name}
                    </CardTitle>
                    <CardDescription>
                      ภาคเรียน {course.semester} · {course.teacher.name}
                    </CardDescription>
                  </div>
                  {percent !== null && (
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">{toLetterGrade(percent)}</p>
                      <p className="text-xs text-slate-500">{round2(percent)}%</p>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100">ส่งแล้ว {counts.submitted}</Badge>
                <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">ส่งช้า {counts.late}</Badge>
                <Badge className="bg-red-100 text-red-800 hover:bg-red-100">ไม่ส่ง {counts.missing}</Badge>
                <Badge variant="secondary">รอส่ง {counts.pending}</Badge>
                <Badge variant="outline">สอบที่มีคะแนน {counts.examsScored}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium break-all">{value}</dd>
    </div>
  );
}
