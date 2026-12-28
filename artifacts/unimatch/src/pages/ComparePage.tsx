import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeftRight, BookOpen, Check, ExternalLink, Info, MapPin, Scale, Trophy, Users } from "lucide-react";
import { findUniversity, universities, type University } from "@/data/universities";
import UniversitySelector from "@/components/UniversitySelector";
import MetricBar from "@/components/MetricBar";
import RadarChart from "@/components/RadarChart";
import VoteWidget from "@/components/VoteWidget";
import SchoolLogo from "@/components/SchoolLogo";
import { getDomain } from "@/lib/schoolPhotos";
import { buildVerdict, schoolFactors, type Edge } from "@/lib/compareSchools";

const STARTERS: [string, string][] = [
  ["penn-state", "pittsburgh"],
  ["michigan", "ohio-state"],
  ["duke", "unc"],
  ["harvard", "stanford"],
];

const eyebrow = "text-xs font-bold uppercase tracking-widest text-muted-foreground";

function Contender({ uni, side, won, score }: { uni: University; side: "left" | "right"; won: boolean; score: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: side === "left" ? -48 : 48 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 110, damping: 18 }}
      className="relative flex min-w-0 flex-col items-center px-3 py-8 text-center sm:px-8 sm:py-12"
      style={{ background: `linear-gradient(180deg, ${uni.color}2e 0%, ${uni.color}0a 70%, transparent 100%)` }}
    >
      <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: uni.color }} />
      <motion.div
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.15 }}
        className="relative"
      >
        <SchoolLogo id={uni.id} name={uni.name} color={uni.color} size={104} rounded="xl" className="shadow-xl" />
        {won && (
          <span className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border-4 border-card bg-accent text-accent-foreground shadow-md">
            <Trophy className="h-4 w-4" aria-label="Higher score" />
          </span>
        )}
      </motion.div>
      <h2 className="mt-5 max-w-full break-words text-2xl font-extrabold leading-tight sm:text-4xl">{uni.shortName}</h2>
      <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground sm:text-sm">
        <MapPin className="h-3.5 w-3.5 shrink-0" /> {uni.location}
      </p>
      <div className="mt-5 font-mono text-4xl font-bold tabular-nums sm:text-5xl">{score}</div>
      <div className="mt-1 text-xs text-muted-foreground">out of 100</div>
    </motion.div>
  );
}

