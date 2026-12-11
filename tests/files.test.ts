import { describe, expect, it } from "vitest";
import { safeFileName, validateFile, MAX_FILE_BYTES } from "@/lib/files";

describe("validateFile", () => {
  it("รับไฟล์ที่อนุญาต", () => {
    expect(validateFile("report.PDF", 1000)).toBeNull();
    expect(validateFile("code.zip", MAX_FILE_BYTES)).toBeNull();
  });
  it("ปฏิเสธนามสกุลที่ไม่อนุญาต", () => {
    expect(validateFile("virus.exe", 10)).toMatch(/รองรับเฉพาะไฟล์/);
    expect(validateFile("noext", 10)).toMatch(/รองรับเฉพาะไฟล์/);
  });
  it("ปฏิเสธไฟล์ใหญ่เกินหรือว่าง", () => {
    expect(validateFile("big.pdf", MAX_FILE_BYTES + 1)).toMatch(/ใหญ่เกิน/);
    expect(validateFile("empty.pdf", 0)).toBe("ไฟล์ว่างเปล่า");
  });
});

describe("safeFileName", () => {
  it("เก็บภาษาไทยและตัวเลขไว้ แทนอักขระพิเศษด้วย _", () => {
    expect(safeFileName("รายงาน บทที่ 1 (แก้ไข).pdf")).toBe("รายงาน_บทที่_1_แก้ไข.pdf");
  });
  it("กัน path traversal", () => {
    const name = safeFileName("../../etc/passwd.png");
    expect(name).not.toContain("/");
    expect(name).not.toMatch(/^\./);
  });
  it("ชื่อว่างได้ file", () => {
    expect(safeFileName("???.pdf")).toBe("file.pdf");
  });
});
