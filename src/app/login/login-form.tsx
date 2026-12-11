"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";
import { safeNextPath } from "@/lib/routes";

const DEMO_ACCOUNTS = [
  { label: "👩‍🏫 อาจารย์", email: "teacher@demo.com", password: "Teacher123!" },
  { label: "🧑‍🎓 นักศึกษา", email: "student@demo.com", password: "Student123!" },
] as const;

/** mode="login": ฟอร์มอีเมล/รหัสผ่าน · mode="demo": ปุ่มเข้าสู่ระบบด้วยบัญชีทดลอง */
export function LoginForm({ mode = "login" }: { mode?: "login" | "demo" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function login(emailValue: string, passwordValue: string) {
    setError(null);
    setLoading(true);
    const { data, error } = await signIn.email({ email: emailValue, password: passwordValue });
    if (error || !data) {
      setLoading(false);
      setError(
        error?.status === 401
          ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
          : error?.status === 429
            ? "ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่"
            : "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      );
      return;
    }
    const role = (data.user as { role?: string }).role ?? "";
    router.replace(safeNextPath(searchParams.get("next"), role));
    router.refresh();
    // Next.js 16 เก็บ state ของหน้าที่เคยเปิดไว้ ถ้าไม่ล้าง ตอน logout กลับมาหน้านี้ปุ่มจะค้างที่ "กำลังเข้าสู่ระบบ..."
    setPassword("");
    setLoading(false);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void login(email.trim(), password);
  }

  return (
    <div className="space-y-6">
      {mode === "login" && (
        <>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">อีเมล</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">รหัสผ่าน</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading || !email || !password}>
              {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </Button>
          </form>
        </>
      )}

      {mode === "demo" && error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {mode === "demo" && (
        <div className="space-y-3 rounded-lg border border-dashed border-slate-300 p-4">
          <p className="text-center text-sm text-slate-600">เลือกบัญชีทดลอง (กดเพื่อเข้าสู่ระบบทันที)</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <Button
                key={acc.email}
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                  void login(acc.email, acc.password);
                }}
              >
                {acc.label}
              </Button>
            ))}
          </div>
          <p className="text-center text-xs text-slate-500">
            teacher@demo.com / Teacher123! · student@demo.com / Student123!
          </p>
        </div>
      )}
    </div>
  );
}
