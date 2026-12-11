import { z } from "zod";
import { bangkokInputToDate } from "@/lib/date";

export const ASSIGNMENT_TYPES = ["HOMEWORK", "QUIZ", "MIDTERM", "FINAL", "PROJECT"] as const;
export type AssignmentTypeValue = (typeof ASSIGNMENT_TYPES)[number];

export const ASSIGNMENT_TYPE_LABEL_TH: Record<AssignmentTypeValue, string> = {
  HOMEWORK: "การบ้าน",
  QUIZ: "สอบย่อย (Quiz)",
  MIDTERM: "สอบกลางภาค",
  FINAL: "สอบปลายภาค",
  PROJECT: "โปรเจกต์",
};

const DATETIME_LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** ฟอร์มสร้าง/แก้ไขงาน ตรวจที่ server เสมอ (ค่าจาก FormData เป็น string ทั้งหมด) */
export const assignmentSchema = z.object({
  title: z.string().trim().min(1, "กรุณากรอกชื่องาน").max(200, "ชื่องานยาวเกิน 200 ตัวอักษร"),
  description: z
    .string()
    .trim()
    .max(5000, "รายละเอียดยาวเกิน 5,000 ตัวอักษร")
    .transform((v) => (v === "" ? null : v)),
  type: z.enum(ASSIGNMENT_TYPES, { error: "กรุณาเลือกประเภทงาน" }),
  requiresSubmission: z.boolean(),
  dueDate: z
    .string()
    .regex(DATETIME_LOCAL, "กรุณาเลือกวันและเวลากำหนดส่ง")
    .transform((v) => bangkokInputToDate(v)),
  maxScore: z.coerce
    .number({ error: "คะแนนเต็มต้องเป็นตัวเลข" })
    .positive("คะแนนเต็มต้องมากกว่า 0")
    .max(1000, "คะแนนเต็มต้องไม่เกิน 1,000"),
  weight: z.coerce
    .number({ error: "น้ำหนักต้องเป็นตัวเลข" })
    .min(0, "น้ำหนักต้องไม่ติดลบ")
    .max(100, "น้ำหนักต้องไม่เกิน 100%"),
});

export type AssignmentInput = z.infer<typeof assignmentSchema>;
export type AssignmentField = keyof AssignmentInput | "courseId";

/** ค่าดิบจากฟอร์ม (ใช้เติมฟอร์มกลับเมื่อ validate ไม่ผ่าน) */
export type AssignmentFormValues = Record<AssignmentField, string>;

export function readAssignmentForm(formData: FormData): AssignmentFormValues {
  const get = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : "";
  };
  return {
    courseId: get("courseId"),
    title: get("title"),
    description: get("description"),
    type: get("type"),
    requiresSubmission: formData.get("requiresSubmission") === "on" ? "on" : "",
    dueDate: get("dueDate"),
    maxScore: get("maxScore"),
    weight: get("weight") || "0",
  };
}

export function parseAssignment(values: AssignmentFormValues) {
  return assignmentSchema.safeParse({
    ...values,
    requiresSubmission: values.requiresSubmission === "on",
  });
}

/** ผลลัพธ์ที่ Server Action ส่งกลับให้ฟอร์ม (useActionState) */
export type FormState = {
  message?: string;
  fieldErrors?: Partial<Record<AssignmentField, string>>;
  values?: AssignmentFormValues;
};

export function fieldErrorsOf(error: z.ZodError): FormState["fieldErrors"] {
  const out: FormState["fieldErrors"] = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as AssignmentField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

// ───────────────────────────── ให้คะแนน ─────────────────────────────

/** คะแนน: ตัวเลข ≥ 0 ทศนิยมได้ไม่เกิน 2 ตำแหน่ง (เทียบกับคะแนนเต็มที่ server อีกครั้ง) */
export const scoreSchema = z.coerce
  .number({ error: "คะแนนต้องเป็นตัวเลข" })
  .min(0, "คะแนนต้องไม่ติดลบ")
  .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-9, {
    error: "ทศนิยมได้ไม่เกิน 2 ตำแหน่ง",
  });

