import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";

const Schema = z.object({
  name: z.string().max(120).optional(),
  languages: z.string().max(200).optional(),
  skills: z.string().max(4000).optional(),
  goals: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const profile = await prisma.profile.create({ data: parsed.data });
  return NextResponse.json({ ok: true, profile });
}
