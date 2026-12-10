import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/permissions";
import { homePathFor } from "@/lib/routes";

/** หน้าแรก: ส่งไปหน้า login หรือหน้าแรกของ role นั้นๆ */
async function RedirectByRole() {
  const user = await getCurrentUser();
  redirect(homePathFor(user?.role));
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={<p className="m-auto text-slate-500">กำลังโหลด...</p>}>
      <RedirectByRole />
    </Suspense>
  );
}
