import { describe, expect, it } from "vitest";
import { calcPercent, toLetterGrade } from "@/lib/grade";

describe("toLetterGrade", () => {
  it.each([
    [100, "A"],
    [80, "A"],
    [79.99, "B+"],
    [75, "B+"],
    [70, "B"],
    [65, "C+"],
    [60, "C"],
    [55, "D+"],
    [50, "D"],
    [49.99, "F"],
    [0, "F"],
  ])("%s%% → %s", (percent, grade) => {
    expect(toLetterGrade(percent)).toBe(grade);
  });
});

describe("calcPercent", () => {
  it("ยังไม่มีงานไหนได้คะแนน → null", () => {
    expect(calcPercent([{ score: null, maxScore: 10, weight: 0 }])).toBeNull();
    expect(calcPercent([])).toBeNull();
  });

  it("ไม่ถ่วงน้ำหนัก: รวมคะแนนดิบ", () => {
    // (8 + 30) / (10 + 40) = 76%
    expect(
      calcPercent([
        { score: 8, maxScore: 10, weight: 0 },
        { score: 30, maxScore: 40, weight: 0 },
        { score: null, maxScore: 50, weight: 0 }, // ยังไม่ให้คะแนน → ไม่นับ
      ]),
    ).toBeCloseTo(76);
  });

  it("ถ่วงน้ำหนัก: คิดตามน้ำหนักของงานที่มีคะแนนแล้ว", () => {
    // งาน A 100% × 10 + งาน B 50% × 30 = 25 → 25 / 40 = 62.5%
    expect(
      calcPercent([
        { score: 10, maxScore: 10, weight: 10 },
        { score: 30, maxScore: 60, weight: 30 },
        { score: null, maxScore: 60, weight: 60 },
      ]),
    ).toBeCloseTo(62.5);
  });

  it("ข้อมูล seed: ได้ 74.44% → B", () => {
    // hw1 9/10 w5, hw2 7/10 w5, quiz 16/20 w10, mid 42/60 w25
    // = (4.5 + 3.5 + 8 + 17.5) / 45 = 33.5 / 45 = 74.44%
    const p = calcPercent([
      { score: 9, maxScore: 10, weight: 5 },
      { score: 7, maxScore: 10, weight: 5 },
      { score: 16, maxScore: 20, weight: 10 },
      { score: 42, maxScore: 60, weight: 25 },
    ]);
    expect(p).toBeCloseTo(74.44, 1);
    expect(toLetterGrade(p!)).toBe("B");
  });
});
