import { describe, expect, it } from "vitest";
import { noteSchema, parseScore } from "@/lib/validations";

describe("parseScore", () => {
  it("รับคะแนนปกติและทศนิยม 2 ตำแหน่ง", () => {
    expect(parseScore("8", 10)).toEqual({ ok: true, score: 8 });
    expect(parseScore(" 7.25 ", 10)).toEqual({ ok: true, score: 7.25 });
    expect(parseScore("0", 10)).toEqual({ ok: true, score: 0 });
    expect(parseScore("10", 10)).toEqual({ ok: true, score: 10 });
  });
  it("ปฏิเสธค่าที่ไม่ถูกต้อง", () => {
    expect(parseScore("", 10)).toMatchObject({ ok: false, error: "กรุณากรอกคะแนน" });
    expect(parseScore(null, 10)).toMatchObject({ ok: false, error: "กรุณากรอกคะแนน" });
    expect(parseScore("abc", 10)).toMatchObject({ ok: false, error: "คะแนนต้องเป็นตัวเลข" });
    expect(parseScore("-1", 10)).toMatchObject({ ok: false, error: "คะแนนต้องไม่ติดลบ" });
    expect(parseScore("10.5", 10)).toMatchObject({ ok: false, error: "คะแนนต้องไม่เกินคะแนนเต็ม (10)" });
    expect(parseScore("7.125", 10)).toMatchObject({ ok: false, error: "ทศนิยมได้ไม่เกิน 2 ตำแหน่ง" });
  });
});

describe("noteSchema", () => {
  it("ตัดช่องว่างและห้ามว่าง", () => {
    expect(noteSchema.parse("  สวัสดีครับ  ")).toBe("สวัสดีครับ");
    expect(noteSchema.safeParse("   ").success).toBe(false);
  });
  it("จำกัด 2000 ตัวอักษร", () => {
    expect(noteSchema.safeParse("ก".repeat(2000)).success).toBe(true);
    expect(noteSchema.safeParse("ก".repeat(2001)).success).toBe(false);
  });
});
