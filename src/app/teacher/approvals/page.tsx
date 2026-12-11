import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReviewTeacherButtons } from "@/components/review-teacher-buttons";
import { prisma } from "@/lib/prisma";
import { isApprover, requireRole } from "@/lib/permissions";
import { formatDateTimeTH } from "@/lib/date";
import { isAdminEmail } from "@/lib/admin";

export const metadata = { title: "อนุมัติอาจารย์ | อาจารย์" };

const STATUS = {
  PENDING: { label: "รออนุมัติ", className: "bg-amber-100 text-amber-800" },
  APPROVED: { label: "อนุมัติแล้ว", className: "bg-green-100 text-green-800" },
  REJECTED: { label: "ปฏิเสธแล้ว", className: "bg-red-100 text-red-800" },
} as const;

export default async function ApprovalsPage() {
  const user = await requireRole("TEACHER");
  // เฉพาะผู้ดูแลระบบ (ADMIN_EMAILS) อาจารย์ทั่วไปและบัญชีทดลองได้ 404
  if (!(await isApprover(user.id))) notFound();

  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER", isDemo: false, id: { not: user.id } },
    orderBy: [{ approvalStatus: "desc" }, { createdAt: "desc" }],
    select: { id: true, name: true, email: true, approvalStatus: true, createdAt: true },
  });
  // ไม่แสดงผู้ดูแลคนอื่น (แก้สถานะผู้ดูแลไม่ได้)
  const manageable = teachers.filter((t) => !isAdminEmail(t.email));
  const pending = manageable.filter((t) => t.approvalStatus === "PENDING");
  const others = manageable.filter((t) => t.approvalStatus !== "PENDING");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">อนุมัติบัญชีอาจารย์</h1>
        <p className="text-slate-600">
          เฉพาะผู้ดูแลระบบ: ตรวจสอบว่าเป็นอาจารย์จริงก่อนอนุมัติ อาจารย์ที่อนุมัติแล้วจะสร้างวิชา งาน และให้คะแนนได้
          แต่จะอนุมัติหรือระงับอาจารย์คนอื่นไม่ได้
        </p>
      </div>

      <TeacherList
        title={`รออนุมัติ (${pending.length})`}
        empty="ไม่มีบัญชีที่รออนุมัติ"
        teachers={pending}
      />
      {others.length > 0 && (
        <TeacherList title="อาจารย์คนอื่นในระบบ" empty="" teachers={others} description="ระงับสิทธิ์หรืออนุมัติใหม่ได้" />
      )}
    </div>
  );
}

function TeacherList({
  title,
  description,
  empty,
  teachers,
}: {
  title: string;
  description?: string;
  empty: string;
  teachers: { id: string; name: string; email: string; approvalStatus: keyof typeof STATUS; createdAt: Date }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {teachers.length === 0 ? (
          <p className="text-slate-500">{empty}</p>
        ) : (
          <ul className="divide-y">
            {teachers.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {t.name}{" "}
                    <Badge className={`ml-1 border-transparent ${STATUS[t.approvalStatus].className}`}>
                      {STATUS[t.approvalStatus].label}
                    </Badge>
                  </p>
                  <p className="text-sm text-slate-500">
                    {t.email} · สมัครเมื่อ {formatDateTimeTH(t.createdAt)}
                  </p>
                </div>
                <ReviewTeacherButtons userId={t.id} status={t.approvalStatus} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
