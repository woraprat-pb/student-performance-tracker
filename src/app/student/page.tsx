import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JoinCourseForm } from "@/components/join-course-form";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { getExamStatus, getSubmissionStatus } from "@/lib/status";
import { calcPercent, round2, toLetterGrade } from "@/lib/grade";
import { daysUntil, formatDateTimeTH } from "@/lib/date";

export const metadata = { title: "ภาพรวม | นักศึกษา" };

// อยู่ใน <Suspense> ของ student/layout.tsx แล้ว จึง query ข้อมูลได้เลย
export default async function StudentHomePage({ searchParams }: PageProps<"/student">) {
  const user = await requireRole("STUDENT");
  const { welcome } = await searchParams;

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

  // งานที่ยังไม่ส่งและครบกำหนดภายใน 7 วัน
  const upcoming = enrollments
    .flatMap(({ course }) => course.assignments.map((a) => ({ ...a, courseCode: course.code })))
    .filter((a) => {
      const d = daysUntil(a.dueDate, now);
      return a.requiresSubmission && !a.submissions[0]?.submittedAt && a.dueDate > now && d <= 7;
    })
    .sort((x, y) => x.dueDate.getTime() - y.dueDate.getTime());

  return (
    <div className="space-y-6">
      {welcome && (
        <p role="status" className="rounded-md bg-green-50 px-4 py-2 text-sm text-green-800">
          🎉 สมัครสมาชิกเรียบร้อย กรอกรหัสเข้าเรียนจากอาจารย์เพื่อเข้าร่วมวิชาแรกของคุณ
        </p>
      )}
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

      {upcoming.length > 0 && (
        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader>
            <CardTitle>⏰ ใกล้ถึงกำหนดส่ง (7 วัน)</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {upcoming.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/student/assignments/${a.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 hover:text-blue-600"
                  >
                    <span className="font-medium">
                      {a.title} <span className="text-sm font-normal text-slate-500">· {a.courseCode}</span>
                    </span>
                    <span className="text-sm text-orange-700">
                      {formatDateTimeTH(a.dueDate)} (อีก {daysUntil(a.dueDate, now)} วัน)
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">วิชาที่ลงทะเบียน</h2>
          <Link href="/student/assignments" className="text-sm text-blue-600 hover:underline">
            ดูงานทั้งหมด →
          </Link>
        </div>
        {courses.length === 0 && (
          <p className="text-slate-500">ยังไม่ได้เข้าร่วมวิชาใด กรอกรหัสเข้าเรียนด้านล่างเพื่อเริ่มต้น</p>
        )}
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

      <Card>
        <CardHeader>
          <CardTitle>เข้าร่วมวิชาใหม่</CardTitle>
          <CardDescription>อาจารย์จะให้รหัสเข้าเรียน 6 ตัวของแต่ละวิชา</CardDescription>
        </CardHeader>
        <CardContent>
          <JoinCourseForm />
        </CardContent>
      </Card>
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
