import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import SchoolLogo from "@/components/SchoolLogo";
import { findUniversity } from "@/data/universities";

interface VoteWidgetProps {
  schoolAId: string;
  schoolBId: string;
}

/**
 * Lets a visitor pick a side. Votes are not sent anywhere yet, so this shows only
 * the visitor's own pick. Add totals here once the API stores real votes.
 */
export default function VoteWidget({ schoolAId, schoolBId }: VoteWidgetProps) {
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => setPick(null), [schoolAId, schoolBId]);

  const schools = [findUniversity(schoolAId), findUniversity(schoolBId)];
  const picked = schools.find((s) => s && s.id === pick);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold tracking-tight">Which would you choose?</h3>
        <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
          {picked ? `You picked ${picked.shortName}. You can change your mind.` : "Go with your gut."}
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        {schools.map((s) => {
          if (!s) return null;
          const active = s.id === pick;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPick(s.id)}
              className={`flex flex-1 items-center gap-3 rounded-2xl border-2 bg-card p-4 text-left transition hover:bg-muted/60 ${active ? "border-primary shadow-md" : "border-border"}`}
            >
              <SchoolLogo id={s.id} name={s.name} color={s.color} size={48} rounded="xl" />
              <span className="flex-1 text-lg font-bold">{s.shortName}</span>
              {active && <Check className="h-5 w-5 text-primary" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
