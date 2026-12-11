"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addNote } from "@/actions/note";
import { NOTE_MAX, type SimpleFormState } from "@/lib/validations";

export function NoteForm({ assignmentId, studentId }: { assignmentId: string; studentId?: string }) {
  const [state, formAction, pending] = useActionState<SimpleFormState, FormData>(addNote, {});

  return (
    // หลังส่งสำเร็จ React จะล้างฟอร์มให้ ถ้า error จะเติมข้อความเดิมกลับจาก state.value
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="assignmentId" value={assignmentId} />
      {studentId && <input type="hidden" name="studentId" value={studentId} />}
      <label htmlFor="note-content" className="sr-only">
        เขียนโน้ต
      </label>
      <Textarea
        id="note-content"
        name="content"
        rows={3}
        maxLength={NOTE_MAX}
        defaultValue={state.value ?? ""}
        placeholder="พิมพ์ข้อความ..."
        disabled={pending}
        aria-invalid={!!state.error}
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "กำลังส่ง..." : "ส่งโน้ต"}
        </Button>
      </div>
    </form>
  );
}
