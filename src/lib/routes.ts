export type AppRole = "STUDENT" | "TEACHER";

/** หน้าแรกของแต่ละ role */
export function homePathFor(role: string | null | undefined): string {
  if (role === "TEACHER") return "/teacher";
  if (role === "STUDENT") return "/student";
  return "/login";
}

/** ป้องกัน open redirect: ยอมรับเฉพาะ path ภายในเว็บที่ขึ้นต้นด้วย /student หรือ /teacher */
export function safeNextPath(next: string | null | undefined, role: string): string {
  const home = homePathFor(role);
  if (!next || !next.startsWith("/") || next.startsWith("//")) return home;
  return next.startsWith(home) ? next : home;
}

export const ROLE_LABEL_TH: Record<AppRole, string> = {
  STUDENT: "นักศึกษา",
  TEACHER: "อาจารย์",
};

export type NavItem = { href: string; label: string };

/** เมนูของแต่ละ role (เพิ่มเมนูเมื่อทำ Phase ถัดไปเสร็จ) */
export const NAV_ITEMS: Record<AppRole, NavItem[]> = {
  STUDENT: [
    { href: "/student", label: "ภาพรวม" },
    { href: "/student/assignments", label: "งานของฉัน" },
  ],
  TEACHER: [
    { href: "/teacher", label: "ภาพรวม" },
    { href: "/teacher/assignments/new", label: "สร้างงาน" },
    { href: "/teacher/courses/new", label: "สร้างวิชา" },
  ],
};
