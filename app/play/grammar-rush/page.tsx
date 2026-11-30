import { gameMetadata } from "@/lib/site/metadata";
import { GameBoard } from "@/components/play/game-board";
import { GameShell } from "@/components/play/game-shell";
import { chapters, getChapterForCourse } from "@/lib/courses/chapters";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getCachedUserCourseRoadmap } from "@/lib/courses/roadmap-cache";
import { lessons } from "@/lib/courses/lessons";
import { getGameBySlug } from "@/lib/games/config";
import { buildRushQueue } from "@/lib/games/grammar-rush-server";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { GrammarRushGame } from "./grammar-rush-game";
import Link from "next/link";

const SLUG = "grammar-rush";

export const metadata = gameMetadata(
  SLUG,
  "Quiz de grammaire anglaise · Grammar Rush",
  "Révise la grammaire des cours en répondant aux questions avant la fin du chrono. Enchaîne les bonnes réponses pour améliorer ton score.",
);

export const dynamic = "force-dynamic";
const GUEST_MAX_CHAPTER = 2;

export default async function GrammarRushPage({
  searchParams,
}: {
  searchParams: Promise<{ cours?: string; chapitre?: string }>;
}) {
  const params = await searchParams;
  const game = getGameBySlug(SLUG);
  if (!game) {
    return null;
  }

  const user = await getServerUser();
  const userId = user?.id ?? null;
  const mission = await getMissionForGame(userId, SLUG);

  // Niveau des questions : jusqu'au chapitre en cours (au moins le 1er), tout pour un invité limité au 2e.
  let maxChapter = GUEST_MAX_CHAPTER;
  // L'étoile d'entraînement (?cours=N) ne s'active que lorsque l'élève lance un entraînement sur ce cours.
  let practiceCourseId: number | null = null;
  let queueCourseId: number | null = mission?.courseId ?? null;
  const requestedCourse = Number(params.cours);
  const wantsCourse = Number.isInteger(requestedCourse) && Boolean(lessons[requestedCourse]);
  if (userId) {
    const roadmap = await getCachedUserCourseRoadmap(userId);
    const current = roadmap.currentCourse ?? roadmap.recommendedCourse;
    maxChapter = current ? getChapterForCourse(current.courseId).id : chapters.length;
    // Entraînement ciblé (?cours=N) : seulement sur un cours déjà ouvert pour ce joueur.
    const requested = wantsCourse ? roadmap.entries.find((entry) => entry.courseId === requestedCourse) : null;
    if (requested && requested.status !== "locked") {
      practiceCourseId = requestedCourse;
      queueCourseId = requestedCourse;
      maxChapter = Math.max(maxChapter, getChapterForCourse(requestedCourse).id);
    }
  } else if (wantsCourse) {
    // Les cours sont publics : un invité peut s'entraîner sur celui qu'il vient de lire.
    practiceCourseId = requestedCourse;
    queueCourseId = requestedCourse;
    maxChapter = Math.max(maxChapter, getChapterForCourse(requestedCourse).id);
  }
  const firstChapter = queueCourseId ? getChapterForCourse(queueCourseId).id : 1;
  const lastChapter = Math.max(firstChapter, maxChapter);
  const requestedChapter = Number(params.chapitre);
  const selectedChapter = Number.isInteger(requestedChapter) && requestedChapter >= firstChapter && requestedChapter <= lastChapter
    ? requestedChapter : lastChapter;
  const chapterChoices = chapters.filter(chapter => chapter.id >= firstChapter && chapter.id <= lastChapter)
    .map(({ id, level, name }) => ({ id, label: level + " · " + name }));
  const queue = buildRushQueue({ maxChapter: selectedChapter, focusCourseId: queueCourseId });
  const focusTitle = queueCourseId ? lessons[queueCourseId]?.title ?? null : null;
  const scope = selectedChapter === 1 ? "chapitre 1" : `chapitres 1 à ${selectedChapter}`;
  const levelLabel = focusTitle ? `${scope}, avec une question sur trois sur « ${focusTitle} »` : scope;

  return (
    <GameShell
      game={game}
      mission={mission}
      isLoggedIn={Boolean(user)}
      aside={<GameBoard slug={SLUG} userId={userId} buckets={[{ key: "all", label: "Tous" }]} />}
    >
      {practiceCourseId && <Link className="eq-text-link" href={`/cours/${practiceCourseId}#entrainement`}>← Reprendre le cours {practiceCourseId}</Link>}
      <GrammarRushGame
        queue={queue}
        bankChapter={selectedChapter}
        chapterChoices={chapterChoices}
        queueFocusCourseId={queueCourseId}
        isLoggedIn={Boolean(user)}
        missionTarget={mission && mission.quizPassed && !mission.alreadyReached ? mission.scoreTarget : null}
        levelLabel={levelLabel}
        focusCourseId={practiceCourseId}
      />
    </GameShell>
  );
}
