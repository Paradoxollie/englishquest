import { NextResponse } from "next/server";
import { loadWordRunRoster } from "@/lib/games/word-run-score-roster";
import { getServerUser } from "@/lib/supabase/auth-cache";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };

export async function GET() {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ member: false }, { headers });
  try {
    const characters = await loadWordRunRoster(user.id);
    return NextResponse.json({ member: true, characters }, { headers });
  } catch {
    return NextResponse.json({ unavailable: true }, { status: 503, headers });
  }
}
