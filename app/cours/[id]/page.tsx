import { courseNumberForDisplay } from "@/lib/courses/number";
import { getGuestRoadmap } from "@/lib/courses/guest-progress-server";
import { createHash } from "node:crypto";
import schoolNews from "@/lib/courses/school-news.json";
import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonPractice } from "@/components/courses/lesson-practice";
import { LessonListening } from "@/components/courses/lesson-listening";
import { LessonVideoPlayer } from "@/components/courses/lesson-video-player";
import { lessonVideos } from "@/lib/courses/lesson-videos";
import { getCoursePracticeHref } from "@/lib/courses/practice";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  LessonLayout,
  LessonSection,
  createLessonSectionId,
} from "@/components/courses/lesson-layout";
import { CourseMissionProvider } from "@/components/courses/course-mission-provider";
import { CourseTableOfContents } from "@/components/courses/course-table-of-contents";
import { MissionBar } from "@/components/courses/mission-bar";
import { adjacentCourseId, getCourseById, getPalierForCourse, paliers } from "@/lib/courses/data";
import { lessons } from "@/lib/courses/lessons";
import { getCourseMissionPlan } from "@/lib/courses/campaign";
import { getResolvedCourseMissionPlan } from "@/lib/courses/campaign-server";
import { getUserCourseMissionState } from "@/lib/courses/mission-state";
import { getChapterForCourse } from "@/lib/courses/chapters";
import { publicPageMetadata } from "@/lib/site/metadata";
import { getCourseMetadata } from "@/lib/courses/metadata";
import { getCachedUserCourseRoadmap } from "@/lib/courses/roadmap-cache";
import { getUserCoursePractice } from "@/lib/courses/practice-server";
import { getCourseExtraExercises } from "@/lib/courses/exercises-server";
import { lessonPrompts } from "@/lib/courses/lesson-prompts";
import { getServerUser } from "@/lib/supabase/auth-cache";

interface CoursePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";
export const dynamicParams = false;
export const revalidate = 0;
export const fetchCache = "force-no-store";

