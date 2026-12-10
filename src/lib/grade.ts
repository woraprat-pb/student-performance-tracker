/** เกณฑ์เกรดมาตรฐาน (ปรับได้ที่นี่ที่เดียว) เรียงจากมากไปน้อย */
export const GRADE_SCALE = [
  { min: 80, grade: "A" },
  { min: 75, grade: "B+" },
  { min: 70, grade: "B" },
  { min: 65, grade: "C+" },
  { min: 60, grade: "C" },
  { min: 55, grade: "D+" },
  { min: 50, grade: "D" },
  { min: 0, grade: "F" },
] as const;

export type LetterGrade = (typeof GRADE_SCALE)[number]["grade"];

export function toLetterGrade(percent: number): LetterGrade {
  return (GRADE_SCALE.find((s) => percent >= s.min) ?? GRADE_SCALE[GRADE_SCALE.length - 1]).grade;
}

export type GradeItem = {
  score: number | null;
  maxScore: number;
  weight: number;
};

/**
 * เปอร์เซ็นต์รวม คิดเฉพาะงานที่ให้คะแนนแล้ว
 * - ทุกงาน weight = 0 → Σscore / ΣmaxScore × 100
 * - มีงานที่ weight > 0 → Σ(score/maxScore × weight) / Σweight × 100 (งาน weight 0 จะไม่ถูกนับ)
 * คืน null ถ้ายังไม่มีงานไหนได้คะแนน
 */
export function calcPercent(items: GradeItem[]): number | null {
  const graded = items.filter(
    (i): i is GradeItem & { score: number } => i.score !== null && i.maxScore > 0,
  );
  if (graded.length === 0) return null;

  const weighted = graded.some((i) => i.weight > 0);
  if (!weighted) {
    const got = graded.reduce((sum, i) => sum + i.score, 0);
    const max = graded.reduce((sum, i) => sum + i.maxScore, 0);
    return (got / max) * 100;
  }

  const counted = graded.filter((i) => i.weight > 0);
  const totalWeight = counted.reduce((sum, i) => sum + i.weight, 0);
  const got = counted.reduce((sum, i) => sum + (i.score / i.maxScore) * i.weight, 0);
  return (got / totalWeight) * 100;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
