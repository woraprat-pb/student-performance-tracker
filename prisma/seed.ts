/**
 * Seed ข้อมูล demo: npx prisma db seed
 * รันซ้ำได้ทุกเมื่อ (ลบวิชา demo แล้วสร้างใหม่ ส่วน user ใช้ upsert)
 * วันที่ทั้งหมดอิงจาก "ตอนที่รัน seed" สถานะของงานจึงถูกต้องเสมอ ไม่ว่าจะ seed วันไหน
 */
import { PrismaClient, AssignmentType, Role } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const now = new Date();
/** วันที่ห่างจากตอนนี้ n วัน ตั้งเวลาเป็น 23:59 น. เวลาไทย (16:59 UTC) */
function dueIn(days: number): Date {
  const d = new Date(now.getTime() + days * DAY);
  d.setUTCHours(16, 59, 0, 0);
  return d;
}
/** เวลาห่างจากตอนนี้ n วัน (ใช้กับ submittedAt) */
function at(days: number, hourBangkok = 20): Date {
  const d = new Date(now.getTime() + days * DAY);
  d.setUTCHours(hourBangkok - 7, 0, 0, 0);
  return d;
}

const DEMO_USERS = [
  {
    email: "teacher@demo.com",
    password: "Teacher123!",
    name: "อ.สมชาย ใจดี",
    role: Role.TEACHER,
  },
  {
    email: "student@demo.com",
    password: "Student123!",
    name: "นายสมศักดิ์ ตั้งใจเรียน",
    role: Role.STUDENT,
    studentCode: "6801234567",
    yearLevel: 2,
    major: "วิทยาการคอมพิวเตอร์",
  },
] as const;

async function upsertUserWithPassword(u: (typeof DEMO_USERS)[number]) {
  const { password, ...profile } = u;
  const user = await prisma.user.upsert({
    where: { email: u.email },
    update: { ...profile, emailVerified: true, isDemo: true, approvalStatus: "APPROVED" },
    create: { ...profile, emailVerified: true, isDemo: true, approvalStatus: "APPROVED" },
  });

  // Better Auth เก็บรหัสผ่านไว้ในตาราง account (providerId = "credential")
  await prisma.account.deleteMany({ where: { userId: user.id, providerId: "credential" } });
  await prisma.account.create({
    data: {
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password: await hashPassword(password),
    },
  });
  return user;
}

