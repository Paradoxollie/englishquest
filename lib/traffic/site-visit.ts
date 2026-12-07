import "server-only";
import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const AUTO_VISITOR = /bot|crawler|spider|scraper|slurp|ia_archiver|facebookexternalhit|embedly|quora|pinterest|whatsapp|flipboard|skypeuripreview|nuzzel|bitrix|xing-contenttabreceiver|google-inspectiontool|bingpreview|headlesschrome|playwright|puppeteer|lighthouse|anthropic-ai|meta-externalagent|bytespider|yandex|curl\/|wget\/|python-requests|python-urllib|go-http-client|node-fetch|axios\/|vercel-screenshot|uptime|pingdom|datadog|check_http/i;
let client: ReturnType<typeof createSupabaseAdminClient> | undefined;

export function isAutomatedVisitor(userAgent: string | null | undefined) {
  return Boolean(userAgent && AUTO_VISITOR.test(userAgent));
}

function referrerOrigin(referrer: string | null) {
  if (!referrer) return null;
  try {
    const source = new URL(referrer);
    return source.protocol === "https:" || source.protocol === "http:" ? source.origin : null;
  } catch {
    return null;
  }
}

export function isPrefetchRequest(headers: Headers) {
  const purpose = `${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""} ${headers.get("x-purpose") ?? ""}`;
  return Boolean(
    headers.get("next-router-prefetch")
    || headers.get("next-router-segment-prefetch")
    || headers.get("x-middleware-prefetch") === "1"
    || /prefetch/i.test(purpose)
  );
}

export async function recordSiteVisit(headers: Headers, pathname: string, referrer: string | null) {
  const userAgent = headers.get("user-agent") || null;
  if (isAutomatedVisitor(userAgent)) return "bot";

  if (isPrefetchRequest(headers)) {
    return "prefetch";
  }

  const forwarded = headers.get("x-forwarded-for") || headers.get("x-vercel-forwarded-for");
  const ip = forwarded ? forwarded.split(",", 1)[0].trim() : headers.get("x-real-ip");
  if (!ip || ip === "unknown" || ip.startsWith("127.") || ip.startsWith("::1")) return "invalid-ip";

  const salt = process.env.VISITOR_HASH_SALT || "englishquest-salt-2024";
  const visitorHash = createHash("sha256").update(ip + salt).digest("hex").slice(0, 32);
  client ??= createSupabaseAdminClient();
  const { data, error } = await client.rpc("record_site_visit", {
    p_visitor_hash: visitorHash,
    p_path: pathname.split(/[?#]/, 1)[0].slice(0, 400),
    p_user_agent: userAgent,
    p_referrer: referrerOrigin(referrer),
  }).abortSignal(AbortSignal.timeout(2_500));

  if (error) throw new Error(error.code || "visit_write_failed");
  return data ? "recorded" : "duplicate";
}
