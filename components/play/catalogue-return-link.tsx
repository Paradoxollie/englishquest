"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { catalogueQuery, readCatalogueFilter } from "@/lib/games/catalogue-skills";
import { getGameBySlug } from "@/lib/games/config";
import type { ReactNode } from "react";

export function CatalogueReturnLink({ className, children }: { className: string; children: ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const slug = pathname.match(/^\/play\/([^/]+)\/?$/)?.[1];
  const game = slug ? getGameBySlug(slug) : undefined;
  const requested = readCatalogueFilter(params.get("competence"));
  const filter = game?.skills.some(activity => activity.skill === requested) ? requested : "tous";
  const href = game ? `/play${catalogueQuery(filter)}#jeu-${game.slug}` : "/play";
  return <Link href={href} prefetch={false} className={className}>{filter === "tous" ? children : "Retour au catalogue"}</Link>;
}
