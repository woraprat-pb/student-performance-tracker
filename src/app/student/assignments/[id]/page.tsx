import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { SubmitForm } from "@/components/submit-form";
import { NoteThread } from "@/components/note-thread";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { daysUntil, formatDateTimeTH } from "@/lib/date";
import { round2 } from "@/lib/grade";
import { ASSIGNMENT_TYPE_LABEL_TH } from "@/lib/validations";

export const metadata = { title: "รายละเอียดงาน | นักศึกษา" };

export default async function StudentAssignmentPage({ params }: PageProps<"/student/assignments/[id]">) {
  const user = await requireRole("STUDENT");
  const { id } = await params;

  // เห็นได้เฉพาะงานของวิชาที่ลงทะเบียน
  const assignment = await prisma.assignment.findFirst({
    where: { id, course: { enrollments: { some: { studentId: user.id } } } },
    include: {
      course: { select: { code: true, name: true, teacher: { select: { name: true } } } },
      submissions: { where: { studentId: user.id } },
    },
  });
  if (!assignment) notFound();

  const notes = await prisma.note.findMany({
    where: { assignmentId: assignment.id, studentId: user.id },
    orderBy: { createdAt: "asc" },
    include: { author: { select: { id: true, name: true, role: true } } },
  });

  const sub = assignment.submissions[0];
  const now = new Date();
  const days = daysUntil(assignment.dueDate, now);
  const graded = sub?.score != null;
  const canSubmit = assignment.requiresSubmission && !graded;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/student/assignments" className="text-sm text-slate-500 hover:text-slate-900">
        ← งานทั้งหมด
      </Link>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{ASSIGNMENT_TYPE_LABEL_TH[assignment.type]}</Badge>
          <span className="text-sm text-slate-500">
            {assignment.course.code} {assignment.course.name} · {assignment.course.teacher.name}
          </span>
        </div>
        <h1 className="text-2xl font-semibold">{assignment.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-slate-600">
          <StatusBadge
            dueDate={assignment.dueDate}
            requiresSubmission={assignment.requiresSubmission}
            submittedAt={sub?.submittedAt}
            score={sub?.score}
            now={now}
          />
          <span>
            {assignment.requiresSubmission ? "กำหนดส่ง" : "วันสอบ"} {formatDateTimeTH(assignment.dueDate)}
          </span>
          <span className={days >= 0 ? "text-blue-600" : "text-slate-400"}>
            ({days >= 0 ? `อีก ${days} วัน` : `เลยมาแล้ว ${-days} วัน`})
          </span>
        </div>
        <p className="text-sm text-slate-500">
          คะแนนเต็ม {assignment.maxScore}
          {assignment.weight > 0 && ` · คิดเป็น ${assignment.weight}% ของเกรด`}
        </p>
      </div>

      {assignment.description && (
        <Card>
          <CardHeader>
            <CardTitle>รายละเอียดงาน</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-slate-700">{assignment.description}</p>
          </CardContent>
        </Card>
      )}

      {graded && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader>
            <CardTitle>ผลการประเมิน</CardTitle>
            {sub.gradedAt && <CardDescription>ให้คะแนนเมื่อ {formatDateTimeTH(sub.gradedAt)}</CardDescription>}
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-700">
              {sub.score} <span className="text-lg font-normal text-slate-500">/ {assignment.maxScore}</span>
            </p>
            <p className="text-sm text-slate-600">{round2((sub.score! / assignment.maxScore) * 100)}%</p>
          </CardContent>
        </Card>
      )}

      {sub?.submittedAt && (
        <Card>
          <CardHeader>
            <CardTitle>งานที่ส่งแล้ว</CardTitle>
            <CardDescription>ส่งเมื่อ {formatDateTimeTH(sub.submittedAt)}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sub.textAnswer && <p className="whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-sm">{sub.textAnswer}</p>}
            {sub.filePath && (
              <a
                href={`/api/files/${sub.id}`}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
              >
                📎 {sub.fileName ?? "ไฟล์งาน"}
              </a>
            )}
          </CardContent>
        </Card>
      )}

      {canSubmit ? (
        <Card>
          <CardHeader>
            <CardTitle>{sub?.submittedAt ? "ส่งงานใหม่" : "ส่งงาน"}</CardTitle>
            <CardDescription>
              {sub?.submittedAt
                ? "ส่งใหม่ได้จนกว่าอาจารย์จะให้คะแนน งานใหม่จะแทนที่งานเดิม"
                : days < 0
                  ? "เลยกำหนดแล้ว ยังส่งได้ แต่จะแสดงสถานะ \"ส่งช้า\""
                  : "ส่งได้ทั้งพิมพ์คำตอบ แนบไฟล์ หรือทั้งสองอย่าง"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SubmitForm
              assignmentId={assignment.id}
              defaultText={sub?.textAnswer ?? ""}
              currentFileName={sub?.fileName ?? null}
              isResubmit={!!sub?.submittedAt}
            />
          </CardContent>
        </Card>
      ) : (
        !graded && (
          <p className="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600">
            การสอบนี้ไม่ต้องส่งผ่านระบบ อาจารย์จะกรอกคะแนนให้หลังสอบ
          </p>
        )
      )}

      <NoteThread notes={notes} assignmentId={assignment.id} viewerId={user.id} viewerRole="STUDENT" />
    </div>
  );
}