export function parseScore(raw: FormDataEntryValue | null, maxScore: number) {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (value === "") return { ok: false as const, error: "กรุณากรอกคะแนน" };
  const r = scoreSchema.safeParse(value);
  if (!r.success) return { ok: false as const, error: r.error.issues[0].message };
  if (r.data > maxScore) return { ok: false as const, error: `คะแนนต้องไม่เกินคะแนนเต็ม (${maxScore})` };
  return { ok: true as const, score: r.data };
}

// ───────────────────────────── โน้ต ─────────────────────────────

export const NOTE_MAX = 2000;

export const noteSchema = z
  .string()
  .trim()
  .min(1, "กรุณาพิมพ์ข้อความ")
  .max(NOTE_MAX, `ข้อความยาวเกิน ${NOTE_MAX.toLocaleString()} ตัวอักษร`);

/** ผลลัพธ์ของฟอร์มเล็กๆ (ให้คะแนน, โน้ต) */
export type SimpleFormState = {
  ok?: boolean;
  message?: string;
  error?: string;
  value?: string;
};

// ───────────────────────────── สมัครสมาชิก ─────────────────────────────

const baseSignUp = {
  name: z.string().trim().min(2, "กรุณากรอกชื่อ-นามสกุล").max(100, "ชื่อยาวเกิน 100 ตัวอักษร"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "รูปแบบอีเมลไม่ถูกต้อง" })),
  password: z
    .string()
    .min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร")
    .max(128, "รหัสผ่านยาวเกินไป")
    .regex(/[A-Za-z]/, "รหัสผ่านต้องมีตัวอักษรภาษาอังกฤษ")
    .regex(/\d/, "รหัสผ่านต้องมีตัวเลข"),
  confirmPassword: z.string(),
};

export const signUpSchema = z
  .discriminatedUnion(
    "role",
    [
      z.object({
        ...baseSignUp,
        role: z.literal("STUDENT"),
        studentCode: z.string().trim().regex(/^\d{8,13}$/, "รหัสนักศึกษาต้องเป็นตัวเลข 8–13 หลัก"),
        yearLevel: z.coerce
          .number({ error: "กรุณาเลือกชั้นปี" })
          .int()
          .min(1, "กรุณาเลือกชั้นปี")
          .max(8, "ชั้นปีไม่ถูกต้อง"),
        major: z.string().trim().min(1, "กรุณากรอกสาขา").max(100, "ชื่อสาขายาวเกินไป"),
      }),
      z.object({ ...baseSignUp, role: z.literal("TEACHER") }),
    ],
    { error: "กรุณาเลือกประเภทบัญชี" },
  )
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    error: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
  });

export type SignUpField =
  | "name"
  | "email"
  | "password"
  | "confirmPassword"
  | "role"
  | "studentCode"
  | "yearLevel"
  | "major";

export type SignUpState = {
  message?: string;
  fieldErrors?: Partial<Record<SignUpField, string>>;
  values?: Partial<Record<SignUpField, string>>;
};

export function readSignUpForm(formData: FormData) {
  const get = (k: SignUpField) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : "";
  };
  return {
    name: get("name"),
    email: get("email"),
    password: get("password"),
    confirmPassword: get("confirmPassword"),
    role: get("role"),
    studentCode: get("studentCode"),
    yearLevel: get("yearLevel"),
    major: get("major"),
  };
}

// ───────────────────────────── วิชา ─────────────────────────────

export const courseSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{2,20}$/, "รหัสวิชาใช้ได้เฉพาะ A-Z, 0-9 และ - (2–20 ตัว)"),
  name: z.string().trim().min(1, "กรุณากรอกชื่อวิชา").max(150, "ชื่อวิชายาวเกินไป"),
  semester: z
    .string()
    .trim()
    .regex(/^[1-3]\/25\d{2}$/, "รูปแบบภาคเรียน เช่น 2/2569"),
});

export const joinCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, "รหัสเข้าเรียนต้องเป็นตัวอักษร/ตัวเลข 6 ตัว");
