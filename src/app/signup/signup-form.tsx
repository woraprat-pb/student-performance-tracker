"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { signUp } from "@/actions/auth";
import { cn } from "@/lib/utils";
import type { SignUpField, SignUpState } from "@/lib/validations";

const ROLES = [
  { value: "STUDENT", icon: "🧑‍🎓", label: "นักศึกษา", hint: "ใช้งานได้ทันที" },
  { value: "TEACHER", icon: "🧑‍🏫", label: "อาจารย์", hint: "ต้องรออนุมัติ" },
] as const;

export function SignUpForm() {
  const [state, formAction, pending] = useActionState<SignUpState, FormData>(signUp, {});
  const v = state.values ?? {};
  const err = (f: SignUpField) => state.fieldErrors?.[f];
  const [role, setRole] = useState<string>(v.role || "STUDENT");

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.message && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">ประเภทบัญชี</legend>
        <div className="grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-0.5 rounded-lg border p-3 text-center transition",
                role === r.value ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" : "hover:bg-slate-50",
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="text-2xl">{r.icon}</span>
              <span className="font-medium">{r.label}</span>
              <span className="text-xs text-slate-500">{r.hint}</span>
            </label>
          ))}
        </div>
        {err("role") && <p className="text-sm text-red-600">{err("role")}</p>}
      </fieldset>

      {role === "TEACHER" && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          เพื่อป้องกันนักศึกษาสมัครเป็นอาจารย์ บัญชีอาจารย์ต้อง<strong>รออาจารย์ในระบบอนุมัติ</strong>ก่อน
          จึงจะสร้างงานและให้คะแนนได้
        </p>
      )}

      <Field id="name" label="ชื่อ-นามสกุล" error={err("name")}>
        <Input id="name" name="name" autoComplete="name" defaultValue={v.name} aria-invalid={!!err("name")} />
      </Field>

      <Field id="email" label="อีเมล" error={err("email")}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={v.email}
          aria-invalid={!!err("email")}
        />
      </Field>

      {role === "STUDENT" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="studentCode" label="รหัสนักศึกษา" error={err("studentCode")} className="sm:col-span-2">
            <Input
              id="studentCode"
              name="studentCode"
              inputMode="numeric"
              placeholder="เช่น 6801234567"
              defaultValue={v.studentCode}
              aria-invalid={!!err("studentCode")}
            />
          </Field>
          <Field id="yearLevel" label="ชั้นปี" error={err("yearLevel")}>
            <NativeSelect
              id="yearLevel"
              name="yearLevel"
              defaultValue={v.yearLevel ?? ""}
              aria-invalid={!!err("yearLevel")}
            >
              <option value="">เลือก</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((y) => (
                <option key={y} value={y}>
                  ปี {y}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="major" label="สาขา" error={err("major")} className="sm:col-span-3">
            <Input
              id="major"
              name="major"
              placeholder="เช่น วิทยาการคอมพิวเตอร์"
              defaultValue={v.major}
              aria-invalid={!!err("major")}
            />
          </Field>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="password" label="รหัสผ่าน" error={err("password")} hint="อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!err("password")}
          />
        </Field>
        <Field id="confirmPassword" label="ยืนยันรหัสผ่าน" error={err("confirmPassword")}>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!err("confirmPassword")}
          />
        </Field>
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "กำลังสมัคร..." : "สมัครสมาชิก"}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-red-600">{error}</p> : hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
