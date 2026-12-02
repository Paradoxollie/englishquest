import styles from "./course-illustration.module.css";

export function CourseIllustration({ course, className = "" }: { course: number; className?: string }) {
  const offset = (course - 1) % 10;
  const chapter = Math.ceil(course / 10);
  return <span aria-hidden="true" className={`${styles.stamp} ${className}`} data-course-art={course}>
    {/* One ten-mission sheet is shared by the library, map and lesson. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" src={`/art/parcours/missions-${chapter}.webp`} loading="lazy" decoding="async" draggable={false}
      width={640} height={256} style={{ left: `${-(offset % 5) * 100}%`, top: `${-Math.floor(offset / 5) * 100}%` }} />
  </span>;
}
