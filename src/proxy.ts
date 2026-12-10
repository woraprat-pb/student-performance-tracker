import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Proxy (ชื่อเดิมคือ middleware ก่อน Next.js 16)
 * ทำแค่ "เช็กเร็วๆ" ว่ามี session cookie ไหม ถ้าไม่มีก็ส่งไปหน้า login ทันที
 * ไม่ได้ตรวจว่า cookie ใช้ได้จริงหรือ role ถูกไหม (ไม่ query DB ที่นี่)
 * การตรวจสิทธิ์จริงอยู่ที่ layout ของ /student, /teacher และในทุก Server Action
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/teacher/:path*"],
};
