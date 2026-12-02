import type { NextConfig } from "next";

const STATIC_MEDIA_CACHE = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
    localPatterns: [
      { pathname: "**", search: "" },
      { pathname: "/art/personnages/*-silhouette.webp", search: "?v=2" },
      { pathname: "/art/personnages/ollie-visage.webp", search: "?v=2" },
    ],
    // Garde les miniatures optimisées 31 jours sur le CDN Vercel (limite gratuite : 5 000 transformations/mois).
    minimumCacheTTL: 2678400,
  },
  outputFileTracingIncludes: {
    "/play/mind-the-track": ["./public/essais/mind-the-track/art/cover.webp"],
    "/play/hero-surge": ["./public/art/bd/hero-surge.webp"],
  },
  outputFileTracingExcludes: {
    "/*": ["./public/audio/**/*.mp3", "./media/voice-packs/**", "./media/soundcaster-voices/**", "./media/mind-the-track-voices/**", "./media/hero-surge-voices/**", "./public/essais/word-survivor/audio/**", "./prototypes/mind-the-track/audio/**", "./public/essais/mind-the-track/audio/**", "./prototypes/beat-and-speak/audio/**", "./public/essais/beat-and-speak/audio/**"],
    "/play/hero-surge": ["./public/!(art)/**", "./public/art/!(bd)/**", "./public/art/bd/!(hero-surge.webp)"],
    "/play/mind-the-track": ["./public/!(essais)/**", "./public/essais/!(mind-the-track)/**", "./public/essais/mind-the-track/art/!(cover.webp)"],
    "/play/soundcaster": ["./prototypes/beat-and-speak/art/**", "./prototypes/beat-and-speak/studio-sfx/**", "./public/**"],
    "/play/brewmaster": ["./prototypes/brewmaster/art/**", "./public/**"],
    "/play/word-run": ["./prototypes/word-run/art/**", "./public/**"],
  },
  async redirects() {
    return [{ source: "/boutique", destination: "/recompenses", permanent: true }];
  },
  async headers() {
    return [
      { source: "/art/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/audio/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/essais/word-survivor/audio/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/essais/mind-the-track/audio/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/game-ui/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/inkbound-arena/art/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
      { source: "/essais/:game/art/:path*", headers: [{ key: "Cache-Control", value: STATIC_MEDIA_CACHE }] },
    ];
  },
};

export default nextConfig;
