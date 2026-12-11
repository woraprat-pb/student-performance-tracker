import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** กรอบของหน้า login / สมัครสมาชิก / demo / รออนุมัติ */
export function AuthCard({
  title,
  description,
  children,
  footer,
  wide,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-blue-50 to-slate-50 p-4">
      <div className={cn("w-full space-y-4", wide ? "max-w-lg" : "max-w-md")}>
        <Card className="shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-blue-600 text-2xl text-white">
              🎓
            </div>
            <CardTitle className="text-xl">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
        {footer && <div className="space-y-1 text-center text-sm text-slate-600">{footer}</div>}
      </div>
    </main>
  );
}
