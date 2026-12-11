import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GradeForm } from "@/components/grade-form";
import { NoteThread } from "@/components/note-thread";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { formatDateTimeTH } from "@/lib/date";
import { ASSIGNMENT_TYPE_LABEL_TH } from "@/lib/validations";

export const metadata = { title: "ให้คะแนน | อาจารย์" };

export default async function GradeStudentPage({
  params,
}: PageProps<"/teacher/assignments/[id]/students/[studentId]">) {
  const teacher = await requireRole("TEACHER");
  const { id, studentId } = await params;

  // งานต้องเป็นของวิชาที่สอน และนักศึกษาต้องลงทะเบียนวิชานั้น ไม่งั้น 404
  const assignment = await prisma.assignment.findFirst({
    where: { id, course: { teacherId: teacher.id, enrollments: { some: { studentId } } } },
    include: {
      course: {
        select: {
          code: true,
          name: true,
          enrollments: {
            select: { student: { select: { id: true, name: true, studentCode: true } } },
            orderBy: { student: { studentCode: "asc" } },
          },
        },
      },
    },
  });
  if (!assignment) notFound();

  const [student, submission, notes] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: studentId },
      select: { id: true, name: true, studentCode: true, yearLevel: true, major: true },
    }),
    prisma.submission.findUnique({ where: { assignmentId_studentId: { assignmentId: id, studentId } } }),
    prisma.note.findMany({
      where: { assignmentId: id, studentId },
      orderBy: { createdAt: "asc" },
      include: { author: { select: { id: true, name: true, role: true } } },
    }),
  ]);

  // ปุ่มไปนักศึกษาคนก่อนหน้า/ถัดไป (ให้คะแนนต่อกันได้เร็ว)
  const roster = assignment.course.enrollments.map((e) => e.student);
  const idx = roster.findIndex((s) => s.id === studentId);
  const prev = idx > 0 ? roster[idx - 1] : null;
  const next = idx < roster.length - 1 ? roster[idx + 1] : null;
  const base = `/teacher/assignments/${id}/students`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href={`/teacher/assignments/${id}`} className="text-slate-500 hover:text-slate-900">
          ← กลับไปที่งาน
        </Link>
        <div className="flex gap-3">
          {prev && (
            <Link href={`${base}/${prev.id}`} className="text-blue-600 hover:underline">
              ← {prev.name}
            </Link>
          )}
          {next && (
            <Link href={`${base}/${next.id}`} className="text-blue-600 hover:underline">
              {next.name} →
            </Link>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Badge variant="secondary">{ASSIGNMENT_TYPE_LABEL_TH[assignment.type]}</Badge>
          {assignment.course.code} · {assignment.title}
        </div>
        <h1 className="text-2xl font-semibold">{student.name}</h1>
        <p className="text-slate-600">
          รหัส {student.studentCode ?? "-"} · ปี {student.yearLevel ?? "-"} · {student.major ?? "-"}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>{assignment.requiresSubmission ? "งานที่ส่ง" : "การสอบ"}</CardTitle>
                <StatusBadge
                  dueDate={assignment.dueDate}
                  requiresSubmission={assignment.requiresSubmission}
                  submittedAt={submission?.submittedAt}
                  score={submission?.score}
                />
              </div>
              <CardDescription>
                กำหนด {formatDateTimeTH(assignment.dueDate)}
                {submission?.submittedAt && ` · ส่งเมื่อ ${formatDateTimeTH(submission.submittedAt)}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {!assignment.requiresSubmission ? (
                <p className="text-sm text-slate-600">การสอบในห้อง ไม่มีงานส่งผ่านระบบ กรอกคะแนนได้เลย</p>
              ) : !submission?.submittedAt ? (
                <p className="text-sm text-slate-600">
                  นักศึกษายังไม่ได้ส่งงาน ให้คะแนนได้ (เช่น 0 สำหรับงานที่ไม่ส่ง) แต่หลังให้คะแนนแล้วนักศึกษาจะส่งงานไม่ได้
                </p>
              ) : (
                <>
                  {submission.textAnswer && (
                    <p className="whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-sm">{submission.textAnswer}</p>
                  )}
                  {submission.filePath && (
                    <a
                      href={`/api/files/${submission.id}`}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                    >
                      📎 {submission.fileName ?? "ไฟล์งาน"}
                    </a>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <NoteThread
            notes={notes}
            assignmentId={id}
            studentId={studentId}
            viewerId={teacher.id}
            viewerRole="TEACHER"
          />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>ให้คะแนน</CardTitle>
            {submission?.gradedAt && (
              <CardDescription>ให้คะแนนล่าสุด {formatDateTimeTH(submission.gradedAt)}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <GradeForm
              assignmentId={id}
              studentId={studentId}
              maxScore={assignment.maxScore}
              currentScore={submission?.score ?? null}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
