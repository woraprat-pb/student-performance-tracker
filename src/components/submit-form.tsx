"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createUploadUrl, submitAssignment } from "@/actions/submission";
import { ACCEPT_ATTR, MAX_FILE_MB, formatBytes, validateFile } from "@/lib/files";

type Props = {
  assignmentId: string;
  defaultText: string;
  currentFileName: string | null;
  isResubmit: boolean;
};

/** อัปโหลดไฟล์ตรงไปที่ storage ด้วย URL ที่มีลายเซ็น (รูปแบบเดียวกับ uploadToSignedUrl ของ Supabase) */
async function uploadFile(uploadUrl: string, file: File) {
  const body = new FormData();
  body.append("cacheControl", "3600");
  body.append("", file);
  const res = await fetch(uploadUrl, { method: "PUT", body, headers: { "x-upsert": "false" } });
  if (!res.ok) throw new Error(`upload failed: ${res.status}`);
}

export function SubmitForm({ assignmentId, defaultText, currentFileName, isResubmit }: Props) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(defaultText);
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<"idle" | "uploading" | "saving">("idle");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function onPickFile(f: File | null) {
    setError(null);
    setSuccess(null);
    if (f) {
      const err = validateFile(f.name, f.size);
      if (err) {
        setError(err);
        setFile(null);
        if (fileInput.current) fileInput.current.value = "";
        return;
      }
    }
    setFile(f);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!text.trim() && !file && !currentFileName) {
      setError("กรุณาพิมพ์คำตอบหรือแนบไฟล์อย่างน้อย 1 อย่าง");
      return;
    }

    try {
      let uploaded: { path: string; name: string } | null = null;
      if (file) {
        setStep("uploading");
        const target = await createUploadUrl(assignmentId, file.name, file.size);
        if (!target.ok) {
          setError(target.message);
          return;
        }
        await uploadFile(target.uploadUrl, file);
        uploaded = { path: target.path, name: file.name };
      }

      setStep("saving");
      const result = await submitAssignment({ assignmentId, textAnswer: text, file: uploaded });
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setSuccess(result.late ? "ส่งงานเรียบร้อย (ส่งหลังกำหนด จะแสดงสถานะ \"ส่งช้า\")" : "ส่งงานเรียบร้อยแล้ว 🎉");
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("อัปโหลดไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่");
    } finally {
      setStep("idle");
    }
  }

  const busy = step !== "idle";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="textAnswer">คำตอบ / ลิงก์งาน</Label>
        <Textarea
          id="textAnswer"
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="พิมพ์คำตอบ หรือวางลิงก์ GitHub / Google Drive"
          disabled={busy}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="file">แนบไฟล์</Label>
        <input
          ref={fileInput}
          id="file"
          type="file"
          accept={ACCEPT_ATTR}
          disabled={busy}
          onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-slate-200"
        />
        <p className="text-xs text-slate-500">
          PDF, PNG, JPG, DOCX, ZIP ไม่เกิน {MAX_FILE_MB} MB
          {currentFileName && !file && ` · ถ้าไม่เลือกไฟล์ใหม่ จะใช้ไฟล์เดิม (${currentFileName})`}
        </p>
        {file && (
          <p className="text-sm text-slate-700">
            📎 {file.name} ({formatBytes(file.size)})
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          {success}
        </p>
      )}

      <Button type="submit" disabled={busy}>
        {step === "uploading" ? "กำลังอัปโหลดไฟล์..." : step === "saving" ? "กำลังบันทึก..." : isResubmit ? "ส่งงานใหม่" : "ส่งงาน"}
      </Button>
    </form>
  );
}
