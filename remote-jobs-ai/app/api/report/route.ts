import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";

const Schema = z.object({
  jobId: z.string().min(5),
  reason: z.string().min(3).max(120),
  details: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const exists = await prisma.job.findUnique({ where: { id: parsed.data.jobId } });
  if (!exists) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  const report = await prisma.report.create({ data: parsed.data });
  return NextResponse.json({ ok: true, report });
}
