import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const status = url.searchParams.get("status") || "approved";
  const take = Math.min(50, Math.max(1, Number(url.searchParams.get("take") || 20)));
  const cursor = url.searchParams.get("cursor"); // Job.id

  const where: any = {
    status,
    OR: q
      ? [
          { title: { contains: q, mode: "insensitive" } },
          { company: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ]
      : undefined,
  };

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true,
      title: true,
      company: true,
      location: true,
      jobType: true,
      category: true,
      salary: true,
      source: true,
      sourceUrl: true,
      createdAt: true,
    },
  });

  const hasMore = jobs.length > take;
  const page = hasMore ? jobs.slice(0, take) : jobs;
  const nextCursor = hasMore ? page[page.length - 1]?.id : null;

  return NextResponse.json({ jobs: page, nextCursor });
}
