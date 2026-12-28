import { useState } from "react";
import { Link } from "wouter";
import UniversitySelector from "@/components/UniversitySelector";
import SchoolLogo from "@/components/SchoolLogo";
import { findUniversity } from "@/data/universities";
import { estimateFit, type Fit } from "@/lib/chance";

const BADGE: Record<Fit, string> = {
  Reach: "bg-destructive text-destructive-foreground",
  Target: "bg-accent text-accent-foreground",
  Likely: "bg-emerald-700 text-white",
};

const field = "h-12 w-full rounded-xl border border-border bg-card px-4 text-sm focus:border-primary focus:outline-none";
const label = "mb-1.5 block text-sm font-bold";

export default function ChanceMe() {
  const [schoolId, setSchoolId] = useState("");
  const [gpa, setGpa] = useState("");
  const [test, setTest] = useState<"SAT" | "ACT">("SAT");
  const [score, setScore] = useState("");

  const school = findUniversity(schoolId);
  const g = Number(gpa);
  const s = Number(score);
  const gpaOk = gpa !== "" && g > 0 && g <= 4;
  const scoreOk = score === "" || (test === "SAT" ? s >= 400 && s <= 1600 : s >= 1 && s <= 36);
  const fit = school && gpaOk && scoreOk ? estimateFit(school.acceptanceRate, g, test, score === "" ? null : s) : null;

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 py-10">
      <h1 className="text-4xl font-extrabold">Chance Me</h1>
      <p className="mt-2 text-muted-foreground">See if a school looks like a reach, target or likely.</p>

      <section className="mt-8 grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:grid-cols-2">
        <div className="sm:col-span-2">
          <span className={label}>School</span>
          <UniversitySelector value={schoolId} onChange={setSchoolId} placeholder="Pick a school" />
        </div>
        <div>
          <label className={label} htmlFor="gpa">Unweighted GPA (out of 4.0)</label>
          <input id="gpa" className={field} type="number" inputMode="decimal" min="0" max="4" step="0.01" value={gpa} onChange={(e) => setGpa(e.target.value)} />
          {gpa !== "" && !gpaOk && <p className="mt-1 text-xs text-destructive">Enter a GPA up to 4.0.</p>}
        </div>
        <div>
          <label className={label} htmlFor="score">Test score (optional)</label>
          <div className="flex gap-2">
            <select aria-label="Test" className={`${field} w-24`} value={test} onChange={(e) => setTest(e.target.value as "SAT" | "ACT")}>
              <option>SAT</option>
              <option>ACT</option>
            </select>
            <input id="score" className={field} type="number" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value)} />
          </div>
          {!scoreOk && <p className="mt-1 text-xs text-destructive">{test === "SAT" ? "SAT scores run from 400 to 1600." : "ACT scores run from 1 to 36."}</p>}
        </div>
      </section>

      {school && fit && (
        <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-sm" aria-live="polite">
          <div className="flex items-center gap-4">
            <SchoolLogo id={school.id} name={school.name} color={school.color} size={64} rounded="xl" />
            <div>
              <h2 className="text-xl font-bold">{school.shortName}</h2>
              <span className={`mt-1 inline-block rounded-full px-3 py-1 text-sm font-bold ${BADGE[fit]}`}>{fit}</span>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {school.acceptanceRate < 20
              ? `${school.shortName} accepts about ${school.acceptanceRate}% of applicants, so it's a reach for everyone.`
              : `Based on your numbers and a ${school.acceptanceRate}% acceptance rate.`}{" "}
            This is a rough guide, not a prediction. Essays, courses, activities and your major all matter too.
          </p>
          <Link href={`/compare?a=${school.id}`} className="mt-4 inline-block text-sm font-bold text-primary hover:underline">
            Compare {school.shortName} with another school
          </Link>
        </section>
      )}
    </div>
  );
}
