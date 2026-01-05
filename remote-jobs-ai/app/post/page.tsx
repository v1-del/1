"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import BrickField from "../components/BrickField";
import Reveal from "../components/Reveal";

declare global {
  interface Window {
    __turnstileToken?: string;
    turnstileCallback?: (token: string) => void;
  }
}

export default function PostJob() {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("Remote");
  const [applyUrl, setApplyUrl] = useState("");
  const [description, setDescription] = useState("");
  const [out, setOut] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  useEffect(() => {
    window.turnstileCallback = (token: string) => {
      window.__turnstileToken = token;
    };
  }, []);

  const submit = async () => {
    setBusy(true);
    setOut(null);

    const turnstileToken = window.__turnstileToken || "";
    const payload = { title, company, location, applyUrl, description, turnstileToken };

    const res = await fetch("/api/jobs/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setOut({ status: res.status, data: await res.json() });
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <section className="relative overflow-hidden">
        <BrickField density={72} />
        <div className="mx-auto max-w-3xl px-6 py-16">
          <Reveal>
            <div className="text-[11px] micro text-white/50">POST</div>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-2 text-3xl font-semibold">Submit a job</h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-2 text-[12px] leading-6 text-white/60">
              Screened by Turnstile + AI moderation + scam filter.
            </p>
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-8 grid gap-3 rounded-3xl border border-white/10 bg-white/5 p-5">
              <input className="h-11 rounded-2xl bg-black/40 px-4 text-sm outline-none ring-1 ring-white/10" placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <input className="h-11 rounded-2xl bg-black/40 px-4 text-sm outline-none ring-1 ring-white/10" placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
              <input className="h-11 rounded-2xl bg-black/40 px-4 text-sm outline-none ring-1 ring-white/10" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
              <input className="h-11 rounded-2xl bg-black/40 px-4 text-sm outline-none ring-1 ring-white/10" placeholder="Apply URL" value={applyUrl} onChange={(e) => setApplyUrl(e.target.value)} />
              <textarea className="min-h-[220px] rounded-2xl bg-black/40 p-4 text-sm outline-none ring-1 ring-white/10" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />

              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <div className="text-[11px] micro text-white/60">TURNSTILE</div>
                <div className="mt-2 text-[12px] text-white/60">
                  Set <code className="text-white">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code> in env.
                </div>

                <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />

                <div className="mt-3">
                  <div
                    className="cf-turnstile"
                    data-sitekey={SITE_KEY}
                    data-callback="turnstileCallback"
                  />
                </div>
              </div>

              <button
                onClick={submit}
                disabled={busy}
                className="pump h-11 rounded-2xl bg-white px-4 text-sm font-medium text-black disabled:opacity-60"
              >
                {busy ? "Submitting…" : "Submit"}
              </button>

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
