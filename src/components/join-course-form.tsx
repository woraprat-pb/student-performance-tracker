"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { joinCourse } from "@/actions/course";
import type { SimpleFormState } from "@/lib/validations";

export function JoinCourseForm() {
  const [state, formAction, pending] = useActionState<SimpleFormState, FormData>(joinCourse, {});

  return (
    <form action={formAction} className="space-y-2">
      <label htmlFor="joinCode" className="text-sm font-medium">
        รหัสเข้าเรียน (ขอจากอาจารย์)
      </label>
      <div className="flex gap-2">
        <Input
          id="joinCode"
          name="joinCode"
          placeholder="เช่น DEMO01"
          maxLength={6}
          autoComplete="off"
          className="max-w-40 font-mono uppercase tracking-widest"
          defaultValue={state.value ?? ""}
          aria-invalid={!!state.error}
          disabled={pending}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังเข้าร่วม..." : "เข้าร่วมวิชา"}
        </Button>
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm text-green-700">✅ {state.message}</p>}
    </form>
  );
}
