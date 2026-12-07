"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCourseById } from "@/lib/courses/data";
import { advanceReview, readReviews, watchReviews, type CourseReview } from "@/lib/courses/review";

export function CourseReviews({ reader }: { reader: string }) {
  const [reviews, setReviews] = useState<(CourseReview & { dueToday: boolean })[]>([]);
  useEffect(() => {
    const refresh = () => setReviews(readReviews(reader).sort((a, b) => a.due - b.due)
      .map(row => ({ ...row, dueToday: row.due <= Date.now() })));
    refresh();
    return watchReviews(refresh);
  }, [reader]);

  if (!reviews.length) return null;
  return <section className="eq-container py-5" aria-labelledby="titre-revisions">
    <h2 id="titre-revisions" className="eq-h2">Mes notions à revoir</h2>
    <p className="eq-muted">Retrouve sur cet appareil les passages liés à tes erreurs. Essaie de refaire un exemple de mémoire avant de relire la leçon.</p>
    <ul className="mt-3 grid gap-2">
      {reviews.map(review => {
        const course = getCourseById(review.course);
        return <li key={`${review.course}-${review.id}`} className="eq-card flex flex-wrap items-baseline gap-3 p-3">
          <Link prefetch={false} className="eq-text-link" href={`/cours/${review.course}#${review.id}`}>{course?.publicTitle ?? course?.title} · {review.title}</Link>
          {review.dueToday ? <button className="eq-btn eq-btn-ghost eq-btn-sm" type="button" onClick={() => advanceReview(reader, review)}>J’ai refait un exemple</button>
            : <span>Prochain rappel le {new Date(review.due).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span>}
        </li>;
      })}
    </ul>
  </section>;
}
