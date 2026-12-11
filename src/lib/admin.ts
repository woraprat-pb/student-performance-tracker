import "server-only";

/**
 * อีเมลผู้ดูแล (ADMIN_EMAILS คั่นด้วยจุลภาค) ใช้แก้ปัญหา "อาจารย์คนแรก"
 * ถ้าสมัครเป็นอาจารย์ด้วยอีเมลในรายการนี้ จะได้รับอนุมัติทันที แล้วไปอนุมัติอาจารย์คนอื่นต่อได้
 */
export function isAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
