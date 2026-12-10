// หน้าชั่วคราวของ Phase 0–1
// Phase 2 จะเปลี่ยนเป็น redirect ไป /login หรือ dashboard ตาม role
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-blue-600">Phase 0–1 เสร็จแล้ว</p>
        <h1 className="mt-2 text-2xl font-semibold">Student Performance Tracker</h1>
        <p className="mt-3 text-slate-600">
          ระบบติดตามผลการเรียนของนักศึกษา สำหรับงานที่ได้รับมอบหมายและการสอบ
          พร้อมโน้ตประกอบการประเมินจากทั้งนักศึกษาและอาจารย์
        </p>
        <ul className="mt-6 space-y-2 text-sm text-slate-700">
          <li>✅ ฐานข้อมูล + ข้อมูลตัวอย่าง (Prisma + PostgreSQL)</li>
          <li>✅ ตั้งค่า Better Auth (API อยู่ที่ /api/auth)</li>
          <li>⏳ หน้าล็อกอินและแยก role (Phase 2)</li>
        </ul>
      </div>
    </main>
  );
}
