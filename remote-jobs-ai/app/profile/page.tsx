"use client";

import { useState } from "react";
import Link from "next/link";
import BrickField from "../components/BrickField";
import Reveal from "../components/Reveal";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [languages, setLanguages] = useState("French, English, Russian");
  const [skills, setSkills] = useState("AI tools, content analysis, research, project coordination");
  const [goals, setGoals] = useState("Remote part-time role");
  const [out, setOut] = useState<any>(null);

  const save = async () => {
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, languages, skills, goals }),
    });
    setOut(await res.json());
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <section className="relative overflow-hidden">
        <BrickField density={64} />
        <div className="mx-auto max-w-3xl px-6 py-16">
          <Reveal>
            <div className="text-[11px] micro text-white/50">PROFILE</div>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-2 text-3xl font-semibold">Create a profile</h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-2 text-[12px] leading-6 text-white/60">
              Copy your Profile ID and use it on a job page.
            </p>
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-8 grid gap-3 rounded-3xl border border-white/10 bg-white/5 p-5">
              <input className="h-11 rounded-2xl bg-black/40 px-4 text-sm outline-none ring-1 ring-white/10" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="h-11 rounded-2xl bg-black/40 px-4 text-sm outline-none ring-1 ring-white/10" placeholder="Languages" value={languages} onChange={(e) => setLanguages(e.target.value)} />
              <textarea className="min-h-[140px] rounded-2xl bg-black/40 p-4 text-sm outline-none ring-1 ring-white/10" placeholder="Skills" value={skills} onChange={(e) => setSkills(e.target.value)} />
              <textarea className="min-h-[110px] rounded-2xl bg-black/40 p-4 text-sm outline-none ring-1 ring-white/10" placeholder="Goals" value={goals} onChange={(e) => setGoals(e.target.value)} />

              <button onClick={save} className="pump h-11 rounded-2xl bg-white px-4 text-sm font-medium text-black">Save</button>
              <Link href="/" className="text-[12px] text-white/70 hover:text-white">Back</Link>

              {out ? (
                <pre className="overflow-auto rounded-2xl border border-white/10 bg-black/40 p-4 text-[12px] text-white/70">
{JSON.stringify(out, null, 2)}
                </pre>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
