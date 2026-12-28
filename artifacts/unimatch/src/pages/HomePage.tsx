import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Award, Briefcase, MessageCircle, Search, Trophy, Users } from "lucide-react";
import { findUniversity, universities } from "@/data/universities";
import SchoolLogo from "@/components/SchoolLogo";
import UniversitySelector from "@/components/UniversitySelector";
import EasyPostWidget from "@/components/EasyPostWidget";
import PostCard from "@/components/PostCard";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

const POPULAR: [string, string][] = [
  ["penn-state", "pittsburgh"],
  ["michigan", "ohio-state"],
  ["harvard", "stanford"],
];

export default function HomePage() {
  const { user, openSignIn } = useAuth();
  const [, navigate] = useLocation();
  const [uniA, setUniA] = useState("");
  const [uniB, setUniB] = useState("");

  const postsQuery = useQuery({
    queryKey: ["posts"],
    queryFn: async () => (await api.listPosts()).posts,
  });

  const handleCompare = () => {
    if (uniA && uniB) navigate(`/compare?a=${uniA}&b=${uniB}`);
  };

  const topSchools = [...universities]
    .sort((a, b) => b.prestigeScore - a.prestigeScore)
    .slice(0, 5);

  const realPosts = postsQuery.data ?? [];
  const opportunities = useMemo(
    () => realPosts.filter((post) => ["job", "event", "promotion"].includes(post.category)).slice(0, 3),
    [realPosts],
  );

  const recentPosts = realPosts.slice(0, 2);

  return (
    <div className="min-h-screen px-4 py-8">
      <section className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.18fr_0.82fr]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm md:p-10"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 55% at 100% 0%, hsl(var(--accent) / 0.22), transparent 70%), radial-gradient(55% 60% at 0% 100%, hsl(var(--primary) / 0.12), transparent 70%)",
            }}
          />
          <div className="relative">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-black text-muted-foreground backdrop-blur">
              <Trophy className="h-4 w-4 text-primary" />
              Head-to-head school matchups
            </div>

            <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.08] md:text-6xl">
              Compare schools.
              <span className="block bg-gradient-to-r from-primary to-[hsl(var(--accent))] bg-clip-text text-transparent">
                Then connect with the students behind them.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base font-semibold leading-relaxed text-muted-foreground md:text-lg">
              Put any two schools side by side, browse rankings, and follow the students who go there.
            </p>

            <div className="mt-7 rounded-3xl border border-border bg-background/90 p-5 shadow-lg backdrop-blur">
              <div className="mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-black">Start a head-to-head comparison</h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <UniversitySelector value={uniA} onChange={setUniA} placeholder="First school..." />
                <UniversitySelector value={uniB} onChange={setUniB} placeholder="Second school..." />
                <button
                  onClick={handleCompare}
                  disabled={!uniA || !uniB || uniA === uniB}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-primary-foreground transition hover:opacity-90 sm:col-span-2 xl:col-span-1 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Compare
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="text-muted-foreground">Try:</span>
                {POPULAR.map(([x, y]) => {
                  const s = findUniversity(x);
                  const t = findUniversity(y);
                  if (!s || !t) return null;
                  return (
                    <Link key={x + y} href={`/compare?a=${x}&b=${y}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card py-1 pl-1.5 pr-3 transition hover:bg-muted">
                      <SchoolLogo id={s.id} name={s.name} color={s.color} size={22} rounded="full" />
                      <SchoolLogo id={t.id} name={t.name} color={t.color} size={22} rounded="full" />
                      {s.shortName} vs {t.shortName}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {!user ? (
                <button
                  onClick={() => openSignIn("signup")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
                >
                  Make your profile
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link href="/profile" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground shadow-sm transition hover:opacity-90">
                  View your profile
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Link href="/search" className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-3 font-bold transition hover:bg-muted">
                Search students and schools
                <Search className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        <div className="grid content-start gap-6">
          <EasyPostWidget compact />

          <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            <img src="/student-journey-campus.svg" alt="Students walking on an academic campus" className="h-52 w-full object-cover object-top" />
            <div className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-black">Student Journey</h2>
              </div>
              <p className="text-sm font-semibold leading-6 text-muted-foreground">
                Share milestones, applications, scholarships, acceptances, events, and the path you are building.
              </p>
              <Link href="/profile" className="mt-4 inline-flex items-center gap-2 text-sm font-black text-primary hover:underline">
                Open your journey <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      </section>

      <section className={`mx-auto mt-6 grid max-w-7xl gap-6 ${opportunities.length > 0 ? "lg:grid-cols-[0.78fr_1.22fr]" : ""}`}>
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-black">Top schools</h2>
            </div>
            <Link href="/rankings" className="rounded-full border border-border px-3 py-1.5 text-xs font-black hover:bg-muted">
              All rankings
            </Link>
          </div>

          <div className={opportunities.length > 0 ? "space-y-3" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-5"}>
            {topSchools.map((school) => (
              <Link key={school.id} href={`/university/${school.id}`} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background p-4 transition hover:bg-muted">
                <SchoolLogo id={school.id} name={school.name} color={school.color} size={48} rounded="xl" />
                <div className="min-w-0">
                  <h3 className="font-bold leading-snug">{school.shortName}</h3>
                  <p className="text-xs text-muted-foreground">Prestige score {school.prestigeScore}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {opportunities.length > 0 && (
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-black">Opportunities</h2>
            </div>
            <Link href="/explore?filter=opportunities" className="rounded-full border border-border px-3 py-1.5 text-xs font-black hover:bg-muted">
              See More
            </Link>
          </div>

          <div className="space-y-4">
            {opportunities.map((post) => (
              <PostCard key={post.id} post={post} canEdit={user?.id === post.authorId} />
            ))}
          </div>
        </section>
        )}
      </section>

      {recentPosts.length > 0 && (
      <section className="mx-auto mt-6 max-w-7xl rounded-3xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-black">Recent student activity</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {recentPosts.map((post) => (
            <PostCard key={post.id} post={post} canEdit={user?.id === post.authorId} />
          ))}
        </div>
      </section>
      )}
    </div>
  );
}
