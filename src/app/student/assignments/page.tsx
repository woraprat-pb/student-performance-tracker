import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/permissions";
import { daysUntil, formatDateTimeTH } from "@/lib/date";
import { getSubmissionStatus } from "@/lib/status";
import { cn } from "@/lib/utils";
import { ASSIGNMENT_TYPE_LABEL_TH } from "@/lib/validations";

export const metadata = { title: "งานของฉัน | นักศึกษา" };

const FILTERS = [
  { key: "all", label: "ทั้งหมด" },
  { key: "todo", label: "ยังไม่ส่ง" },
  { key: "missing", label: "เลยกำหนด" },
  { key: "submitted", label: "ส่งแล้ว" },
  { key: "late", label: "ส่งช้า" },
  { key: "exam", label: "การสอบ" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

export default async function StudentAssignmentsPage({ searchParams }: PageProps<"/student/assignments">) {
  const user = await requireRole("STUDENT");
  const { status } = await searchParams;
  const filter: FilterKey = FILTERS.some((f) => f.key === status) ? (status as FilterKey) : "all";

  const assignments = await prisma.assignment.findMany({
    where: { course: { enrollments: { some: { studentId: user.id } } } },
    orderBy: { dueDate: "asc" },
    include: {
      course: { select: { code: true } },
      submissions: { where: { studentId: user.id }, select: { submittedAt: true, score: true } },
    },
  });

  const now = new Date();
  const rows = assignments.map((a) => {
    const sub = a.submissions[0];
    const st = a.requiresSubmission ? getSubmissionStatus(a.dueDate, sub?.submittedAt, now) : null;
    return { a, sub, st };
  });

  const match: Record<FilterKey, (r: (typeof rows)[number]) => boolean> = {
    all: () => true,
    todo: (r) => r.st === "NOT_SUBMITTED",
    missing: (r) => r.st === "MISSING",
    submitted: (r) => r.st === "SUBMITTED",
    late: (r) => r.st === "LATE",
    exam: (r) => r.st === null,
  };
  const counts = Object.fromEntries(FILTERS.map((f) => [f.key, rows.filter(match[f.key]).length]));
  const shown = rows.filter(match[filter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">งานของฉัน</h1>
        <p className="text-slate-600">งานและการสอบทั้งหมด เรียงตามกำหนดส่ง</p>
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="กรองตามสถานะ">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/student/assignments" : `/student/assignments?status=${f.key}`}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              filter === f.key ? "border-blue-600 bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50",
            )}
          >
            {f.label} ({counts[f.key]})
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="rounded-md bg-slate-100 px-4 py-6 text-center text-slate-500">ไม่มีงานในหมวดนี้</p>
      ) : (
        <div className="space-y-3">
          {shown.map(({ a, sub }) => {
            const days = daysUntil(a.dueDate, now);
            return (
              <Link key={a.id} href={`/student/assignments/${a.id}`} className="block">
                <Card className="gap-3 py-4 transition hover:border-blue-300 hover:shadow-sm">
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium">{a.title}</p>
                      <p className="text-sm text-slate-500">
                        {a.course.code} · {ASSIGNMENT_TYPE_LABEL_TH[a.type]} · {formatDateTimeTH(a.dueDate)}{" "}
                        <span className={days >= 0 ? "text-blue-600" : ""}>
                          ({days >= 0 ? `อีก ${days} วัน` : "เลยกำหนดแล้ว"})
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge
                        dueDate={a.dueDate}
                        requiresSubmission={a.requiresSubmission}
                        submittedAt={sub?.submittedAt}
                        score={sub?.score}
                        now={now}
                      />
                      <span className="w-16 text-right text-sm tabular-nums text-slate-600">
                        {sub?.score != null ? `${sub.score}/${a.maxScore}` : "-"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
