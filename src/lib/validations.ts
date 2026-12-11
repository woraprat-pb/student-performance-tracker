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
