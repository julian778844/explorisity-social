import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { trendingMatchups } from "@/data/matchups";
import { findUniversity } from "@/data/universities";
import MatchupCard from "@/components/MatchupCard";
import VoteWidget from "@/components/VoteWidget";

const extraMatchups = [
  {
    id: "m5",
    schoolA: "princeton",
    schoolB: "yale",
    title: "The Quiet Ivies",
    debateContext: "Princeton's math and policy focus vs Yale's arts and residential college experience. Both elite, totally different vibes.",
    tags: ["Ivy", "Humanities", "Prestige"]
  },
  {
    id: "m6",
    schoolA: "cmu",
    schoolB: "mit",
    title: "CS Supremacy",
    debateContext: "CMU's CS focus vs MIT's broader STEM dominance. Which breeds better engineers?",
    tags: ["Computer Science", "Engineering", "Tech"]
  },
  {
    id: "m7",
    schoolA: "columbia",
    schoolB: "nyu",
    title: "NYC Showdown",
    debateContext: "Two New York City universities, one Ivy and one not. Is the Columbia premium worth it over NYU's location and network?",
    tags: ["NYC", "Finance", "Urban"]
  },
  {
    id: "m8",
    schoolA: "oxford",
    schoolB: "cambridge",
    title: "The Oldest Rivalry",
    debateContext: "Oxford's humanities and tutorial system vs Cambridge's STEM supremacy. Eight centuries of debate. Which wins?",
    tags: ["UK", "Global", "STEM vs Humanities"]
  },
  {
    id: "m9",
    schoolA: "upenn",
    schoolB: "columbia",
    title: "Wall Street Feeder Fight",
    debateContext: "Wharton's finance pipeline vs Columbia's NYC proximity. Both produce bankers — but which is the better path?",
    tags: ["Finance", "Business", "Ivy"]
  },
  {
    id: "m10",
    schoolA: "eth-zurich",
    schoolB: "mit",
    title: "Best Value in STEM",
    debateContext: "ETH at near-zero tuition vs MIT at $57k/year. Same caliber of output, vastly different price tags.",
    tags: ["Value", "STEM", "International"]
  },
];

const allMatchups = [...trendingMatchups, ...extraMatchups];

const hotTopic = trendingMatchups[0];
const hotA = findUniversity(hotTopic.schoolA)!;
const hotB = findUniversity(hotTopic.schoolB)!;

export default function TrendingPage() {
  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <Flame className="w-6 h-6 text-orange-400" />
          <h1 className="text-4xl font-black tracking-tight">Big matchups</h1>
        </div>
        <p className="text-muted-foreground">Classic school debates. Pick one to see the head-to-head.</p>
      </div>

      <div className="relative mb-12 rounded-3xl border border-border bg-card p-8 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full blur-[100px] opacity-20" style={{ backgroundColor: hotA.color }} />
        <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full blur-[100px] opacity-20" style={{ backgroundColor: hotB.color }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">Featured</span>
          </div>
          <h2 className="text-3xl font-black mb-2">{hotTopic.title}</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">{hotTopic.debateContext}</p>
          <VoteWidget
            schoolAId={hotA.id}
            schoolBId={hotB.id}
          />
        </div>
      </div>

      <h2 className="text-2xl font-black mb-6">All Matchups</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allMatchups.map((matchup, i) => (
          <motion.div
            key={matchup.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <MatchupCard matchup={matchup} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
