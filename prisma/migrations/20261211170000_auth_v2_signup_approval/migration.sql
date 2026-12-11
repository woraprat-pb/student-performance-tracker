-- Auth v2: สมัครสมาชิก, อนุมัติอาจารย์, รหัสเข้าเรียน

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('APPROVED', 'PENDING', 'REJECTED');

-- AlterTable: user (บัญชีเดิมทั้งหมด = อนุมัติแล้ว)
ALTER TABLE "user" ADD COLUMN     "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false;

-- บัญชีทดลองที่มีอยู่แล้วใน production
UPDATE "user" SET "isDemo" = true WHERE "email" IN ('teacher@demo.com', 'student@demo.com');

-- รหัสวิชาซ้ำได้ระหว่างอาจารย์คนละคน
DROP INDEX "course_code_key";

-- AlterTable: course.joinCode (สร้างรหัสสุ่มให้วิชาที่มีอยู่แล้วก่อน แล้วค่อยบังคับ NOT NULL)
ALTER TABLE "course" ADD COLUMN     "joinCode" TEXT;
UPDATE "course" SET "joinCode" = upper(substr(md5(random()::text || "id"), 1, 6)) WHERE "joinCode" IS NULL;
ALTER TABLE "course" ALTER COLUMN "joinCode" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "course_joinCode_key" ON "course"("joinCode");

-- CreateIndex
CREATE UNIQUE INDEX "course_teacherId_code_semester_key" ON "course"("teacherId", "code", "semester");
