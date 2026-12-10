import { describe, expect, it } from "vitest";
import { getExamStatus, getSubmissionStatus } from "@/lib/status";

// กำหนดส่ง 10 ม.ค. 2026 เวลา 23:59:59 น. เวลาไทย
const due = new Date("2026-01-10T16:59:59Z");

describe("getSubmissionStatus", () => {
  it("ยังไม่ส่ง และยังไม่ถึงกำหนด → NOT_SUBMITTED", () => {
    expect(getSubmissionStatus(due, null, new Date("2026-01-09T00:00:00Z"))).toBe("NOT_SUBMITTED");
  });
  it("ยังไม่ส่ง และเลยกำหนดแล้ว → MISSING", () => {
    expect(getSubmissionStatus(due, null, new Date("2026-01-11T00:00:00Z"))).toBe("MISSING");
  });
  it("ส่งก่อนกำหนด → SUBMITTED", () => {
    expect(getSubmissionStatus(due, new Date("2026-01-10T10:00:00Z"))).toBe("SUBMITTED");
  });
  it("ส่งตรงวินาทีสุดท้าย → SUBMITTED", () => {
    expect(getSubmissionStatus(due, new Date("2026-01-10T16:59:59Z"))).toBe("SUBMITTED");
  });
  it("ส่งช้า 1 วินาที → LATE", () => {
    expect(getSubmissionStatus(due, new Date("2026-01-10T17:00:00Z"))).toBe("LATE");
  });
});

describe("getExamStatus", () => {
  it("มีคะแนนแล้ว → SCORED (แม้คะแนนเป็น 0)", () => {
    expect(getExamStatus(due, 0)).toBe("SCORED");
  });
  it("ยังไม่ถึงวันสอบ → UPCOMING", () => {
    expect(getExamStatus(due, null, new Date("2026-01-01T00:00:00Z"))).toBe("UPCOMING");
  });
  it("สอบแล้วแต่ยังไม่มีคะแนน → AWAITING_SCORE", () => {
    expect(getExamStatus(due, null, new Date("2026-01-11T00:00:00Z"))).toBe("AWAITING_SCORE");
  });
});