async function main() {
  const [teacher, student] = await Promise.all(DEMO_USERS.map(upsertUserWithPassword));

  // ลบวิชา demo เดิมของอาจารย์ demo (cascade ลบงาน, การส่ง, โน้ต, enrollment ไปด้วย)
  // ไม่แตะวิชาของอาจารย์จริงที่สมัครเข้ามา
  await prisma.course.deleteMany({ where: { teacherId: teacher.id } });

  const web = await prisma.course.create({
    data: {
      code: "CS201",
      name: "การพัฒนาเว็บแอปพลิเคชัน",
      semester: "2/2569",
      joinCode: "DEMO01",
      teacherId: teacher.id,
      enrollments: { create: { studentId: student.id } },
    },
  });

  // งานครอบคลุมทุกสถานะ น้ำหนักรวม = 100%
  const assignments: Array<{
    key: string;
    title: string;
    description: string;
    type: AssignmentType;
    requiresSubmission: boolean;
    dueDate: Date;
    maxScore: number;
    weight: number;
  }> = [
    { key: "hw1", title: "แบบฝึกหัด HTML & CSS", description: "สร้างหน้าโปรไฟล์ส่วนตัวด้วย HTML/CSS ให้ responsive", type: "HOMEWORK", requiresSubmission: true, dueDate: dueIn(-21), maxScore: 10, weight: 5 },
    { key: "hw2", title: "JavaScript DOM", description: "ทำเครื่องคิดเลขด้วย JavaScript", type: "HOMEWORK", requiresSubmission: true, dueDate: dueIn(-14), maxScore: 10, weight: 5 },
    { key: "quiz1", title: "Quiz: JavaScript พื้นฐาน", description: "สอบย่อยในห้อง 30 นาที", type: "QUIZ", requiresSubmission: false, dueDate: dueIn(-10), maxScore: 20, weight: 10 },
    { key: "mid", title: "สอบกลางภาค", description: "ครอบคลุมบทที่ 1–5", type: "MIDTERM", requiresSubmission: false, dueDate: dueIn(-7), maxScore: 60, weight: 25 },
    { key: "hw3", title: "React Components", description: "แยก UI เป็น component และส่ง props", type: "HOMEWORK", requiresSubmission: true, dueDate: dueIn(-2), maxScore: 10, weight: 5 },
    { key: "hw4", title: "REST API ด้วย Next.js", description: "สร้าง API CRUD สำหรับรายการสินค้า", type: "HOMEWORK", requiresSubmission: true, dueDate: dueIn(3), maxScore: 10, weight: 5 },
    { key: "proj", title: "Mini Project: To-Do App", description: "เว็บแอป To-Do พร้อมระบบล็อกอินและ deploy", type: "PROJECT", requiresSubmission: true, dueDate: dueIn(10), maxScore: 50, weight: 20 },
    { key: "final", title: "สอบปลายภาค", description: "ครอบคลุมทุกบท", type: "FINAL", requiresSubmission: false, dueDate: dueIn(30), maxScore: 60, weight: 25 },
  ];

  const ids: Record<string, string> = {};
  for (const { key, ...data } of assignments) {
    const a = await prisma.assignment.create({ data: { ...data, courseId: web.id } });
    ids[key] = a.id;
  }

  // การส่งงานและคะแนน
  await prisma.submission.createMany({
    data: [
      // ส่งตรงเวลา + ได้คะแนนแล้ว
      { assignmentId: ids.hw1, studentId: student.id, textAnswer: "ลิงก์งาน: https://example.com/profile", submittedAt: at(-22), score: 9, gradedAt: at(-20) },
      // ส่งช้า 1 วัน + ได้คะแนนแล้ว
      { assignmentId: ids.hw2, studentId: student.id, textAnswer: "แนบโค้ดเครื่องคิดเลขแล้วครับ", submittedAt: at(-13), score: 7, gradedAt: at(-12) },
      // การสอบ: อาจารย์กรอกคะแนนเอง ไม่มีการส่ง
      { assignmentId: ids.quiz1, studentId: student.id, submittedAt: null, score: 16, gradedAt: at(-9) },
      { assignmentId: ids.mid, studentId: student.id, submittedAt: null, score: 42, gradedAt: at(-5) },
      // ส่งแล้ว รอให้คะแนน
      { assignmentId: ids.hw4, studentId: student.id, textAnswer: "ทำ GET/POST/PUT/DELETE ครบแล้วครับ", submittedAt: at(-1) },
      // hw3 = เลยกำหนด/ไม่ส่ง, proj = ยังไม่ส่ง, final = ยังไม่ถึงวันสอบ → ไม่มี submission
    ],
  });

  // โน้ตทั้งสองฝั่ง
  await prisma.note.createMany({
    data: [
      { assignmentId: ids.hw1, studentId: student.id, authorId: teacher.id, content: "จัด layout ได้เรียบร้อยดีมาก ครั้งหน้าลองใช้ semantic tags (header, main, section) เพิ่ม", createdAt: at(-20, 10) },
      { assignmentId: ids.hw2, studentId: student.id, authorId: student.id, content: "ขออภัยที่ส่งช้า 1 วันครับ เนื่องจากป่วย มีใบรับรองแพทย์ครับ", createdAt: at(-13, 21) },
      { assignmentId: ids.hw2, studentId: student.id, authorId: teacher.id, content: "รับทราบครับ ครั้งนี้หักส่งช้า 1 คะแนน ส่วนตัวงานทำได้ดี", createdAt: at(-12, 9) },
      { assignmentId: ids.mid, studentId: student.id, authorId: teacher.id, content: "ส่วนทฤษฎีดี แต่ข้อเขียนโค้ดยังพลาดเรื่อง async/await ควรทบทวนเพิ่ม", createdAt: at(-5, 14) },
      { assignmentId: ids.proj, studentId: student.id, authorId: student.id, content: "อาจารย์ครับ โปรเจกต์ใช้ Supabase เป็นฐานข้อมูลได้ไหมครับ", createdAt: at(-1, 19) },
    ],
  });

  console.log("✅ Seed เสร็จแล้ว");
  console.log("   อาจารย์:   teacher@demo.com / Teacher123!");
  console.log("   นักศึกษา:  student@demo.com / Student123!");
  console.log("   รหัสเข้าเรียนวิชา CS201: DEMO01");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
