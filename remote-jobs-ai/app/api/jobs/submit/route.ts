import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { moderateAndFilterJobSubmission } from "@/lib/aiFilter";
import { embedText } from "@/lib/embed";
import { isSafeHttpUrl, sanitizeJobDescription, verifyTurnstile } from "@/lib/security";

const Schema = z.object({
  title: z.string().min(3).max(120),
  company: z.string().min(2).max(120),
  location: z.string().min(2).max(120).optional().default("Remote"),
  applyUrl: z.string().min(6).max(500).optional(),
  description: z.string().min(20).max(20000),
  turnstileToken: z.string().min(10),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const ok = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!ok) return NextResponse.json({ error: "Turnstile failed" }, { status: 400 });

  if (parsed.data.applyUrl && !isSafeHttpUrl(parsed.data.applyUrl)) {
    return NextResponse.json({ error: "Invalid apply URL" }, { status: 400 });
  }

  const sub = await prisma.submission.create({
    data: {
      payload: {
        title: parsed.data.title,
        company: parsed.data.company,
        location: parsed.data.location,
        applyUrl: parsed.data.applyUrl,
        description: parsed.data.description,
      },
      status: "pending",
    },
  });

  const verdict = await moderateAndFilterJobSubmission(sub.payload);

  await prisma.submission.update({
    where: { id: sub.id },
    data: { status: verdict.approved ? "approved" : "rejected", ai: verdict },
  });

  if (!verdict.approved || !verdict.normalized) {
    return NextResponse.json({ ok: false, submissionId: sub.id, verdict }, { status: 400 });
  }

  const n = verdict.normalized;

  if (n.applyUrl && !isSafeHttpUrl(n.applyUrl)) {
    return NextResponse.json(
      { ok: false, submissionId: sub.id, verdict: { ...verdict, reasons: [...verdict.reasons, "Unsafe applyUrl"] } },
      { status: 400 }
    );
  }

  const description = sanitizeJobDescription(n.description);

  const emb = await embedText(`${n.title}\n${n.company}\n${n.description}`);

  const job = await prisma.job.create({
    data: {
      source: "user",
      sourceUrl: n.applyUrl || `submission:${sub.id}`,
      title: n.title,
      company: n.company,
      location: n.location || "Remote",
      jobType: n.jobType,
      salary: n.salary,
      category: "User post",
      description,
      tags: n.tags || [],
      status: "approved",
      ai: verdict,
      embedding: emb,
    },
  });

  return NextResponse.json({ ok: true, job, submissionId: sub.id });
}
