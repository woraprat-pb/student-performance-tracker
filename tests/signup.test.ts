import { describe, expect, it } from "vitest";
import { courseSchema, joinCodeSchema, signUpSchema } from "@/lib/validations";

const student = {
  role: "STUDENT",
  name: "สมหญิง ใจงาม",
  email: "  Somying@Example.com ",
  password: "abc12345",
  confirmPassword: "abc12345",
  studentCode: "6812345678",
  yearLevel: "1",
  major: "วิศวกรรมซอฟต์แวร์",
};

const errorsOf = (input: unknown) => {
  const r = signUpSchema.safeParse(input);
  if (r.success) return {};
  return Object.fromEntries(r.error.issues.map((i) => [String(i.path[0] ?? "_"), i.message]));
};

describe("signUpSchema", () => {
  it("นักศึกษา: ผ่าน และแปลงอีเมลเป็นตัวเล็ก", () => {
    const r = signUpSchema.safeParse(student);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.email).toBe("somying@example.com");
      expect(r.data.role === "STUDENT" && r.data.yearLevel).toBe(1);
    }
  });

  it("อาจารย์: ไม่ต้องมีข้อมูลนักศึกษา", () => {
    const r = signUpSchema.safeParse({ role: "TEACHER", name: "อ.ทดสอบ", email: "t@x.com", password: "abc12345", confirmPassword: "abc12345" });
    expect(r.success).toBe(true);
  });

  it("ตรวจรหัสผ่าน", () => {
    expect(errorsOf({ ...student, password: "short1", confirmPassword: "short1" }).password).toBe("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");
    expect(errorsOf({ ...student, password: "abcdefgh", confirmPassword: "abcdefgh" }).password).toBe("รหัสผ่านต้องมีตัวเลข");
    expect(errorsOf({ ...student, confirmPassword: "abc12346" }).confirmPassword).toBe("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
  });

  it("ตรวจข้อมูลนักศึกษาและประเภทบัญชี", () => {
    const e = errorsOf({ ...student, email: "bad", studentCode: "12ab", yearLevel: "", major: " " });
    expect(e).toMatchObject({
      email: "รูปแบบอีเมลไม่ถูกต้อง",
      studentCode: "รหัสนักศึกษาต้องเป็นตัวเลข 8–13 หลัก",
      yearLevel: "กรุณาเลือกชั้นปี",
      major: "กรุณากรอกสาขา",
    });
    expect(signUpSchema.safeParse({ ...student, role: "ADMIN" }).success).toBe(false);
  });
});

describe("course & join code", () => {
  it("รหัสวิชาเป็นตัวใหญ่ และภาคเรียนถูกรูปแบบ", () => {
    expect(courseSchema.parse({ code: " cs301 ", name: "ฐานข้อมูล", semester: "1/2570" }).code).toBe("CS301");
    expect(courseSchema.safeParse({ code: "CS 301", name: "x", semester: "1/2570" }).success).toBe(false);
    expect(courseSchema.safeParse({ code: "CS301", name: "x", semester: "2570" }).success).toBe(false);
  });
  it("รหัสเข้าเรียน 6 ตัว", () => {
    expect(joinCodeSchema.parse(" demo01 ")).toBe("DEMO01");
    expect(joinCodeSchema.safeParse("DEMO1").success).toBe(false);
  });
});
