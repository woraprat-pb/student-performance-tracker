import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NoteForm } from "@/components/note-form";
import { formatDateTimeTH } from "@/lib/date";
import { cn } from "@/lib/utils";

export type NoteItem = {
  id: string;
  content: string;
  createdAt: Date;
  author: { id: string; name: string; role: string };
};

type Props = {
  notes: NoteItem[];
  assignmentId: string;
  /** ต้องส่งมาเมื่อผู้ดูเป็นอาจารย์ (นักศึกษาใช้ id ของตัวเองที่ server) */
  studentId?: string;
  viewerId: string;
  viewerRole: "STUDENT" | "TEACHER";
};

/** โน้ตประกอบการประเมิน คุยกันได้ทั้งอาจารย์และนักศึกษา เรียงจากเก่าไปใหม่ */
export function NoteThread({ notes, assignmentId, studentId, viewerId, viewerRole }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>💬 โน้ตประกอบการประเมิน</CardTitle>
        <CardDescription>
          {viewerRole === "TEACHER"
            ? "ข้อเสนอแนะถึงนักศึกษา นักศึกษาเห็นและตอบกลับได้"
            : "คุยกับอาจารย์เกี่ยวกับงานนี้ เช่น ขอส่งช้า หรือถามเรื่องคะแนน"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notes.length === 0 ? (
          <p className="text-sm text-slate-500">ยังไม่มีโน้ต</p>
        ) : (
          <ol className="space-y-3">
            {notes.map((n) => {
              const mine = n.author.id === viewerId;
              const isTeacher = n.author.role === "TEACHER";
              return (
                <li key={n.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-2.5",
                      mine ? "rounded-br-sm bg-blue-600 text-white" : "rounded-bl-sm bg-slate-100 text-slate-900",
                    )}
                  >
                    <p className={cn("mb-0.5 text-xs", mine ? "text-blue-100" : "text-slate-500")}>
                      {isTeacher ? "🧑‍🏫" : "🧑‍🎓"} {n.author.name} · {formatDateTimeTH(n.createdAt)}
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm">{n.content}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <NoteForm assignmentId={assignmentId} studentId={studentId} />
      </CardContent>
    </Card>
  );
}
