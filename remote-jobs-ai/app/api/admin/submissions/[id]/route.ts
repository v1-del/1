import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { embedText } from "@/lib/embed";
import { sanitizeJobDescription } from "@/lib/security";

function adminOk(req: Request) {
  const token = req.headers.get("x-admin-token");
  return token && token === process.env.ADMIN_TOKEN;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!adminOk(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const action = body?.action as "approve" | "reject";

  const sub = await prisma.submission.findUnique({ where: { id: params.id } });
  if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (action === "reject") {
    await prisma.submission.update({ where: { id: sub.id }, data: { status: "rejected" } });
    return NextResponse.json({ ok: true });
  }

  const p: any = sub.payload || {};
  const title = String(p.title || "Untitled").slice(0, 120);
  const company = String(p.company || "Unknown").slice(0, 120);
  const location = String(p.location || "Remote").slice(0, 120);
  const applyUrl = String(p.applyUrl || `submission:${sub.id}`).slice(0, 500);
  const descriptionRaw = String(p.description || "").slice(0, 20000);

  const description = sanitizeJobDescription(descriptionRaw);
  const emb = await embedText(`${title}\n${company}\n${descriptionRaw}`);

  const job = await prisma.job.create({
    data: {
      source: "user",
      sourceUrl: applyUrl,
      title,
      company,
      location,
      category: "User post",
      description,
      status: "approved",
      embedding: emb,
      ai: { adminApproved: true, submissionId: sub.id },
      tags: [],
    },
  });

  await prisma.submission.update({ where: { id: sub.id }, data: { status: "approved" } });

  return NextResponse.json({ ok: true, job });
}
