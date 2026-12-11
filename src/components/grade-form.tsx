"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearGrade, gradeSubmission } from "@/actions/grade";
import type { SimpleFormState } from "@/lib/validations";

type Props = {
  assignmentId: string;
  studentId: string;
  maxScore: number;
  currentScore: number | null;
};

/** ฟอร์มเดียว 2 ปุ่ม: "บันทึกคะแนน" (intent=save) และ "ยกเลิกคะแนน" (intent=clear) */
async function gradeAction(prev: SimpleFormState, formData: FormData) {
  return formData.get("intent") === "clear" ? clearGrade(prev, formData) : gradeSubmission(prev, formData);
}

export function GradeForm({ assignmentId, studentId, maxScore, currentScore }: Props) {
  const [state, formAction, pending] = useActionState<SimpleFormState, FormData>(gradeAction, {});

  // ค่าในช่อง: ค่าล่าสุดจากการกดปุ่ม (รวมกรณี error) ถ้ายังไม่เคยกด ใช้คะแนนปัจจุบัน
  const value = state.value ?? currentScore?.toString() ?? "";

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <input type="hidden" name="studentId" value={studentId} />

      <div className="space-y-2">
        <Label htmlFor="score">คะแนน (เต็ม {maxScore})</Label>
        <div className="flex items-center gap-2">
          <Input
            key={value}
            id="score"
            name="score"
            type="number"
            inputMode="decimal"
            min={0}
            max={maxScore}
            step="0.01"
            defaultValue={value}
            className="w-32 text-lg tabular-nums"
            aria-invalid={!!state.error}
            disabled={pending}
          />
          <span className="text-slate-500">/ {maxScore}</span>
        </div>
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && state.message && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          ✅ {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" name="intent" value="save" disabled={pending}>
          {pending ? "กำลังบันทึก..." : currentScore === null ? "บันทึกคะแนน" : "แก้ไขคะแนน"}
        </Button>
        {currentScore !== null && (
          <Button type="submit" name="intent" value="clear" variant="ghost" className="text-slate-500" disabled={pending}>
            ยกเลิกคะแนน
          </Button>
        )}
      </div>
      {currentScore !== null && (
        <p className="text-xs text-slate-500">ยกเลิกคะแนนแล้ว นักศึกษาจะกลับมาส่งงานใหม่ได้</p>
      )}
    </form>
  );
}
