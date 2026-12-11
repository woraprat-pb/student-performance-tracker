import type { ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS, ROLE_LABEL_TH, type AppRole } from "@/lib/routes";
import { LogoutButton } from "@/components/logout-button";

type ShellUser = { name: string; email: string; role: AppRole };

export function AppShell({
  user,
  canApprove = false,
  children,
}: {
  user: ShellUser;
  canApprove?: boolean;
  children: ReactNode;
}) {
  const nav = canApprove
    ? [...NAV_ITEMS[user.role], { href: "/teacher/approvals", label: "อนุมัติอาจารย์" }]
    : NAV_ITEMS[user.role];
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:gap-4">
          <Link href={NAV_ITEMS[user.role][0].href} className="flex items-center gap-2 font-semibold">
            <span className="text-xl">🎓</span>
            <span className="hidden sm:inline">Performance Tracker</span>
          </Link>

          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto text-sm">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:px-3"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <Badge variant={user.role === "TEACHER" ? "default" : "secondary"}>
              {canApprove ? "ผู้ดูแลระบบ" : ROLE_LABEL_TH[user.role]}
            </Badge>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}

/** แสดงระหว่างรอตรวจ session */
export function AppShellSkeleton() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="h-14 border-b border-slate-200 bg-white" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
      </main>
    </div>
  );
}
