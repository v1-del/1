import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { openai, TEXT_MODEL } from "@/lib/openai";

export async function POST(req: Request) {
  const { jobId } = await req.json();
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const prompt = {
    task: "Summarize as short bullets and extract key skills.",
    output: { bullets: ["..."], skills: ["..."] },
    job: { title: job.title, company: job.company, location: job.location, description: job.description },
  };

  const resp = await openai.responses.create({
    model: TEXT_MODEL,
    input: [
      { role: "system", content: "Return ONLY JSON with keys bullets(string[]) and skills(string[])." },
      { role: "user", content: JSON.stringify(prompt) },
    ],
  });

  try {
    return NextResponse.json(JSON.parse(resp.output_text || "{}"));
  } catch {
    return NextResponse.json({ error: "Bad AI output" }, { status: 500 });
  }
}
