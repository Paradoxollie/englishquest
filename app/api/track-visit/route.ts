import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { recordSiteVisit } from "@/lib/traffic/site-visit";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const path = typeof body?.path === "string" ? body.path.split(/[?#]/, 1)[0].slice(0, 400) : "/";
    if (request.cookies.has("eq-class-guest") || /^\/(?:rejoindre|direct|activite-classe|teachers\/classe)(?:\/|$)/.test(path)) {
      return NextResponse.json({ success: true, skipped: "class" });
    }

    const referrer = request.headers.get("referer") || (typeof body?.referrer === "string" ? body.referrer : null);
    const outcome = await recordSiteVisit(request.headers, path, referrer);
    return NextResponse.json(outcome === "recorded" ? { success: true } : { success: true, skipped: outcome });
  } catch (error) {
    console.error("Site visit could not be recorded:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// Preserve the existing diagnostic endpoint while page requests record the visit directly.
export async function GET(request: NextRequest) {
  return POST(request);
}
