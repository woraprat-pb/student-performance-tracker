import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";

/**
 * เปิดไฟล์งาน: /api/files/{submissionId}
 * ตรวจสิทธิ์ก่อน (เจ้าของงาน หรืออาจารย์ของวิชา) แล้ว redirect ไป URL ดาวน์โหลดอายุ 60 วินาที
 * ลิงก์ในหน้าเว็บจึงไม่เคยเป็น URL ของไฟล์ตรงๆ ส่งต่อให้คนอื่นก็เปิดไม่ได้
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/files/[submissionId]">) {
  const { submissionId } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: {
      studentId: true,
      filePath: true,
      fileName: true,
      assignment: { select: { course: { select: { teacherId: true } } } },
    },
  });

  const allowed =
    submission &&
    (submission.studentId === user.id || submission.assignment.course.teacherId === user.id);
  if (!allowed || !submission.filePath) {
    return new NextResponse("ไม่พบไฟล์ หรือคุณไม่มีสิทธิ์เปิดไฟล์นี้", { status: 404 });
  }

  const url = await getStorage().createDownloadUrl(
    submission.filePath,
    submission.fileName ?? "file",
    60,
  );
  return NextResponse.redirect(new URL(url, req.url));
}
