import type { University } from "@/data/universities";

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/**
 * The head-to-head score uses only the figures listed for each school
 * (acceptance rate, rank, tuition). It leaves out modeled numbers such as salary.
 */
export const SCORE_WEIGHTS = { selectivity: 0.4, ranking: 0.35, affordability: 0.25 } as const;

export function schoolFactors(u: University) {
  return {
    selectivity: clamp(100 - u.acceptanceRate),
    // #1 → 100, #10 → 67, #100 → 33, #1000 → 0
    ranking: clamp(100 - 33.3 * Math.log10(Math.max(1, u.ranking))),
    affordability: clamp(100 - (u.tuition / 65000) * 100),
  };
}

export function schoolScore(u: University): number {
  const f = schoolFactors(u);
  return (
    f.selectivity * SCORE_WEIGHTS.selectivity +
    f.ranking * SCORE_WEIGHTS.ranking +
    f.affordability * SCORE_WEIGHTS.affordability
  );
}

export interface Edge {
  category: string;
  detail: string;
  note: string;
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** The categories where `x` beats `y`. */
export function edgesFor(x: University, y: University): Edge[] {
  const edges: Edge[] = [];
  if (x.acceptanceRate < y.acceptanceRate) {
    edges.push({
      category: "Selectivity",
      detail: `${x.acceptanceRate}% vs ${y.acceptanceRate}% accepted`,
      note: "Harder to get into",
    });
  }
  // US schools use a national rank and others a world rank, so only compare like with like.
  if (x.ranking < y.ranking && (x.country === "USA") === (y.country === "USA")) {
    edges.push({ category: "Ranking", detail: `#${x.ranking} vs #${y.ranking}`, note: "Ranked higher" });
  }
  if (x.tuition < y.tuition) {
    edges.push({
      category: "Tuition",
      detail: `${money(x.tuition)} vs ${money(y.tuition)} a year`,
      note: `${money(y.tuition - x.tuition)} less per year before aid`,
    });
  }
  return edges;
}

export interface Verdict {
  winner: University;
  loser: University;
  winnerScore: number;
  loserScore: number;
  margin: number;
  tossUp: boolean;
  winnerEdges: Edge[];
  loserEdges: Edge[];
}

export function buildVerdict(a: University, b: University): Verdict {
  const sa = Math.round(schoolScore(a));
  const sb = Math.round(schoolScore(b));
  const winner = sa >= sb ? a : b;
  const loser = winner === a ? b : a;
  const margin = Math.abs(sa - sb);
  return {
    winner,
    loser,
    winnerScore: Math.max(sa, sb),
    loserScore: Math.min(sa, sb),
    margin,
    tossUp: margin < 3,
    winnerEdges: edgesFor(winner, loser),
    loserEdges: edgesFor(loser, winner),
  };
}
