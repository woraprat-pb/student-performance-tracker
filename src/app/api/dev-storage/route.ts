import { NextResponse, type NextRequest } from "next/server";
import { CONTENT_TYPES, MAX_FILE_BYTES, fileExtension } from "@/lib/files";
import { isLocalStorage, readLocalFile, verifyLocalSignature, writeLocalFile } from "@/lib/storage";

/**
 * จำลอง Supabase Storage สำหรับตอนพัฒนาบนเครื่อง (local driver เท่านั้น)
 * PUT = อัปโหลด, GET = ดาวน์โหลด ทั้งคู่ต้องมีลายเซ็นที่ server ออกให้และยังไม่หมดอายุ
 * ถ้าใช้ Supabase อยู่ endpoint นี้จะตอบ 404
 */
function params(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  return {
    path: sp.get("path") ?? "",
    exp: Number(sp.get("exp")),
    sig: sp.get("sig") ?? "",
    name: sp.get("name") ?? "file",
  };
}

export async function PUT(req: NextRequest) {
  if (!isLocalStorage()) return new NextResponse("Not found", { status: 404 });
  const { path, exp, sig } = params(req);
  if (!verifyLocalSignature("PUT", path, exp, sig)) {
    return NextResponse.json({ error: "invalid or expired signature" }, { status: 403 });
  }

  // รูปแบบเดียวกับ uploadToSignedUrl ของ Supabase: multipart ที่มีไฟล์ 1 ชิ้น
  const form = await req.formData();
  const file = [...form.values()].find((v): v is File => typeof v !== "string");
  if (!file) return NextResponse.json({ error: "no file" }, { status: 400 });
  if (file.size > MAX_FILE_BYTES) return NextResponse.json({ error: "file too large" }, { status: 413 });

  await writeLocalFile(path, new Uint8Array(await file.arrayBuffer()));
  return NextResponse.json({ Key: path });
}

export async function GET(req: NextRequest) {
  if (!isLocalStorage()) return new NextResponse("Not found", { status: 404 });
  const { path, exp, sig, name } = params(req);
  if (!verifyLocalSignature("GET", path, exp, sig)) {
    return new NextResponse("Link expired", { status: 403 });
  }
  const data = await readLocalFile(path);
  if (!data) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": CONTENT_TYPES[fileExtension(name)] ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
