import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

function adminOk(req: Request) {
  const token = req.headers.get("x-admin-token");
  return token && token === process.env.ADMIN_TOKEN;
}

export async function GET(req: Request) {
  if (!adminOk(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subs = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ submissions: subs });
}
