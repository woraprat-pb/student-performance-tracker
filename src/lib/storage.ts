import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * ที่เก็บไฟล์งาน มี 2 แบบ (driver)
 * - "supabase": ใช้จริงบน production (Supabase Storage, bucket แบบ private)
 * - "local": ใช้ตอนพัฒนา/ทดสอบบนเครื่อง เก็บไฟล์ในโฟลเดอร์ .uploads/ ไม่ต้องตั้งค่า Supabase
 *
 * ทั้งสองแบบทำงานเหมือนกัน คือ server ออก "URL อัปโหลดที่มีลายเซ็น" ให้ browser อัปโหลดไฟล์ตรง
 * (ไฟล์จึงไม่ผ่าน Vercel ที่จำกัดขนาด request ไว้ประมาณ 4.5 MB)
 * และออก "URL ดาวน์โหลดอายุสั้น" ตอนเปิดไฟล์
 *
 * env:
 *   SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_BUCKET (ไม่ใส่ = "submissions")
 *   STORAGE_DRIVER=local บังคับใช้ local driver (ห้ามใช้บน Vercel เพราะดิสก์ไม่ถาวร)
 */

export type UploadTarget = { uploadUrl: string; path: string };

interface StorageDriver {
  readonly name: "supabase" | "local";
  createUploadTarget(path: string): Promise<UploadTarget>;
  createDownloadUrl(path: string, fileName: string, expiresInSec: number): Promise<string>;
  remove(paths: string[]): Promise<void>;
}

// ───────────────────────────── Supabase ─────────────────────────────

class SupabaseDriver implements StorageDriver {
  readonly name = "supabase" as const;
  private client: SupabaseClient;
  constructor(
    url: string,
    secretKey: string,
    private bucket: string,
  ) {
    this.client = createClient(url, secretKey, { auth: { persistSession: false } });
  }

  async createUploadTarget(p: string): Promise<UploadTarget> {
    const { data, error } = await this.client.storage.from(this.bucket).createSignedUploadUrl(p);
    if (error || !data) throw new Error(`createSignedUploadUrl failed: ${error?.message}`);
    return { uploadUrl: data.signedUrl, path: data.path };
  }

  async createDownloadUrl(p: string, fileName: string, expiresInSec: number): Promise<string> {
    const { data, error } = await this.client.storage
      .from(this.bucket)
      .createSignedUrl(p, expiresInSec, { download: fileName });
    if (error || !data) throw new Error(`createSignedUrl failed: ${error?.message}`);
    return data.signedUrl;
  }

  async remove(paths: string[]): Promise<void> {
    if (paths.length === 0) return;
    await this.client.storage.from(this.bucket).remove(paths);
  }
}

// ───────────────────────────── Local (dev) ─────────────────────────────

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".uploads");

function localSecret(): string {
  const s = process.env.BETTER_AUTH_SECRET;
  if (!s) throw new Error("BETTER_AUTH_SECRET is required for local storage signatures");
  return s;
}

function sign(method: "PUT" | "GET", p: string, exp: number): string {
  return createHmac("sha256", localSecret()).update(`${method}\n${p}\n${exp}`).digest("base64url");
}

/** ตรวจลายเซ็นของ URL ใน local driver (ใช้ใน /api/dev-storage) */
export function verifyLocalSignature(method: "PUT" | "GET", p: string, exp: number, sig: string): boolean {
  if (!p || !Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = Buffer.from(sign(method, p, exp));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** กัน path traversal: path ต้องอยู่ใน .uploads/ เท่านั้น */
export function localFilePath(p: string): string | null {
  if (p.includes("..") || p.startsWith("/") || p.includes("\\")) return null;
  const full = path.join(LOCAL_UPLOAD_DIR, p);
  return full.startsWith(LOCAL_UPLOAD_DIR + path.sep) ? full : null;
}

function localUrl(method: "PUT" | "GET", p: string, expiresInSec: number, extra: Record<string, string> = {}) {
  const exp = Date.now() + expiresInSec * 1000;
  const q = new URLSearchParams({ path: p, exp: String(exp), sig: sign(method, p, exp), ...extra });
  return `/api/dev-storage?${q}`;
}

class LocalDriver implements StorageDriver {
  readonly name = "local" as const;

  async createUploadTarget(p: string): Promise<UploadTarget> {
    return { uploadUrl: localUrl("PUT", p, 10 * 60), path: p };
  }

  async createDownloadUrl(p: string, fileName: string, expiresInSec: number): Promise<string> {
    return localUrl("GET", p, expiresInSec, { name: fileName });
  }

  async remove(paths: string[]): Promise<void> {
    for (const p of paths) {
      const full = localFilePath(p);
      if (full) await rm(full, { force: true });
    }
  }
}

/** ใช้ใน /api/dev-storage */
export async function writeLocalFile(p: string, data: Uint8Array) {
  const full = localFilePath(p);
  if (!full) throw new Error("invalid path");
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
}

export async function readLocalFile(p: string): Promise<Buffer | null> {
  const full = localFilePath(p);
  if (!full) return null;
  try {
    return await readFile(full);
  } catch {
    return null;
  }
}

// ───────────────────────────── เลือก driver ─────────────────────────────

let cached: StorageDriver | null = null;

export function getStorage(): StorageDriver {
  if (cached) return cached;
  const { SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_BUCKET, STORAGE_DRIVER } = process.env;

  if (STORAGE_DRIVER === "local") {
    cached = new LocalDriver();
  } else if (SUPABASE_URL && SUPABASE_SECRET_KEY) {
    cached = new SupabaseDriver(SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_BUCKET || "submissions");
  } else if (process.env.NODE_ENV !== "production") {
    cached = new LocalDriver();
  } else {
    throw new Error("ยังไม่ได้ตั้งค่า SUPABASE_URL และ SUPABASE_SECRET_KEY สำหรับเก็บไฟล์");
  }
  return cached;
}

export function isLocalStorage(): boolean {
  try {
    return getStorage().name === "local";
  } catch {
    return false;
  }
}
