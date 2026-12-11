"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { createAssignment, updateAssignment } from "@/actions/assignment";
import {
  ASSIGNMENT_TYPES,
  ASSIGNMENT_TYPE_LABEL_TH,
  type AssignmentField,
  type AssignmentFormValues,
  type FormState,
} from "@/lib/validations";

type Props = {
  mode: "create" | "edit";
  /** id ของงาน (เฉพาะโหมดแก้ไข) */
  assignmentId?: string;
  courses: { id: string; code: string; name: string }[];
  defaults: AssignmentFormValues;
  cancelHref: string;
};

const EXAM_TYPES = new Set(["QUIZ", "MIDTERM", "FINAL"]);

export function AssignmentForm({ mode, assignmentId, courses, defaults, cancelHref }: Props) {
  const action = mode === "create" ? createAssignment : updateAssignment;
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});

  // ค่าที่แสดงในฟอร์ม: ถ้า server ตีกลับ ให้ใช้ค่าที่ผู้ใช้กรอกล่าสุด
  const v = state.values ?? defaults;
  const err = (f: AssignmentField) => state.fieldErrors?.[f];

  // เปลี่ยนประเภทเป็นการสอบ → เอาติ๊ก "ต้องส่งไฟล์" ออกให้อัตโนมัติ (แก้กลับเองได้)
  const [requiresSubmission, setRequiresSubmission] = useState(v.requiresSubmission === "on");

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {assignmentId && <input type="hidden" name="id" value={assignmentId} />}

      {state.message && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      {mode === "create" ? (
        <Field label="วิชา" htmlFor="courseId" error={err("courseId")}>
          <NativeSelect
            id="courseId"
            name="courseId"
            defaultValue={v.courseId}
            aria-invalid={!!err("courseId")}
          >
            <option value="">— เลือกวิชา —</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} {c.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
      ) : (
        <input type="hidden" name="courseId" value={v.courseId} />
      )}

      <Field label="ชื่องาน" htmlFor="title" error={err("title")}>
        <Input
          id="title"
          name="title"
          defaultValue={v.title}
          placeholder="เช่น การบ้านที่ 5: Prisma CRUD"
          aria-invalid={!!err("title")}
        />
      </Field>

      <Field label="รายละเอียด (ไม่บังคับ)" htmlFor="description" error={err("description")}>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={v.description}
          placeholder="อธิบายสิ่งที่ต้องทำ เกณฑ์การให้คะแนน ฯลฯ"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="ประเภท" htmlFor="type" error={err("type")}>
          <NativeSelect
            id="type"
            name="type"
            defaultValue={v.type}
            aria-invalid={!!err("type")}
            onChange={(e) => setRequiresSubmission(!EXAM_TYPES.has(e.target.value))}
          >
            <option value="">— เลือกประเภท —</option>
            {ASSIGNMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {ASSIGNMENT_TYPE_LABEL_TH[t]}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field label="กำหนดส่ง / วันสอบ (เวลาไทย)" htmlFor="dueDate" error={err("dueDate")}>
          <Input
            id="dueDate"
            name="dueDate"
            type="datetime-local"
            defaultValue={v.dueDate}
            aria-invalid={!!err("dueDate")}
          />
        </Field>

        <Field label="คะแนนเต็ม" htmlFor="maxScore" error={err("maxScore")}>
          <Input
            id="maxScore"
            name="maxScore"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            defaultValue={v.maxScore}
            aria-invalid={!!err("maxScore")}
          />
        </Field>

        <Field
          label="น้ำหนัก (% ของเกรดรวม)"
          htmlFor="weight"
          error={err("weight")}
          hint="ใส่ 0 ถ้าไม่ใช้การถ่วงน้ำหนัก"
        >
          <Input
            id="weight"
            name="weight"
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="any"
            defaultValue={v.weight}
            aria-invalid={!!err("weight")}
          />
        </Field>
      </div>

      <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
        <input
          type="checkbox"
          name="requiresSubmission"
          className="mt-0.5 size-4 accent-blue-600"
          checked={requiresSubmission}
          onChange={(e) => setRequiresSubmission(e.target.checked)}
        />
        <span>
          <span className="font-medium">นักศึกษาต้องส่งงานผ่านระบบ</span>
          <span className="block text-slate-500">
            เอาติ๊กออกสำหรับการสอบในห้อง (อาจารย์กรอกคะแนนเองโดยไม่ต้องมีการส่ง)
          </span>
        </span>
      </label>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังบันทึก..." : mode === "create" ? "สร้างงาน" : "บันทึกการแก้ไข"}
        </Button>
        <Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
          ยกเลิก
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
