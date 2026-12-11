import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/permissions";
import { homePathFor } from "@/lib/routes";

/** ใช้ในหน้า login / สมัครสมาชิก / demo: ล็อกอินอยู่แล้วให้ไปหน้าแรกของ role (ต้องอยู่ใน <Suspense>) */
export async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return null;
}
