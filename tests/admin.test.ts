import { afterEach, describe, expect, it } from "vitest";
import { isAdminEmail } from "@/lib/admin";

const original = process.env.ADMIN_EMAILS;
afterEach(() => {
  process.env.ADMIN_EMAILS = original;
});

describe("isAdminEmail", () => {
  it("ตรงกับรายการใน ADMIN_EMAILS (ไม่สนตัวพิมพ์และช่องว่าง)", () => {
    process.env.ADMIN_EMAILS = " Woraprat.PB@gmail.com , second@school.ac.th";
    expect(isAdminEmail("woraprat.pb@gmail.com")).toBe(true);
    expect(isAdminEmail("SECOND@school.ac.th ")).toBe(true);
  });
  it("อีเมลอื่นไม่ใช่ admin", () => {
    process.env.ADMIN_EMAILS = "woraprat.pb@gmail.com";
    expect(isAdminEmail("teacher@demo.com")).toBe(false);
    expect(isAdminEmail("woraprat.pb@gmail.co")).toBe(false);
  });
  it("ไม่ได้ตั้ง ADMIN_EMAILS = ไม่มี admin", () => {
    delete process.env.ADMIN_EMAILS;
    expect(isAdminEmail("anyone@x.com")).toBe(false);
    process.env.ADMIN_EMAILS = "";
    expect(isAdminEmail("")).toBe(false);
  });
});
