/**
 * สถานะการส่งงาน ไม่เก็บใน DB แต่คำนวณจาก submittedAt เทียบกับ dueDate ทุกครั้ง
 * อาจารย์เลื่อนวันส่ง สถานะจะเปลี่ยนตามทันที และข้อมูลไม่มีทางขัดกันเอง
 */
export type SubmissionStatus = "NOT_SUBMITTED" | "MISSING" | "SUBMITTED" | "LATE";

/** สถานะของการสอบ (requiresSubmission = false) */
export type ExamStatus = "UPCOMING" | "AWAITING_SCORE" | "SCORED";

export function getSubmissionStatus(
  dueDate: Date,
  submittedAt: Date | null | undefined,
  now: Date = new Date(),
): SubmissionStatus {
  if (!submittedAt) return now > dueDate ? "MISSING" : "NOT_SUBMITTED";
  return submittedAt > dueDate ? "LATE" : "SUBMITTED";
}

export function getExamStatus(
  dueDate: Date,
  score: number | null | undefined,
  now: Date = new Date(),
): ExamStatus {
  if (score !== null && score !== undefined) return "SCORED";
  return now > dueDate ? "AWAITING_SCORE" : "UPCOMING";
}

export const STATUS_LABEL_TH: Record<SubmissionStatus | ExamStatus, string> = {
  NOT_SUBMITTED: "ยังไม่ส่ง",
  MISSING: "เลยกำหนด/ไม่ส่ง",
  SUBMITTED: "ส่งแล้ว",
  LATE: "ส่งช้า",
  UPCOMING: "ยังไม่ถึงวันสอบ",
  AWAITING_SCORE: "รอคะแนน",
  SCORED: "มีคะแนนแล้ว",
};
