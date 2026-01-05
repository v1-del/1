"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BrickField from "../../components/BrickField";
import Reveal from "../../components/Reveal";

export default function JobPage({ params }: { params: { id: string } }) {
  const [job, setJob] = useState<any>(null);
  const [profileId, setProfileId] = useState("");
  const [summary, setSummary] = useState<any>(null);
  const [match, setMatch] = useState<any>(null);
  const [letter, setLetter] = useState<any>(null);
  const [busy, setBusy] = useState("");
  const [reportOut, setReportOut] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/jobs/${params.id}`);
      const data = await res.json();
      setJob(data.job);
    })();
  }, [params.id]);

  const run = async (kind: "summary" | "match" | "letter") => {
    setBusy(kind);

    if (kind === "summary") {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: params.id }),
      });
      setSummary(await res.json());
    }

    if (kind === "match") {
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: params.id, profileId }),
      });
      setMatch(await res.json());
    }

    if (kind === "letter") {
      const res = await fetch("/api/ai/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: params.id, profileId }),
      });
      setLetter(await res.json());
    }

    setBusy("");
  };

  if (!job) return <div className="min-h-screen bg-black text-white p-8">Loading…</div>;

  return (
    <div className="min-h-screen bg-black text-white">
      <section className="relative overflow-hidden">
        <BrickField density={70} />
        <div className="mx-auto max-w-4xl px-6 py-16">
          <Reveal>
            <div className="text-[11px] micro text-white/50">JOB</div>
          </Reveal>

          <Reveal delay={120}>
            <h1 className="mt-2 text-3xl font-semibold">{job.title}</h1>
            <p className="mt-2 text-[12px] text-white/60">
              {job.company} • {job.location || "Remote"}
            </p>
          </Reveal>

          <Reveal delay={220}>
            <div className="mt-6 grid gap-3 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  className="pump rounded-2xl bg-white px-4 py-2 text-[12px] font-medium text-black"
                  onClick={() => run("summary")}
                  disabled={busy === "summary"}
                >
                  {busy === "summary" ? "Working…" : "AI summary"}
                </button>

                <input
                  value={profileId}
                  onChange={(e) => setProfileId(e.target.value)}
                  placeholder="Profile ID (create on /profile)"
                  className="h-10 flex-1 rounded-2xl bg-black/40 px-4 text-[12px] outline-none ring-1 ring-white/10"
                />

                <button
                  className="pump rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-[12px] text-white/80"
                  onClick={() => run("match")}
                  disabled={!profileId || busy === "match"}
                >
                  {busy === "match" ? "Working…" : "AI match"}
                </button>

                <button
                  className="pump rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-[12px] text-white/80"
                  onClick={() => run("letter")}
                  disabled={!profileId || busy === "letter"}
                >
                  {busy === "letter" ? "Working…" : "Cover letter"}
                </button>
              </div>

              <div className="text-[12px] text-white/60">
                <a className="underline" href={job.sourceUrl} target="_blank" rel="noreferrer">
                  Open original
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-[11px] micro text-white/50">DESCRIPTION</div>
              <div
                className="mt-3 text-[13px] leading-6 text-white/75"
                dangerouslySetInnerHTML={{ __html: job.description }}
              />
            </div>
          </Reveal>

          {summary ? (
            <Reveal delay={280}>
              <pre className="mt-6 overflow-auto rounded-3xl border border-white/10 bg-black/40 p-5 text-[12px] text-white/70">
{JSON.stringify(summary, null, 2)}
              </pre>
            </Reveal>
          ) : null}

          {match ? (
            <Reveal delay={300}>
              <pre className="mt-3 overflow-auto rounded-3xl border border-white/10 bg-black/40 p-5 text-[12px] text-white/70">
{JSON.stringify(match, null, 2)}
              </pre>
            </Reveal>
          ) : null}

          {letter ? (
            <Reveal delay={320}>
              <pre className="mt-3 overflow-auto rounded-3xl border border-white/10 bg-black/40 p-5 text-[12px] text-white/70">
{JSON.stringify(letter, null, 2)}
              </pre>
            </Reveal>
          ) : null}

          <Reveal delay={340}>
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-[11px] micro text-white/50">REPORT</div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <button
                  className="pump rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-[12px] text-white/80"
                  onClick={async () => {
                    const reason = prompt("Reason (scam / spam / wrong info / other)") || "other";
                    const details = prompt("Details (optional)") || "";
                    const res = await fetch("/api/report", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ jobId: params.id, reason, details }),
                    });
                    setReportOut(await res.json());
                  }}
                >
                  Report this job
                </button>
                <Link href="/" className="text-[12px] text-white/70 hover:text-white">
                  Back
                </Link>
              </div>

              {reportOut ? (
                <pre className="mt-3 overflow-auto rounded-2xl border border-white/10 bg-black/40 p-4 text-[12px] text-white/70">
{JSON.stringify(reportOut, null, 2)}
                </pre>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
