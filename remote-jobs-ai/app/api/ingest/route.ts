import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { fetchRemotiveJobs } from "@/lib/sources/remotive";
import { embedText } from "@/lib/embed";
import { sanitizeJobDescription } from "@/lib/security";

export async function POST(req: Request) {
  const token = req.headers.get("x-ingest-token");
  if (!token || token !== process.env.INGEST_TOKEN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (process.env.REMOTIVE_ENABLED !== "true") {
    return NextResponse.json({ ok: false, message: "Remotive disabled" }, { status: 400 });
  }

  const jobs = await fetchRemotiveJobs();
  let created = 0;
  let updated = 0;

  for (const j of jobs) {
    const sourceUrl = j.url;

    const description = sanitizeJobDescription(j.description);
    const base = {
      source: "remotive",
      sourceUrl,
      title: j.title,
      company: j.company_name,
      location: j.candidate_required_location || "Remote",
      jobType: j.job_type,
      category: j.category,
      salary: j.salary || undefined,
      description,
      tags: j.tags || [],
      status: "approved",
      ai: { attribution: "Remotive" },
    };

    const existing = await prisma.job.findUnique({
      where: { source_sourceUrl: { source: "remotive", sourceUrl } },
    });

    if (existing) {
      await prisma.job.update({ where: { id: existing.id }, data: base });
      updated++;
      continue;
    }

    const emb = await embedText(`${j.title}\n${j.company_name}\n${j.description}`);
    await prisma.job.create({ data: { ...base, embedding: emb } });
    created++;
  }

  return NextResponse.json({ ok: true, created, updated });
}
