import Image from "next/image";
import Link from "next/link";
import { GamePoster } from "@/components/play/game-poster";
import type { GameConfig } from "@/lib/games/config";
import { catalogueQuery, type CatalogueFilter } from "@/lib/games/catalogue-skills";
import { getGamePresentation } from "@/lib/games/presentation";

type GameCardProps = {
  game: Pick<GameConfig, "slug" | "name">;
  catalogue?: { filter: CatalogueFilter; label: string; instruction?: string };
  /** Carte compacte (sans image), pour les listes denses. */
  compact?: boolean;
  /** Texte de mission affiché sous le titre, par exemple un objectif de score. */
  missionLabel?: string | null;
  /** Met la carte en avant (bordure or). */
  highlighted?: boolean;
  /** Visuel 3:2 déjà vérifié côté serveur ; null = fond en dégradé. */
  artSrc?: string | null;
  /** Priorité d'affichage sur les premières cartes visibles. */
  priority?: boolean;
  /** Record personnel formaté pour ce jeu, s'il existe. */
  personalBestLabel?: string | null;
};

export function GameCard({
  game,
  catalogue,
  compact = false,
  missionLabel = null,
  highlighted = false,
  artSrc = null,
  priority = false,
  personalBestLabel = null,
}: GameCardProps) {
  const presentation = getGamePresentation(game);
  const href = `/play/${game.slug}${catalogue ? catalogueQuery(catalogue.filter) : ""}`;
  const skill = catalogue?.label ?? presentation.skill;
  const hook = catalogue?.instruction ?? presentation.hook;

  if (compact) {
    return (
      <Link
        href={href}
        className={`eq-card eq-card-link grid gap-3 p-4 ${highlighted ? "border-[var(--pro-gold-edge)] ring-2 ring-[var(--pro-gold-fill)]" : ""}`}
        aria-label={`${game.name} : ${presentation.hook}`}
      >
        <div className="min-w-0">
          <h3 className="eq-h3">{game.name}</h3>
          <p className="text-xs font-bold text-[var(--muted)]">
            {presentation.skill} · {presentation.duration}
          </p>
        </div>
        <p className="text-sm text-[var(--muted)]">{presentation.hook}</p>
        {missionLabel ? <p className="eq-chip eq-chip-gold w-fit">{missionLabel}</p> : null}
      </Link>
    );
  }

  return (
    <Link
      id={catalogue ? `jeu-${game.slug}` : undefined}
      prefetch={catalogue ? false : undefined}
      href={href}
      className={`eq-game-card eq-card-link ${highlighted ? "is-highlighted" : ""}`}
      aria-label={catalogue ? `${game.name}. ${skill}. ${hook}` : `${game.name} : ${hook}`}
    >
      <GamePoster priority={priority || !artSrc}>
        {artSrc ? (
          <Image
            src={artSrc}
            alt=""
            fill
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 1200px) 280px, (min-width: 960px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="eq-game-poster-fallback" aria-hidden="true" />
        )}
      </GamePoster>
      <div className="eq-game-card-body">
        <span className="eq-game-skill">{skill}</span>
        <h3 className="eq-h3">{game.name}</h3>
        <p className="eq-game-card-hook text-sm text-[var(--muted)]">{hook}</p>
        {missionLabel ? <p className="eq-chip eq-chip-gold w-fit">{missionLabel}</p> : null}
        {personalBestLabel ? (
          <p className="eq-chip eq-chip-cyan w-fit">Record : {personalBestLabel}</p>
        ) : null}
        <span className="eq-game-card-meta">
          <span>{presentation.duration}</span>
          <span className="eq-game-card-play">Jouer →</span>
        </span>
      </div>
    </Link>
  );
}
