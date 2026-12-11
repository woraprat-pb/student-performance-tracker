"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { reviewTeacher } from "@/actions/approval";
import type { SimpleFormState } from "@/lib/validations";

export function ReviewTeacherButtons({ userId, status }: { userId: string; status: string }) {
  const [state, formAction, pending] = useActionState<SimpleFormState, FormData>(reviewTeacher, {});

  return (
    <form action={formAction} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="userId" value={userId} />
      {status !== "APPROVED" && (
        <Button type="submit" name="intent" value="approve" size="sm" disabled={pending}>
          อนุมัติ
        </Button>
      )}
      {status !== "REJECTED" && (
        <Button type="submit" name="intent" value="reject" size="sm" variant="outline" disabled={pending}>
          {status === "APPROVED" ? "ระงับสิทธิ์" : "ปฏิเสธ"}
        </Button>
      )}
      {state.error && <p className="w-full text-right text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
