import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-for-signatures-0123456789";
  process.env.STORAGE_DRIVER = "local";
});

describe("local storage driver", () => {
  it("ลายเซ็นใช้ได้เฉพาะ method/path เดิม และยังไม่หมดอายุ", async () => {
    const { getStorage, verifyLocalSignature } = await import("@/lib/storage");
    const { uploadUrl } = await getStorage().createUploadTarget("a1/s1/1-x.pdf");
    const q = new URL(uploadUrl, "http://localhost").searchParams;
    const exp = Number(q.get("exp"));
    const sig = q.get("sig")!;

    expect(verifyLocalSignature("PUT", "a1/s1/1-x.pdf", exp, sig)).toBe(true);
    expect(verifyLocalSignature("GET", "a1/s1/1-x.pdf", exp, sig)).toBe(false); // คนละ method
    expect(verifyLocalSignature("PUT", "a1/s2/1-x.pdf", exp, sig)).toBe(false); // คนละ path
    expect(verifyLocalSignature("PUT", "a1/s1/1-x.pdf", exp + 1, sig)).toBe(false); // แก้เวลาหมดอายุ
    expect(verifyLocalSignature("PUT", "a1/s1/1-x.pdf", Date.now() - 1, sig)).toBe(false); // หมดอายุ
  });

  it("กัน path traversal", async () => {
    const { localFilePath } = await import("@/lib/storage");
    expect(localFilePath("../secret")).toBeNull();
    expect(localFilePath("/etc/passwd")).toBeNull();
    expect(localFilePath("a/../../x")).toBeNull();
    expect(localFilePath("a1/s1/file.pdf")).toMatch(/\.uploads/);
  });
});
