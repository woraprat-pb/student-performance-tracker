"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteAssignment } from "@/actions/assignment";
import type { FormState } from "@/lib/validations";

/** ลบงานแบบ 2 ขั้น (กด "ลบงาน" → กด "ยืนยันลบ") ไม่ใช้ confirm() ของเบราว์เซอร์ */
export function DeleteAssignmentButton({ assignmentId, affected }: { assignmentId: string; affected: number }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(deleteAssignment, {});
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button type="button" variant="outline" className="text-red-600" onClick={() => setConfirming(true)}>
        ลบงานนี้
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-4">
      <input type="hidden" name="id" value={assignmentId} />
      <p className="text-sm text-red-800">
        ลบงานนี้ถาวร
        {affected > 0 && ` รวมถึงงานที่ส่ง คะแนน และโน้ตของนักศึกษา ${affected} รายการ`} กู้คืนไม่ได้
      </p>
      {state.message && <p className="text-sm font-medium text-red-700">{state.message}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="destructive" disabled={pending}>
          {pending ? "กำลังลบ..." : "ยืนยันลบ"}
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
          ยกเลิก
        </Button>
      </div>
    </form>
  );
}
