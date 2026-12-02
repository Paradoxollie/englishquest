"use client";

import { useSearchParams } from "next/navigation";
import type { MouseEvent } from "react";
import { GameCard } from "@/components/play/game-card";
import type { GameConfig } from "@/lib/games/config";
import { catalogueSkills, readCatalogueFilter, type CatalogueActivity, type CatalogueFilter, type CatalogueSkill } from "@/lib/games/catalogue-skills";
import styles from "./game-catalogue.module.css";

type CatalogueEntry = Pick<GameConfig, "slug" | "name" | "skills"> & {
  artSrc: string | null;
  personalBestLabel: string | null;
};

const filters: CatalogueFilter[] = ["tous", ...Object.keys(catalogueSkills) as CatalogueSkill[]];

function activityLabel(activity: CatalogueActivity) {
  return activity.optionalAudio ? "Écoute en option" : catalogueSkills[activity.skill].card;
}

function chooseFilter(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const href = event.currentTarget.href;
  if (href !== window.location.href) window.history.pushState(null, "", href);
}

export function GameCatalogue({ entries, missionSlug, missionLabel }: {
  entries: CatalogueEntry[];
  missionSlug: string | null;
  missionLabel: string | null;
}) {
  const params = useSearchParams();
  const active = readCatalogueFilter(params.get("competence"));
  const visible = entries.map(game => ({
    game,
    activity: game.skills.find(item => item.skill === active),
  })).filter(item => active === "tous" || item.activity);
  if (active === "comprehension-orale") {
    // Garder l'ordre du jour dans chaque groupe, avec les épreuves d'écoute en tête.
    visible.sort((a, b) => Number(!!a.activity?.optionalAudio) - Number(!!b.activity?.optionalAudio));
  }

  function filterHref(filter: CatalogueFilter) {
    const next = new URLSearchParams(params.toString());
    if (filter === "tous") next.delete("competence");
    else next.set("competence", filter);
    const query = next.toString();
    return query ? `/play?${query}` : "/play";
  }

  return (
    <section className={`eq-container ${styles.catalogue}`} aria-labelledby="catalogue-title">
      <div className={styles.heading}>
        <h2 className="eq-h2" id="catalogue-title">Trouver un jeu</h2>
        <p role="status" aria-atomic="true">{visible.length} {visible.length === 1 ? "jeu" : "jeux"}</p>
      </div>
      <nav className={styles.filters} aria-label="Filtrer les jeux par compétence">
        {filters.map(filter => {
          const label = filter === "tous" ? "Tous les jeux" : catalogueSkills[filter].label;
          const short = filter === "tous" ? label : catalogueSkills[filter].short;
          const selected = active === filter;
          return (
            <a key={filter} href={filterHref(filter)} onClick={chooseFilter}
              aria-current={selected ? "true" : undefined} aria-controls="jeux-affiches" aria-label={label}>
              <span>
                <span className={styles.fullLabel}>{label}</span>
                <span className={styles.shortLabel}>{short}</span>
                {selected && <span aria-hidden="true" className={styles.check}>✓</span>}
              </span>
            </a>
          );
        })}
      </nav>
      <div id="jeux-affiches" className="eq-games-grid">
        {visible.map(({ game, activity }, index) => (
          <GameCard key={game.slug} game={game} catalogue={{
            filter: active,
            label: activity ? activityLabel(activity) : game.skills.map(activityLabel).join(" · "),
            instruction: activity?.instruction,
          }}
            artSrc={game.artSrc} personalBestLabel={game.personalBestLabel}
            highlighted={game.slug === missionSlug} missionLabel={game.slug === missionSlug ? missionLabel : null}
            priority={index === 0 && !missionSlug} />
        ))}
      </div>
    </section>
  );
}
