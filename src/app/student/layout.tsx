import { Suspense } from "react";
import { RoleGuard } from "@/components/role-guard";
import { AppShellSkeleton } from "@/components/app-shell";

export default function StudentLayout({ children }: LayoutProps<"/student">) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <RoleGuard role="STUDENT">{children}</RoleGuard>
    </Suspense>
  );
}
