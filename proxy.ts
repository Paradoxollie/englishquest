import type { NextFetchEvent, NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { REQUEST_PATH_HEADER } from "@/lib/navigation/safe-next";
import { forwardWithSupabaseSession } from "@/lib/supabase/refresh-session";
import { isAutomatedVisitor, isPrefetchRequest, recordSiteVisit } from "@/lib/traffic/site-visit";

function isLiveClassPath(pathname: string) {
  return pathname === "/rejoindre" || pathname.startsWith("/rejoindre/") || pathname.startsWith("/activite-classe/")
    || pathname.startsWith("/direct/") || pathname.startsWith("/teachers/classe/");
}

function isLearningReportPath(pathname: string) {
  return pathname === "/profile/suivi" || pathname === "/dashboard/suivi" || pathname.startsWith("/dashboard/suivi/");
}

function visitReferrer(request: NextRequest) {
  const referrer = request.headers.get("referer");
  if (!referrer) return "";
  try {
    const source = new URL(referrer, request.url);
    if (source.origin !== request.nextUrl.origin) return referrer;
    const next = source.pathname.startsWith("/auth/") ? source.searchParams.get("next") : null;
    const pages = next ? [source, new URL(next, source)] : [source];
    return pages.some((page) => page.origin === source.origin && (
      isLiveClassPath(page.pathname) || isLearningReportPath(page.pathname)
    )) ? "" : referrer;
  } catch { return ""; }
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const pathname = request.nextUrl.pathname;
  const gameFrame = pathname.match(/^\/essais\/(word-run|brewmaster)(\/index\.html|\/)?$/);
  if (gameFrame) {
    if (gameFrame[2] !== "/index.html" || request.nextUrl.searchParams.get("embed") !== "1") {
      return NextResponse.redirect(new URL(`/play/${gameFrame[1]}`, request.url));
    }
    return NextResponse.next();
  }

  function forwardPage() {
    const path = request.nextUrl.clone();
    path.searchParams.delete("_rsc");
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(REQUEST_PATH_HEADER, path.pathname + path.search);
    return request.method === "GET"
      ? forwardWithSupabaseSession(request, requestHeaders, pathname === "/" ? { redirectHomeIfAuthenticated: true } : undefined)
      : NextResponse.next({ request: { headers: requestHeaders } });
  }

  const authNext = pathname.startsWith("/auth/") ? request.nextUrl.searchParams.get("next") : null;
  if (isLearningReportPath(pathname) || (authNext && isLearningReportPath(authNext.split("?")[0]))) {
    const response = await forwardPage();
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  if (isLiveClassPath(pathname) || request.cookies.has("eq-class-guest") ||
      (authNext && /^\/(?:rejoindre|direct)(?:[/?]|$)/.test(authNext))) {
    const response = await forwardPage();
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  }
  if (request.method !== "GET") return forwardPage();

  // Les essais locaux, les aperçus, les robots et les préchargements ne comptent pas comme des visites.
  if (
    process.env.VERCEL_ENV === "preview"
    || ["localhost", "127.0.0.1", "[::1]"].includes(request.nextUrl.hostname)
    || isPrefetchRequest(request.headers)
    || isAutomatedVisitor(request.headers.get("user-agent"))
  ) {
    return forwardPage();
  }

  const response = await forwardPage();
  if (response.status >= 300 && response.status < 400) {
    return response;
  }

  event.waitUntil(recordSiteVisit(request.headers, pathname, visitReferrer(request) || null).catch((error: unknown) => {
    console.error("Site visit could not be recorded:", error instanceof Error ? error.message : "unknown");
  }));

  return response;
}

export const config = {
  matcher: [
    "/essais/word-run",
    "/essais/word-run/index.html",
    "/essais/brewmaster",
    "/essais/brewmaster/index.html",
    {
      source: "/((?!api|_next|favicon\\.ico|audio/|art/|game-ui/|data/|inkbound-arena/|essais/word-run/|essais/brewmaster/|essais/mind-the-track/|essais/beat-and-speak/|essais/word-survivor/|(?:sitemap\\.xml|ads\\.txt|robots\\.txt)$|.*\\.(?:ico|png|jpg|jpeg|svg|gif|webp|avif|css|js|mjs|map|json|woff|woff2|ttf|eot|txt|xml|pdf|mp3|wav|ogg|m4a|glb|gltf|wasm)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "next-router-segment-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
