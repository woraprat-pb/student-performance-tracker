"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCourse, type CourseFormState } from "@/actions/course";

export function CourseForm() {
  const [state, formAction, pending] = useActionState<CourseFormState, FormData>(createCourse, {});
  const v = state.values;
  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.message && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="code">รหัสวิชา</Label>
          <Input id="code" name="code" placeholder="CS301" defaultValue={v?.code} aria-invalid={!!err.code} />
          {err.code && <p className="text-sm text-red-600">{err.code}</p>}
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="semester">ภาคเรียน</Label>
          <Input
            id="semester"
            name="semester"
            placeholder="2/2569"
            defaultValue={v?.semester ?? "2/2569"}
            aria-invalid={!!err.semester}
          />
          {err.semester && <p className="text-sm text-red-600">{err.semester}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">ชื่อวิชา</Label>
        <Input id="name" name="name" placeholder="ระบบฐานข้อมูล" defaultValue={v?.name} aria-invalid={!!err.name} />
        {err.name && <p className="text-sm text-red-600">{err.name}</p>}
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังสร้าง..." : "สร้างวิชา"}
        </Button>
        <Link href="/teacher" className={buttonVariants({ variant: "outline" })}>
          ยกเลิก
        </Link>
      </div>
    </form>
  );
}
