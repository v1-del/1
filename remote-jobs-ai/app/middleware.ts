import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/ratelimit";

export const config = {
  matcher: ["/api/:path*"],
};

export async function middleware(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const path = req.nextUrl.pathname;

  const key = `${ip}:${path}`;
  const limit =
    path.startsWith("/api/ai/") ? 20 :
    path.startsWith("/api/jobs/submit") ? 10 :
    60;

  const rl = await rateLimit(key, limit, "60 s");
  if (!rl.ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  return NextResponse.next();
}
