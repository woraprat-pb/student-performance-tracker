import { PrismaClient } from "@prisma/client";

// ใช้ instance เดียวทั้งแอป กัน connection ล้นตอน hot reload ใน dev
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
