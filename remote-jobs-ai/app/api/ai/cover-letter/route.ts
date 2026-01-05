import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { openai, TEXT_MODEL } from "@/lib/openai";

export async function POST(req: Request) {
  const { jobId, profileId } = await req.json();

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  const profile = await prisma.profile.findUnique({ where: { id: profileId } });

  if (!job || !profile) return NextResponse.json({ error: "Missing job/profile" }, { status: 400 });

  const input = {
    job: { title: job.title, company: job.company, location: job.location, description: job.description, sourceUrl: job.sourceUrl },
    candidate: { name: profile.name, languages: profile.languages, skills: profile.skills, goals: profile.goals },
    output_format: { cover_letter: "180-240 words", outreach_message: "2-4 sentences" },
  };

  const resp = await openai.responses.create({
    model: TEXT_MODEL,
    input: [
      { role: "system", content: "Return ONLY JSON with keys cover_letter and outreach_message." },
      { role: "user", content: JSON.stringify(input) },
    ],
  });

  try {
    return NextResponse.json(JSON.parse(resp.output_text || "{}"));
  } catch {
    return NextResponse.json({ error: "Bad AI output" }, { status: 500 });
  }
}