export function generateStaticParams() {
  return paliers.flatMap((palier) =>
    palier.courses.map((course) => ({
      id: String(course.id),
    }))
  );
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { id } = await params;
  const courseId = Number.parseInt(id, 10);
  const course = getCourseById(courseId);
  if (!course) {
    notFound();
  }

  const chapter = getChapterForCourse(course.id);
  const videos = lessonVideos[course.id];
  return publicPageMetadata({
    path: `/cours/${course.id}`,
    title: course.publicTitle ?? lessons[course.id]?.title ?? course.title,
    description: `${getCourseMetadata(course.id).summary} Entraîne-toi avec les exercices et le quiz.`,
    image: videos?.lesson.poster ?? chapter.artSrc,
    imageAlt: videos ? `Cours en vidéo · ${course.publicTitle ?? course.title}` : `Illustration du chapitre « ${chapter.name} » d’English Quest.`,
  });
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { id } = await params;
  const courseId = Number.parseInt(id, 10);
  const lesson = lessons[courseId];
  const course = getCourseById(courseId);

  if (!course) {
    notFound();
  }

  const user = await getServerUser();
  const roadmap = user ? await getCachedUserCourseRoadmap(user.id) : await getGuestRoadmap();
  const roadmapEntry = roadmap.entries.find((entry) => entry.courseId === courseId) ?? null;
  const previousId = adjacentCourseId(courseId, -1);
  const nextEntry = roadmap.entries.find((entry) => entry.courseId === adjacentCourseId(courseId, 1)) ?? null;
  const palier = getPalierForCourse(courseId);
  const chapter = getChapterForCourse(courseId);

  const [missionState, missionPlan, practice] = await Promise.all([
    user && roadmapEntry ? getUserCourseMissionState(user.id, roadmapEntry) : Promise.resolve(null),
    roadmapEntry ? getResolvedCourseMissionPlan(roadmapEntry) : Promise.resolve(null),
    user ? getUserCoursePractice(user.id) : Promise.resolve(new Map<number, number>()),
  ]);

  const sectionAnchors = lesson
    ? lesson.sections.map((section, index) => ({
        id: createLessonSectionId(section.title, index),
        title: section.title,
      }))
    : [];

  const isMissionTrackingEnabled = Boolean(
    user && roadmapEntry && (roadmapEntry.status === "in_progress" || roadmapEntry.status === "completed")
  );
  const shouldAutoLaunch = Boolean(
    user &&
      roadmapEntry &&
      (roadmapEntry.status === "unlocked" || (roadmapEntry.status === "locked" && courseId === 1))
  );

  if (!lesson) {
    return (
      <div className="eq-container eq-section">
        <div className="eq-card mx-auto max-w-xl p-8 text-center">
          <h1 className="eq-h2">{course.title}</h1>
          <p className="mt-3 text-[var(--muted)]">Ce cours est en cours d&apos;écriture.</p>
          <Link prefetch={false} href="/tous-les-cours" className="eq-btn eq-btn-ghost mt-6">
            Retour aux cours
          </Link>
        </div>
      </div>
    );
  }

  const chapterLabel = `Chapitre ${chapter.id} · ${chapter.name}`;
  const prompt = lessonPrompts[courseId];
  const article = schoolNews[String(courseId) as keyof typeof schoolNews];
  const articleSection = { id: "section-le-journal-du-lycee", title: "Le journal du lycée" };
  const videos = lessonVideos[courseId];
  const contents = sectionAnchors.flatMap(section => /^quiz\b/i.test(section.title)
    ? [...(article ? [articleSection] : []), { id: "ecoute", title: "À l’écoute ou à l’écrit" }, ...(prompt ? [{ id: "entrainement", title: "À toi de jouer" }] : []), section]
    : [section]);
  const mission = roadmapEntry ? missionPlan ?? getCourseMissionPlan(roadmapEntry) : null;
  if (videos) contents.unshift({ id: "videos", title: "Le cours en vidéo" });
  const practiceHref = mission?.primaryGameSlug && (!user || roadmapEntry?.status !== "locked") ? getCoursePracticeHref(courseId) : null;
  const reader = user ? createHash("sha256").update(user.id).digest("hex").slice(0, 20) : "guest";

  return (
    <CourseMissionProvider
      courseNumber={lesson.courseNumber}
      reader={reader}
      reviewSections={sectionAnchors.filter(section => !/^quiz\b/i.test(section.title))}
      isAuthenticated={Boolean(user)}
      isMissionTrackingEnabled={isMissionTrackingEnabled}
      initialMissionState={missionState}
      autoLaunch={shouldAutoLaunch}
      extraExercises={getCourseExtraExercises(courseId)}
    >
      <LessonLayout
        courseNumber={lesson.courseNumber}
        title={course.publicTitle ?? lesson.title}
        objective={lesson.objective}
        levelLabel={palier?.level}
        typeLabel={roadmapEntry?.typeLabel}
        videoLesson={videos && <LessonVideoPlayer key={courseId} videos={videos} />}
        topBar={
          roadmapEntry && mission ? (
            <MissionBar
              hasVideos={Boolean(videos)}
              entry={roadmapEntry}
              mission={mission}
              chapterLabel={chapterLabel}
              nextEntry={nextEntry}
              practiceBest={practice.get(courseId) ?? 0}
            />
          ) : null
        }
        aside={
          sectionAnchors.length > 1 ? (
            <CourseTableOfContents sections={contents} estimatedMinutes={roadmapEntry?.estimatedMinutes} />
          ) : null
        }
      >
        {lesson.sections.map((section, index) => {
          const quiz = /^quiz\b/i.test(section.title);
          return <div key={sectionAnchors[index].id}>
            {index === 0 && (
              <h2 className="eq-course-part" id="lecon">
                <small>Partie 1</small> {videos ? "Le cours écrit" : "Le cours"}
              </h2>
            )}
            {quiz && <>
              {article && <LessonSection id={articleSection.id} title={articleSection.title} sectionIndex={index}>
                <EditorialReading {...article} />
              </LessonSection>}
              <LessonListening course={courseId} />
              {prompt && <LessonPractice key={`${reader}-${courseId}`} course={courseId} prompt={prompt} gameHref={practiceHref} reader={reader} />}
              <h2 className="eq-course-part" id="validation"><small>Partie 3</small> Le quiz</h2>
            </>}
            <LessonSection id={sectionAnchors[index].id} sectionIndex={index} title={section.title}>{section.content}</LessonSection>
          </div>;
        })}
        <nav className="eq-lesson-nav" aria-label="Cours voisins">
          {previousId ? (
            <Link prefetch={false} href={`/cours/${previousId}`} className="eq-btn eq-btn-ghost">
              Cours {courseNumberForDisplay(previousId)}
            </Link>
          ) : (
            <span />
          )}
          <Link prefetch={false} href="/tous-les-cours" className="eq-btn eq-btn-ghost">
            Tous les cours
          </Link>
          {nextEntry ? (
            <Link prefetch={false} href={`/cours/${nextEntry.courseId}`} className="eq-btn eq-btn-ghost">
              Cours {courseNumberForDisplay(nextEntry.courseId)}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </LessonLayout>
    </CourseMissionProvider>
  );
}
