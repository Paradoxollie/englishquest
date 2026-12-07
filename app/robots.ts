import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "AhrefsBot",
          "SemrushBot",
          "MJ12bot",
          "DotBot",
          "PetalBot",
          "Bytespider",
          "CCBot",
        ],
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard/",
          "/home",
          "/profile",
          "/messages",
          "/teachers",
          "/leaderboard",
          "/examen/",
          "/auth/",
          "/direct/",
          "/rejoindre",
          "/activite-classe/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
