import { courseNumberForDisplay } from "@/lib/courses/number";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { GameConfig } from "@/lib/games/config";
import { getGamePresentation } from "@/lib/games/presentation";
import { resolveArt } from "@/lib/art-server";
import type { GameMissionInfo } from "@/lib/courses/mission-for-game";
import { LaunchDialog } from "./launch-dialog";
import { CatalogueReturnLink } from "./catalogue-return-link";
import "../../public/game-ui/launch.css";

type GameShellProps = {
  game: GameConfig;
  mission: GameMissionInfo | null;
  isLoggedIn: boolean;
  children: ReactNode;
};

export function GameShell({ game, mission, isLoggedIn, children }: GameShellProps) {
  const presentation = getGamePresentation(game);
  const art = resolveArt(presentation.artworkSrc);

  const guestNote = !isLoggedIn ? (
    <p className="launch-guest">
      En solo sans compte, ton score reste sur l’écran de fin. Pour retrouver tes scores et tes récompenses, tu peux{" "}
      <Link prefetch={false} href="/auth/signup" className="eq-text-link">créer un compte</Link>.
    </p>
  ) : null;

  return (
    <div className="eq-game" data-game={game.slug} style={{ ["--game-accent" as string]: presentation.primary }}>
      <header className="eq-game-head">
        <div className="eq-container eq-game-head-body">
          <div className="launch-page-tools">
            <CatalogueReturnLink className="eq-game-back">Tous les jeux</CatalogueReturnLink>
            {mission && (
              <LaunchDialog label={`Suivi de la mission ${courseNumberForDisplay(mission.courseId)}`} title={`Mission ${courseNumberForDisplay(mission.courseId)}`}>
                <p><b>{mission.courseTitle}</b></p>
                <p>
                  {mission.quizPassed ? "Quiz réussi." : `Lis le cours et réussis son quiz à 80 % pour gagner ${mission.rewardXp} XP et ${mission.rewardGold} pièces d’or.`}
                  {mission.alreadyReached ? " Ton objectif de jeu est atteint." : null}
                </p>
                <Link prefetch={false} href={`/cours/${mission.courseId}`} className="eq-text-link">Ouvrir le cours</Link>
              </LaunchDialog>
            )}
          </div>
          <div className="eq-game-title-row launch-cover">
            <div className="launch-cover-copy">
              <h1 className="eq-game-title">{game.name}</h1>
              <p className="eq-game-sub">
                <b>{presentation.skill}</b>
                {" "}<span>· {presentation.duration}</span>
              </p>
            </div>
            {art ? (
              <div className="eq-game-head-vignette" aria-hidden="true">
                <Image src={art} alt="" fill sizes="(max-width: 640px) 35vw, (max-width: 1180px) 43vw, 490px" priority className="object-cover" />
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="eq-container eq-game-grid">
        <div className="eq-game-main">{children}{guestNote}</div>
      </div>
    </div>
  );
}
