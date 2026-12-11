import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  STATUS_LABEL_TH,
  getExamStatus,
  getSubmissionStatus,
  type ExamStatus,
  type SubmissionStatus,
} from "@/lib/status";

const STATUS_STYLE: Record<SubmissionStatus | ExamStatus, string> = {
  NOT_SUBMITTED: "bg-slate-100 text-slate-700",
  MISSING: "bg-red-100 text-red-800",
  SUBMITTED: "bg-green-100 text-green-800",
  LATE: "bg-orange-100 text-orange-800",
  UPCOMING: "bg-slate-100 text-slate-700",
  AWAITING_SCORE: "bg-yellow-100 text-yellow-800",
  SCORED: "bg-blue-100 text-blue-800",
};

type Props = {
  dueDate: Date;
  requiresSubmission: boolean;
  submittedAt?: Date | null;
  score?: number | null;
  now?: Date;
};

/** ป้ายสถานะของงาน 1 ชิ้นสำหรับนักศึกษา 1 คน (ใช้ได้ทั้งฝั่งอาจารย์และนักศึกษา) */
export function StatusBadge({ dueDate, requiresSubmission, submittedAt, score, now }: Props) {
  const status = requiresSubmission
    ? getSubmissionStatus(dueDate, submittedAt, now)
    : getExamStatus(dueDate, score, now);
  const graded = requiresSubmission && score !== null && score !== undefined;

  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge className={cn("border-transparent", STATUS_STYLE[status])}>{STATUS_LABEL_TH[status]}</Badge>
      {graded && <Badge className={cn("border-transparent", STATUS_STYLE.SCORED)}>ให้คะแนนแล้ว</Badge>}
    </span>
  );
}
