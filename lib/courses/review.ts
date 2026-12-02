export type ReviewSection = { id: string; title: string };
export type CourseReview = ReviewSection & { course: number; due: number; stage: number };

const notice = "eq-course-review-change";
const day = 86_400_000;

function key(reader: string) {
  return `eq-course-review-v1-${reader}`;
}

export function readReviews(reader: string): CourseReview[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(reader)) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((row): row is CourseReview => row && Number.isInteger(row.course)
      && row.course > 0 && typeof row.title === "string" && /^section-[a-z0-9-]+$/.test(row.id)
      && Number.isFinite(row.due) && [0, 1, 2].includes(row.stage));
  } catch { return []; }
}

function writeReviews(reader: string, rows: CourseReview[]) {
  try {
    localStorage.setItem(key(reader), JSON.stringify(rows));
    window.dispatchEvent(new Event(notice));
  } catch { /* The passage is still linked from the quiz without a stored reminder. */ }
}

export function rememberReview(reader: string, course: number, section: ReviewSection) {
  const others = readReviews(reader).filter(row => row.course !== course || row.id !== section.id);
  writeReviews(reader, [...others, { ...section, course, due: Date.now(), stage: 0 }]);
}

export function advanceReview(reader: string, review: CourseReview) {
  const rows = readReviews(reader);
  const current = rows.find(row => row.course === review.course && row.id === review.id);
  if (!current || current.due > Date.now() || current.stage !== review.stage) return;
  const others = rows.filter(row => row !== current);
  if (current.stage < 2) {
    others.push({ ...current, stage: current.stage + 1, due: Date.now() + (current.stage === 0 ? 3 : 7) * day });
  }
  writeReviews(reader, others);
}

export function watchReviews(refresh: () => void) {
  window.addEventListener(notice, refresh);
  window.addEventListener("storage", refresh);
  window.addEventListener("focus", refresh);
  return () => {
    window.removeEventListener(notice, refresh);
    window.removeEventListener("storage", refresh);
    window.removeEventListener("focus", refresh);
  };
}
