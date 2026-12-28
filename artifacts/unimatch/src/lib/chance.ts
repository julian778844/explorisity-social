export type Fit = "Reach" | "Target" | "Likely";

/** Rough reach/target/likely label. A very selective school is a reach for everyone. */
export function estimateFit(acceptanceRate: number, gpa: number, test: "SAT" | "ACT", score: number | null): Fit {
  if (acceptanceRate < 20) return "Reach";
  const high = score === null || (test === "SAT" ? score >= 1350 : score >= 30);
  const low = score !== null && (test === "SAT" ? score < 1000 : score < 19);
  const strong = gpa >= 3.7 && high;
  const weak = gpa < 2.8 || low;
  if (acceptanceRate < 45) return strong ? "Target" : "Reach";
  if (acceptanceRate < 70) return strong ? "Likely" : weak ? "Reach" : "Target";
  return weak ? "Target" : "Likely";
}
