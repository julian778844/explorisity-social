import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Matchup } from "@/data/matchups";
import { findUniversity } from "@/data/universities";
import SchoolLogo from "@/components/SchoolLogo";
import { Badge } from "@/components/ui/badge";

export default function MatchupCard({ matchup }: { matchup: Matchup }) {
  const schoolA = findUniversity(matchup.schoolA);
  const schoolB = findUniversity(matchup.schoolB);

  if (!schoolA || !schoolB) return null;

  return (
    <Link 
      href={`/compare?a=${schoolA.id}&b=${schoolB.id}`}
      className="group block relative w-full rounded-2xl border border-border bg-card p-6 transition-all hover:bg-card/80 hover:border-foreground/30 overflow-hidden"
    >
      <div 
        className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity"
        style={{ backgroundColor: schoolB.color }}
      />
      <div 
        className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity"
        style={{ backgroundColor: schoolA.color }}
      />

      <div className="relative z-10 flex flex-col h-full gap-4">
        <div className="flex flex-wrap gap-2">
          {matchup.tags.map(tag => (
            <Badge key={tag} variant="secondary" className="bg-muted/50 hover:bg-muted text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        <div>
          <h3 className="text-xl font-bold mb-2">{matchup.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {matchup.debateContext}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <SchoolLogo id={schoolA.id} name={schoolA.name} color={schoolA.color} size={44} rounded="xl" />
            <span className="truncate text-sm font-bold">{schoolA.shortName}</span>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">vs</span>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate text-right text-sm font-bold">{schoolB.shortName}</span>
            <SchoolLogo id={schoolB.id} name={schoolB.name} color={schoolB.color} size={44} rounded="xl" />
          </div>
        </div>

        <div className="pt-4 border-t border-border/60 flex items-center justify-between mt-2">
          <span className="text-sm font-medium text-foreground/70 group-hover:text-foreground transition-colors">
            View Matchup
          </span>
          <ArrowRight className="w-4 h-4 text-foreground/50 group-hover:text-foreground group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </Link>
  );
}
