"use client";

import { createAuthClient } from "better-auth/react";

// Better Auth (client) ใช้ในหน้า login และปุ่ม logout
// ไม่ระบุ baseURL = ใช้ origin เดียวกับเว็บ
export const authClient = createAuthClient();

export const { signIn, signOut, useSession } = authClient;
