import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { embedText, cosine } from "@/lib/embed";

export async function POST(req: Request) {
  const { jobId, profileId } = await req.json();

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  const profile = await prisma.profile.findUnique({ where: { id: profileId } });

  if (!job || !profile) return NextResponse.json({ error: "Missing job/profile" }, { status: 400 });

  const jobEmb = (job.embedding as any) as number[] | null;
  let profEmb = (profile.embedding as any) as number[] | null;

  if (!profEmb) {
    const text = `${profile.skills || ""}\n${profile.languages || ""}\n${profile.goals || ""}`;
    profEmb = await embedText(text);
    await prisma.profile.update({ where: { id: profile.id }, data: { embedding: profEmb } });
  }

  if (!jobEmb || !profEmb) return NextResponse.json({ score: 0, percent: 0 });

  const score = cosine(jobEmb, profEmb);
  const percent = Math.max(0, Math.min(100, Math.round((score + 1) * 50)));

  return NextResponse.json({ score, percent });
}
