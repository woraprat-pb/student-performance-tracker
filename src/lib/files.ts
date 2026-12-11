/** กฎของไฟล์งาน ใช้ทั้งฝั่ง client (เช็กก่อนอัปโหลด) และ server (เช็กซ้ำ) */
export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

export const ALLOWED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg", "docx", "zip"] as const;
export const ACCEPT_ATTR = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",");

export const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  zip: "application/zip",
};

export function fileExtension(name: string): string {
  const i = name.lastIndexOf(".");
  return i === -1 ? "" : name.slice(i + 1).toLowerCase();
}

/** คืนข้อความ error ภาษาไทย หรือ null ถ้าไฟล์ใช้ได้ */
export function validateFile(name: string, size: number): string | null {
  const ext = fileExtension(name);
  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return `รองรับเฉพาะไฟล์ ${ALLOWED_EXTENSIONS.map((e) => e.toUpperCase()).join(", ")}`;
  }
  if (size <= 0) return "ไฟล์ว่างเปล่า";
  if (size > MAX_FILE_BYTES) return `ไฟล์ใหญ่เกิน ${MAX_FILE_MB} MB`;
  return null;
}

/**
 * ทำชื่อไฟล์ให้ปลอดภัยสำหรับใช้เป็น path ใน storage
 * เก็บตัวอักษรไทย/อังกฤษ/ตัวเลขไว้ ส่วนอักขระอื่นแปลงเป็น "_"
 */
export function safeFileName(name: string): string {
  const ext = fileExtension(name);
  const base = (ext ? name.slice(0, -(ext.length + 1)) : name)
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}._-]+/gu, "_")
    .replace(/_+/g, "_")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 80);
  return `${base || "file"}${ext ? `.${ext}` : ""}`;
}

/** path ของไฟล์งาน: {assignmentId}/{studentId}/{timestamp}-{ชื่อไฟล์} */
export function submissionPathPrefix(assignmentId: string, studentId: string): string {
  return `${assignmentId}/${studentId}/`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
