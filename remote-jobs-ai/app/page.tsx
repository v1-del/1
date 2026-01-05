"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BrickField from "./components/BrickField";
import Reveal from "./components/Reveal";
import TinyCard from "./components/TinyCard";
import { Sparkles, Search, Plus, ArrowRight } from "lucide-react";

type Job = {
  id: string;
  title: string;
  company: string;
  location?: string | null;
  category?: string | null;
  salary?: string | null;
  source: string;
  sourceUrl: string;
  createdAt: string;
};

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1400&q=80",
];

export default function Home() {
  const [q, setQ] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const load = async (cursor?: string | null) => {
    const url = new URL("/api/jobs", window.location.origin);
    url.searchParams.set("q", q);
    url.searchParams.set("take", "20");
    if (cursor) url.searchParams.set("cursor", cursor);

    const res = await fetch(url.toString());
    const data = await res.json();
    const page = (data.jobs || []) as Job[];

    setJobs((prev) => (cursor ? [...prev, ...page] : page));
    setNextCursor(data.nextCursor || null);
  };

  useEffect(() => {
    load(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const count = useMemo(() => jobs.length, [jobs]);

  return (
    <div className="min-h-screen bg-black text-white">
      <section className="relative overflow-hidden">
        <BrickField />

        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <Reveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] micro text-white/80">
                  <Sparkles className="h-3.5 w-3.5" />
                  Remote jobs + AI matching + AI-filtered postings
                </div>
              </Reveal>

              <Reveal delay={90}>
                <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">
                  Find remote work.
                  <span className="block text-white/70">Apply faster with AI.</span>
                </h1>
              </Reveal>

              <Reveal delay={170}>
                <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
                  Aggregated from official sources. User posts are screened with Turnstile + AI.
                </p>
              </Reveal>

              <Reveal delay={240}>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <div className="flex h-11 w-full items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3">
                    <Search className="h-4 w-4 text-white/60" />
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Search title, company, keywords"
                      className="h-full w-full bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
                    />
                    <div className="text-[11px] text-white/50">{count}</div>
                  </div>

                  <Link
                    href="/post"
                    className="pump inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-medium text-black"
                  >
                    <Plus className="h-4 w-4" />
                    Post a job
                  </Link>
                </div>
              </Reveal>

              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Reveal delay={320}>
                  <TinyCard label="SCROLL" title="Micro insights" desc="Small explanations appear as you scroll." />
                </Reveal>
                <Reveal delay={380}>
                  <TinyCard label="AI FILTER" title="Cleaner feed" desc="Blocks scam and spam job submissions." />
                </Reveal>
                <Reveal delay={440}>
                  <TinyCard label="MATCH" title="Fit score" desc="Embeddings compare your profile vs job." />
                </Reveal>
              </div>
            </div>

            <div className="md:col-span-5">
              <Reveal delay={180}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                    <img src={HERO_IMAGES[0]} alt="Remote work" className="h-64 w-full object-cover opacity-90" loading="lazy" />
                  </div>
                  <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                    <img src={HERO_IMAGES[2]} alt="Tech" className="h-64 w-full object-cover opacity-90" loading="lazy" />
                  </div>
                  <div className="col-span-2 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                    <img src={HERO_IMAGES[1]} alt="AI work" className="h-44 w-full object-cover opacity-90" loading="lazy" />
                  </div>
                </div>
              </Reveal>

              <Reveal delay={260}>
                <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] micro text-white/60">SOURCE</div>
                    <button
                      className="pump inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-[12px] text-white/80"
                      onClick={async () => {
                        const token = prompt("Enter INGEST_TOKEN") || "";
                        await fetch("/api/ingest", {
                          method: "POST",
                          headers: { "x-ingest-token": token },
                        });
                        await load(null);
                      }}
                    >
                      Pull latest
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 text-[12px] leading-5 text-white/60">
                    Ingest uses Remotive API. Add attribution on production pages.
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <Reveal>
          <div className="mb-6 mt-8 flex items-end justify-between">
            <div>
              <div className="text-[11px] micro text-white/50">FEED</div>
              <h2 className="mt-1 text-xl font-semibold">Jobs</h2>
              <p className="mt-1 text-[12px] text-white/60">Click a job for AI summary, match score, and cover letter.</p>
            </div>
            <div className="flex gap-2">
              <Link href="/profile" className="pump rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-[12px] text-white/80">
                Create profile
              </Link>
              <Link href="/admin" className="pump rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-[12px] text-white/80">
                Admin
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-3">
          {jobs.map((j, idx) => (
            <Reveal key={j.id} delay={Math.min(320, idx * 40)}>
              <Link href={`/jobs/${j.id}`} className="pump block rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-col gap-1">
                  <div className="text-sm font-medium">{j.title}</div>
                  <div className="text-[12px] text-white/65">
                    {j.company} • {j.location || "Remote"}
                    {j.salary ? ` • ${j.salary}` : ""}
                  </div>
                  <div className="text-[11px] micro text-white/45">
                    {j.source.toUpperCase()} • {j.category || ""}
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {nextCursor ? (
          <div className="mt-6">
            <button
              className="pump rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-[12px] text-white/80"
              onClick={() => load(nextCursor)}
            >
              Load more
            </button>
          </div>
        ) : null}
      </section>

      <footer className="border-t border-white/10 bg-black px-6 py-10 text-center text-[11px] text-white/50">
        Next.js + Prisma. Use Vercel Cron to call /api/ingest with x-ingest-token.
      </footer>
    </div>
  );
}
