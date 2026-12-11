/**
 * เวลาใน DB เก็บเป็น UTC เสมอ แสดงผลเป็นเวลาไทย (Asia/Bangkok, UTC+7 ไม่มี daylight saving)
 * server บน Vercel ใช้ UTC จึงต้อง format ผ่านฟังก์ชันในไฟล์นี้ทุกครั้ง
 */
export const APP_TIMEZONE = "Asia/Bangkok";
const BANGKOK_OFFSET = "+07:00";

/** เช่น "10 ธ.ค. 2569 23:59" */
export function formatDateTimeTH(date: Date): string {
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: APP_TIMEZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** เช่น "10 ธ.ค. 2569" */
export function formatDateTH(date: Date): string {
  return new Intl.DateTimeFormat("th-TH", { timeZone: APP_TIMEZONE, dateStyle: "medium" }).format(date);
}

/** ค่าจาก <input type="datetime-local"> ("2026-12-20T23:59") ซึ่งผู้ใช้กรอกเป็นเวลาไทย → Date (UTC) */
export function bangkokInputToDate(value: string): Date {
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  const date = new Date(`${withSeconds}${BANGKOK_OFFSET}`);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid datetime-local value: ${value}`);
  return date;
}

/** Date (UTC) → ค่าสำหรับใส่ใน <input type="datetime-local"> เป็นเวลาไทย */
export function dateToBangkokInput(date: Date): string {
  const shifted = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 16);
}

/** จำนวนวันที่เหลือก่อนถึงกำหนด (ติดลบ = เลยกำหนดแล้ว) ปัดลง */
export function daysUntil(due: Date, now: Date = new Date()): number {
  return Math.floor((due.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
}

/** ค่าเริ่มต้นของช่องกำหนดส่ง: อีก n วัน เวลา 23:59 น. (เวลาไทย) ในรูปแบบ datetime-local */
export function defaultDueInput(daysFromNow = 7, now: Date = new Date()): string {
  const day = new Date(now.getTime() + daysFromNow * 24 * 60 * 60 * 1000);
  return `${dateToBangkokInput(day).slice(0, 10)}T23:59`;
}
