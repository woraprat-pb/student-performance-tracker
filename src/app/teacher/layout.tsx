import { Suspense } from "react";
import { RoleGuard } from "@/components/role-guard";
import { AppShellSkeleton } from "@/components/app-shell";

export default function TeacherLayout({ children }: LayoutProps<"/teacher">) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <RoleGuard role="TEACHER">{children}</RoleGuard>
    </Suspense>
  );
}
