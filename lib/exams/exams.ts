import "server-only";
import { chapters } from "@/lib/courses/chapters";
import { getUserCourseRoadmap } from "@/lib/courses/progress";
import { getChapterExamReward } from "@/lib/profile/economy";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import transfer from "./transfer-questions.json";
import bank from "@/lib/placement/questions.json";

/**
 * Examen de chapitre : quinze questions tirées des dix cours du chapitre,
 * deux au plus par cours, réussi à partir de douze bonnes réponses. Ouvert
 * quand les dix missions du chapitre sont validées. Récompense versée une
 * seule fois, à la première réussite ; on peut le repasser pour le score.
 */

export const EXAM_QUESTION_COUNT = 15;
export const EXAM_PASS_COUNT = 12;

type BankQuestion = { id: string; course: number; question: string; options: string[]; correctAnswer: number; explanation: string };

export type ExamQuestion = { id: string; question: string; options: string[]; optionOrder: number[] };

export type ChapterExamRecord = {
  chapter: number;
  bestCorrect: number;
  total: number;
  attempts: number;
  passedAt: string | null;
};

export type ChapterExamStatus = "locked" | "open" | "passed";

const questions = bank as BankQuestion[];
const byId = new Map([...questions, ...transfer].map((question) => [question.id, question]));

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildChapterExam(chapterId: number): ExamQuestion[] {
  const chapter = chapters.find((item) => item.id === chapterId);
  if (!chapter) return [];
  const first = transfer.filter((question) => chapter.courseIds.includes(question.course));
  const second = shuffle(chapter.courseIds).slice(0, EXAM_QUESTION_COUNT - first.length)
    .map((course) => shuffle(questions.filter((question) => question.course === course))[0]);
  return shuffle<BankQuestion>([...first, ...second]).map(({ id, question, options }) => ({
    id, question, options, optionOrder: shuffle(options.map((_, index) => index)),
  }));
}

export function gradeChapterExam(answers: Record<string, number>, chapterId: number) {
  const invalid = { correct: 0, total: 0, passed: false, valid: false, corrections: [] as { id: string; correctAnswer: number; question: string; answer: string; course: number; explanation: string }[] };
  const chapter = chapters.find((item) => item.id === chapterId);
  if (!chapter || !answers || typeof answers !== "object" || Array.isArray(answers)
    || Object.keys(answers).length !== EXAM_QUESTION_COUNT) return invalid;
  const allowedCourses = new Set(chapter.courseIds);
  const perCourse = new Map<number, number>();
  let correct = 0;
  let total = 0;
  const corrections: { id: string; correctAnswer: number; question: string; answer: string; course: number; explanation: string }[] = [];
  for (const [id, answer] of Object.entries(answers)) {
    const question = byId.get(id);
    if (!question || !allowedCourses.has(question.course) || !Number.isInteger(answer)
      || answer < 0 || answer >= question.options.length) return invalid;
    const courseCount = (perCourse.get(question.course) ?? 0) + 1;
    if (courseCount > 2) return invalid;
    perCourse.set(question.course, courseCount);
    total += 1;
    const isRight = question.correctAnswer === answer;
    if (isRight) correct += 1;
    else corrections.push({ id, correctAnswer: question.correctAnswer, question: question.question, answer: question.options[question.correctAnswer], course: question.course, explanation: question.explanation });
  }
  return { correct, total, passed: correct >= EXAM_PASS_COUNT, valid: true, corrections };
}

/** Résultats du joueur pour tous les chapitres. Table absente : liste vide. */
export async function getUserChapterExams(userId: string): Promise<ChapterExamRecord[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("chapter_exams")
    .select("chapter, best_correct, total, attempts, passed_at")
    .eq("user_id", userId);
  if (error || !data) {
    if (error && error.code !== "42P01") console.error("getUserChapterExams", error);
    return [];
  }
  return (data as { chapter: number; best_correct: number; total: number; attempts: number; passed_at: string | null }[]).map(
    (row) => ({ chapter: row.chapter, bestCorrect: row.best_correct, total: row.total, attempts: row.attempts, passedAt: row.passed_at })
  );
}

export function examStatus(record: ChapterExamRecord | undefined, chapterCompleted: boolean): ChapterExamStatus {
  if (record?.passedAt) return "passed";
  return chapterCompleted ? "open" : "locked";
}

export async function isChapterCompleted(userId: string, chapterId: number) {
  const roadmap = await getUserCourseRoadmap(userId);
  const chapter = chapters.find((item) => item.id === chapterId);
  if (!chapter) return false;
  return chapter.courseIds.every((courseId) => roadmap.entries.find((entry) => entry.courseId === courseId)?.status === "completed");
}

/**
 * Enregistre une tentative. Verse la récompense à la première réussite.
 * Retourne la récompense versée (0 si déjà réussi ou raté).
 */
export async function recordChapterExam(userId: string, chapterId: number, correct: number, total: number) {
  const admin = createSupabaseAdminClient();
  const unsaved = { rewards: { xp: 0, gold: 0 }, newLevel: null, saved: false, firstPass: false };
  if (!Number.isInteger(chapterId) || !chapters.some((chapter) => chapter.id === chapterId)
    || !Number.isInteger(correct) || !Number.isInteger(total)
    || total !== EXAM_QUESTION_COUNT || correct < 0 || correct > total) return unsaved;
  const reward = getChapterExamReward(chapterId);
  const { data, error } = await admin.rpc("record_chapter_exam_and_grant_rewards", {
    p_user_id: userId, p_chapter: chapterId, p_correct: correct, p_total: total,
    p_reward_xp: reward.xp, p_reward_gold: reward.gold,
  });
  if (error || !data) {
    console.error("recordChapterExam", error ?? "Missing exam transaction result");
    return unsaved;
  }
  return data as { rewards: { xp: number; gold: number }; newLevel: number | null; saved: boolean; firstPass: boolean };
}
