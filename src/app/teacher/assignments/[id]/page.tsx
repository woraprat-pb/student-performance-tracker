import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { AssignmentForm } from "@/components/assignment-form";
import { DeleteAssignmentButton } from "@/components/delete-assignment-button";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { daysUntil, dateToBangkokInput, formatDateTimeTH } from "@/lib/date";
import { getSubmissionStatus } from "@/lib/status";
import { ASSIGNMENT_TYPE_LABEL_TH } from "@/lib/validations";

export const metadata = { title: "รายละเอียดงาน | อาจารย์" };

const SAVED_MESSAGE: Record<string, string> = {
  created: "✅ สร้างงานเรียบร้อยแล้ว",
  updated: "✅ บันทึกการแก้ไขเรียบร้อยแล้ว",
};

export default async function TeacherAssignmentPage({
  params,
  searchParams,
}: PageProps<"/teacher/assignments/[id]">) {
  const user = await requireRole("TEACHER");
  const { id } = await params;
  const { saved } = await searchParams;

  // เงื่อนไข course.teacherId ทำให้อาจารย์คนอื่นเปิดงานนี้ไม่ได้ (ได้ 404)
  const assignment = await prisma.assignment.findFirst({
    where: { id, course: { teacherId: user.id } },
    include: {
      course: {
        include: {
          enrollments: {
            include: { student: { select: { id: true, name: true, studentCode: true } } },
            orderBy: { student: { studentCode: "asc" } },
          },
        },
      },
      submissions: true,
      _count: { select: { notes: true } },
    },
  });
  if (!assignment) notFound();

  const now = new Date();
  const subByStudent = new Map(assignment.submissions.map((s) => [s.studentId, s]));
  const rows = assignment.course.enrollments.map(({ student }) => ({
    student,
    submission: subByStudent.get(student.id),
  }));

  const summary = { submitted: 0, late: 0, missing: 0, pending: 0, graded: 0 };
  for (const { submission } of rows) {
    if (submission?.score != null) summary.graded++;
    if (!assignment.requiresSubmission) continue;
    const st = getSubmissionStatus(assignment.dueDate, submission?.submittedAt, now);
    if (st === "SUBMITTED") summary.submitted++;
    else if (st === "LATE") summary.late++;
    else if (st === "MISSING") summary.missing++;
    else summary.pending++;
  }

  const days = daysUntil(assignment.dueDate, now);
  const savedMsg = typeof saved === "string" ? SAVED_MESSAGE[saved] : undefined;

  return (
    <div className="space-y-6">
      <Link href="/teacher" className="text-sm text-slate-500 hover:text-slate-900">
        ← กลับหน้าภาพรวม
      </Link>

      {savedMsg && (
        <p role="status" className="rounded-md bg-green-50 px-4 py-2 text-sm text-green-800">
          {savedMsg}
        </p>
      )}

      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{ASSIGNMENT_TYPE_LABEL_TH[assignment.type]}</Badge>
          <span className="text-sm text-slate-500">
            {assignment.course.code} {assignment.course.name}
          </span>
        </div>
        <h1 className="text-2xl font-semibold">{assignment.title}</h1>
        <p className="text-slate-600">
          กำหนด {formatDateTimeTH(assignment.dueDate)} ·{" "}
          {days >= 0 ? `อีก ${days} วัน` : `เลยมาแล้ว ${-days} วัน`} · คะแนนเต็ม {assignment.maxScore}
          {assignment.weight > 0 && ` · น้ำหนัก ${assignment.weight}%`}
        </p>
      </div>

      {/* ───────── สถานะนักศึกษา ───────── */}
      <Card>
        <CardHeader>
          <CardTitle>สถานะของนักศึกษา ({rows.length} คน)</CardTitle>
          <CardDescription>
            {assignment.requiresSubmission
              ? `ส่งแล้ว ${summary.submitted} · ส่งช้า ${summary.late} · ไม่ส่ง ${summary.missing} · ยังไม่ส่ง ${summary.pending} · ให้คะแนนแล้ว ${summary.graded}`
              : `การสอบ (ไม่ต้องส่งผ่านระบบ) · มีคะแนนแล้ว ${summary.graded} จาก ${rows.length} คน`}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {rows.length === 0 ? (
            <p className="text-slate-500">ยังไม่มีนักศึกษาในวิชานี้</p>
          ) : (
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-2 pr-3 font-medium">รหัส</th>
                  <th className="py-2 pr-3 font-medium">ชื่อ</th>
                  <th className="py-2 pr-3 font-medium">สถานะ</th>
                  <th className="py-2 pr-3 font-medium">ส่งเมื่อ</th>
                  <th className="py-2 pr-3 font-medium">งานที่ส่ง</th>
                  <th className="py-2 pr-3 text-right font-medium">คะแนน</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ student, submission }) => (
                  <tr key={student.id} className="border-b last:border-0">
                    <td className="py-3 pr-3 tabular-nums">{student.studentCode ?? "-"}</td>
                    <td className="py-3 pr-3">
                      <Link
                        href={`/teacher/assignments/${assignment.id}/students/${student.id}`}
                        className="hover:text-blue-600"
                      >
                        {student.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge
                        dueDate={assignment.dueDate}
                        requiresSubmission={assignment.requiresSubmission}
                        submittedAt={submission?.submittedAt}
                        score={submission?.score}
                        now={now}
                      />
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {submission?.submittedAt ? formatDateTimeTH(submission.submittedAt) : "-"}
                    </td>
                    <td className="max-w-64 py-3 pr-3">
                      {submission?.filePath && (
                        <a
                          href={`/api/files/${submission.id}`}
                          target="_blank"
                          rel="noopener"
                          className="block truncate text-blue-600 hover:underline"
                        >
                          📎 {submission.fileName ?? "ไฟล์งาน"}
                        </a>
                      )}
                      {submission?.textAnswer && (
                        <p className="line-clamp-2 text-slate-600" title={submission.textAnswer}>
                          {submission.textAnswer}
                        </p>
                      )}
                      {!submission?.filePath && !submission?.textAnswer && <span className="text-slate-400">-</span>}
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums">
                      {submission?.score != null ? `${submission.score} / ${assignment.maxScore}` : "-"}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/teacher/assignments/${assignment.id}/students/${student.id}`}
                        className={buttonVariants({
                          size: "sm",
                          variant: submission?.submittedAt && submission.score == null ? "default" : "outline",
                        })}
                      >
                        {submission?.score != null ? "ดู/แก้คะแนน" : "ให้คะแนน"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* ───────── แก้ไข / ลบ ───────── */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>แก้ไขงาน</CardTitle>
          </CardHeader>
          <CardContent>
            <AssignmentForm
              mode="edit"
              assignmentId={assignment.id}
              courses={[assignment.course]}
              cancelHref="/teacher"
              defaults={{
                courseId: assignment.courseId,
                title: assignment.title,
                description: assignment.description ?? "",
                type: assignment.type,
                requiresSubmission: assignment.requiresSubmission ? "on" : "",
                dueDate: dateToBangkokInput(assignment.dueDate),
                maxScore: String(assignment.maxScore),
                weight: String(assignment.weight),
              }}
            />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>ลบงาน</CardTitle>
            <CardDescription>ใช้เมื่อสร้างงานผิด งานที่ส่งและคะแนนจะหายไปด้วย</CardDescription>
          </CardHeader>
          <CardContent>
            <DeleteAssignmentButton
              assignmentId={assignment.id}
              affected={assignment.submissions.length + assignment._count.notes}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
