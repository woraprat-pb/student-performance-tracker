import { describe, expect, it } from "vitest";
import { fieldErrorsOf, parseAssignment, readAssignmentForm } from "@/lib/validations";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

const valid = {
  courseId: "c1",
  title: "  การบ้านที่ 1  ",
  description: "",
  type: "HOMEWORK",
  requiresSubmission: "on",
  dueDate: "2026-12-20T23:59",
  maxScore: "10",
  weight: "5",
};

describe("assignment form", () => {
  it("แปลงค่าจากฟอร์มได้ถูกต้อง", () => {
    const r = parseAssignment(readAssignmentForm(form(valid)));
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.title).toBe("การบ้านที่ 1"); // ตัดช่องว่าง
    expect(r.data.description).toBeNull(); // ว่าง = null
    expect(r.data.requiresSubmission).toBe(true);
    expect(r.data.maxScore).toBe(10);
    // 23:59 เวลาไทย = 16:59 UTC
    expect(r.data.dueDate.toISOString()).toBe("2026-12-20T16:59:00.000Z");
  });

  it("ไม่ติ๊ก checkbox = ไม่ต้องส่งไฟล์ (การสอบ)", () => {
    const rest = Object.fromEntries(Object.entries(valid).filter(([k]) => k !== "requiresSubmission"));
    const r = parseAssignment(readAssignmentForm(form(rest)));
    expect(r.success && r.data.requiresSubmission).toBe(false);
  });

  it("น้ำหนักว่าง = 0", () => {
    const r = parseAssignment(readAssignmentForm(form({ ...valid, weight: "" })));
    expect(r.success && r.data.weight).toBe(0);
  });

  it("แจ้ง error เป็นภาษาไทยรายช่อง", () => {
    const r = parseAssignment(
      readAssignmentForm(
        form({ ...valid, title: " ", type: "EXAM", dueDate: "", maxScore: "0", weight: "150" }),
      ),
    );
    expect(r.success).toBe(false);
    if (r.success) return;
    const errors = fieldErrorsOf(r.error);
    expect(errors).toMatchObject({
      title: "กรุณากรอกชื่องาน",
      type: "กรุณาเลือกประเภทงาน",
      dueDate: "กรุณาเลือกวันและเวลากำหนดส่ง",
      maxScore: "คะแนนเต็มต้องมากกว่า 0",
      weight: "น้ำหนักต้องไม่เกิน 100%",
    });
  });

  it("คะแนนเต็มที่ไม่ใช่ตัวเลข", () => {
    const r = parseAssignment(readAssignmentForm(form({ ...valid, maxScore: "abc" })));
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrorsOf(r.error)?.maxScore).toBe("คะแนนเต็มต้องเป็นตัวเลข");
  });
});