function EdgeList({ uni, edges }: { uni: University; edges: Edge[] }) {
  return (
    <div className="rounded-2xl border border-border bg-background/60 p-5">
      <div className="mb-4 flex items-center gap-3">
        <SchoolLogo id={uni.id} name={uni.name} color={uni.color} size={36} rounded="lg" />
        <h3 className="font-bold">Where {uni.shortName} leads</h3>
      </div>
      {edges.length === 0 ? (
        <p className="text-sm text-muted-foreground">No lead in selectivity, ranking or tuition.</p>
      ) : (
        <ul className="space-y-4">
          {edges.map((e) => (
            <li key={e.category} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Check className="h-3 w-3" />
              </span>
              <div>
                <div className="text-sm font-bold">{e.category}</div>
                <div className="text-sm">{e.detail}</div>
                <div className="text-xs text-muted-foreground">{e.note}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Matchup({ a, b }: { a: University; b: University }) {
  const v = buildVerdict(a, b);
  const scoreOf = (u: University) => (u.id === v.winner.id ? v.winnerScore : v.loserScore);
  const fa = schoolFactors(a);
  const fb = schoolFactors(b);
  const mixedRanks = (a.country === "USA") !== (b.country === "USA");
  const colors = { colorA: a.color, colorB: b.color };
  const k = (n: number) => `$${(n / 1000).toFixed(0)}k`;

  // Unique keys even if two schools share a short name.
  const keys = a.shortName === b.shortName ? [a.name, b.name] : [a.shortName, b.shortName];
  const size = (u: University) => Math.min(100, Math.round((u.enrollment / 60000) * 100));
  const radar = [
    ["Selectivity", fa.selectivity, fb.selectivity],
    ["Ranking", fa.ranking, fb.ranking],
    ["Affordability", fa.affordability, fb.affordability],
    ["Size", size(a), size(b)],
  ].map(([subject, x, y]) => ({ subject, [keys[0]]: Math.round(x as number), [keys[1]]: Math.round(y as number) }));

  return (
    <div className="space-y-8">
      {/* Logos and scores */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-lg" aria-label="Matchup">
        <div className="grid grid-cols-2">
          <Contender uni={a} side="left" won={!v.tossUp && v.winner.id === a.id} score={scoreOf(a)} />
          <Contender uni={b} side="right" won={!v.tossUp && v.winner.id === b.id} score={scoreOf(b)} />
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.3 }}
          className="absolute left-1/2 top-[5.25rem] -ml-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary font-display text-base font-extrabold text-primary-foreground shadow-xl sm:top-[4.5rem] sm:-ml-8 sm:h-16 sm:w-16 sm:text-xl"
        >
          VS
        </motion.div>

        <div className="border-t border-border p-5 sm:p-8">
          <h2 className="text-center text-2xl font-extrabold sm:text-3xl">
            {v.tossUp
              ? "Too close to call."
              : `${v.winner.shortName} scores higher than ${v.loser.shortName}.`}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-balance text-center text-sm leading-relaxed text-muted-foreground">
            The score is 40% selectivity, 35% ranking and 25% affordability. It can't tell you which school fits you.
            {mixedRanks && " US schools use a national ranking and others use a world ranking, so treat this score as rough."}
          </p>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <EdgeList uni={a} edges={a.id === v.winner.id ? v.winnerEdges : v.loserEdges} />
            <EdgeList uni={b} edges={b.id === v.winner.id ? v.winnerEdges : v.loserEdges} />
          </div>
        </div>
      </section>

      {/* Numbers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h3 className={`${eyebrow} mb-2`}>Side by side</h3>
          <div className="mb-2 flex items-center justify-between text-sm font-bold">
            {[a, b].map((u) => (
              <span key={u.id} className="flex items-center gap-2">
                <SchoolLogo id={u.id} name={u.name} color={u.color} size={24} rounded="md" />
                {u.shortName}
              </span>
            ))}
          </div>
          <MetricBar label="Acceptance rate" valueA={a.acceptanceRate} valueB={b.acceptanceRate} max={100} {...colors} formatValue={(n) => `${n}%`} reverseWinner />
          <MetricBar label="Yearly tuition" valueA={a.tuition} valueB={b.tuition} max={70000} {...colors} formatValue={k} reverseWinner />
          <MetricBar label="Students" valueA={a.enrollment} valueB={b.enrollment} max={60000} {...colors} formatValue={(n) => n.toLocaleString("en-US")} neutral />

          <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/40 p-4">
            <div className="mb-1 flex items-center gap-2 text-sm font-bold">
              <Info className="h-4 w-4 text-muted-foreground" /> Estimates
            </div>
            <p className="mb-1 text-xs leading-relaxed text-muted-foreground">
              Modeled from each school's tier, not reported by the school. They don't count toward the score.
            </p>
            <MetricBar label="Starting salary (est.)" valueA={a.careerOutcomes.medianSalary} valueB={b.careerOutcomes.medianSalary} max={150000} {...colors} formatValue={(n) => `~${k(n)}`} neutral />
            <MetricBar label="Employment rate (est.)" valueA={a.careerOutcomes.employmentRate} valueB={b.careerOutcomes.employmentRate} max={100} {...colors} formatValue={(n) => `~${n}%`} neutral />
          </div>
        </section>

        <section className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h3 className={`${eyebrow} mb-4`}>Shape of each school</h3>
          <div className="min-h-[320px] flex-1">
            <RadarChart data={radar} keys={keys} colors={[a.color, b.color]} />
          </div>
          <div className="mt-4 flex justify-center gap-6">
            {[a, b].map((u) => (
              <div key={u.id} className="flex items-center gap-2 text-sm">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: u.color }} />
                {u.shortName}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* About each school */}
      <div className="grid gap-6 md:grid-cols-2">
        {[a, b].map((u) => {
          const domain = getDomain(u.id);
          return (
            <section key={u.id} className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="h-1.5" style={{ backgroundColor: u.color }} />
              <div className="p-6">
                <div className="flex items-center gap-4">
                  <SchoolLogo id={u.id} name={u.name} color={u.color} size={56} rounded="xl" />
                  <div className="min-w-0">
                    <h3 className="text-xl font-extrabold leading-tight">{u.name}</h3>
                    <p className="text-xs text-muted-foreground">{u.type} · {u.country}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{u.description}</p>

                <dl className="mt-5 space-y-4 text-sm">
                  <div>
                    <dt className="mb-1.5 flex items-center gap-2 font-bold"><BookOpen className="h-4 w-4 text-muted-foreground" /> Popular majors</dt>
                    <dd className="flex flex-wrap gap-2">
                      {u.topMajors.slice(0, 4).map((m) => (
                        <span key={m} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{m}</span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="mb-1 flex items-center gap-2 font-bold"><Scale className="h-4 w-4 text-muted-foreground" /> Watch out for</dt>
                    <dd className="text-muted-foreground">{u.weaknesses.join(" · ")}</dd>
                  </div>
                  {u.famousAlumni.length > 0 && (
                    <div>
                      <dt className="mb-1 flex items-center gap-2 font-bold"><Users className="h-4 w-4 text-muted-foreground" /> Notable alumni</dt>
                      <dd className="text-muted-foreground">{u.famousAlumni.slice(0, 4).join(", ")}</dd>
                    </div>
                  )}
                </dl>
                {domain && (
                  <a href={`https://${domain}`} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
                    {domain} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <VoteWidget schoolAId={a.id} schoolBId={b.id} />
      </section>
    </div>
  );
}

export default function ComparePage() {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const idA = params.get("a") ?? "";
  const idB = params.get("b") ?? "";
  const a = findUniversity(idA);
  const b = findUniversity(idB);

  // The URL holds the matchup, so any comparison can be shared as a link.
  const go = (x: string, y: string) => {
    const p = new URLSearchParams();
    if (x) p.set("a", x);
    if (y) p.set("b", y);
    navigate(`/compare?${p.toString()}`, { replace: true });
  };

  const same = !!a && a.id === b?.id;

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Head-to-head</h1>
        <p className="mt-2 text-muted-foreground">Pick two schools and see how they stack up.</p>
      </div>

      <div className="mx-auto mb-10 grid max-w-3xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
        <UniversitySelector value={idA} onChange={(id) => go(id, idB)} placeholder="First school" />
        <button
          type="button"
          onClick={() => go(idB, idA)}
          disabled={!a && !b}
          aria-label="Swap schools"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card transition hover:bg-muted disabled:opacity-40"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <UniversitySelector value={idB} onChange={(id) => go(idA, id)} placeholder="Second school" />
      </div>

      {a && b && !same ? (
        <Matchup key={`${a.id}-${b.id}`} a={a} b={b} />
      ) : (
        <div className="py-8 text-center">
          <p className="font-semibold">
            {same ? "That's the same school twice. Pick a different one." : "Not sure where to start? Try one of these."}
          </p>
          <div className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
            {STARTERS.map(([x, y]) => {
              const s = findUniversity(x);
              const t = findUniversity(y);
              if (!s || !t) return null;
              return (
                <button key={x + y} type="button" onClick={() => go(x, y)} className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-card p-5 font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <SchoolLogo id={s.id} name={s.name} color={s.color} size={44} rounded="xl" />
                  <span className="text-sm">{s.shortName} vs {t.shortName}</span>
                  <SchoolLogo id={t.id} name={t.name} color={t.color} size={44} rounded="xl" />
                </button>
              );
            })}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">{universities.length.toLocaleString("en-US")} schools to choose from.</p>
        </div>
      )}
    </div>
  );
}
