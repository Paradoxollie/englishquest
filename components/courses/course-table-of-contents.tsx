"use client";

import { ResponsiveDetails } from "@/components/ui/responsive-details";
import { useEffect, useState } from "react";

type CourseTableOfContentsProps = {
  sections: { id: string; title: string }[];
  estimatedMinutes?: number;
};

function cleanTitle(title: string) {
  return title.replace(/^\d+\.\s*/, "").replace(/\s*\([^()]*\)\s*$/, "");
}

export function CourseTableOfContents({ sections, estimatedMinutes }: CourseTableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | null>(sections[0]?.id ?? null);

  useEffect(() => {
    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) {
      return;
    }
    const lesson = nodes[0].closest<HTMLElement>(".eq-lesson");
    const bar = lesson?.querySelector<HTMLElement>(".eq-mission-bar");
    let frame = 0;
    let readingLine = 0;
    function update() {
      frame = 0;
      let active = nodes[0];
      for (const node of nodes) {
        if (node.getBoundingClientRect().top > readingLine) break;
        active = node;
      }
      setActiveId(active.id);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      const height = bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0;
      lesson?.style.setProperty("--course-bar-height", `${height}px`);
      readingLine = (parseFloat(getComputedStyle(nodes[0]).scrollMarginTop) || 80) + 28;
      onScroll();
    }
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (bar) observer?.observe(bar);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      lesson?.style.removeProperty("--course-bar-height");
    };
  }, [sections]);

  return (
    <nav className="eq-toc" aria-label="Plan du cours">
      <ResponsiveDetails summary="Dans ce cours" className="eq-toc-disclosure">
        <ol className="eq-toc-list">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} aria-current={activeId === section.id ? "true" : undefined}>
                {cleanTitle(section.title)}
              </a>
            </li>
          ))}
        </ol>
        {estimatedMinutes ? (
          <p className="eq-toc-time">
            <b>{estimatedMinutes} min</b>
            Lecture et quiz. Tu peux reprendre plus tard.
          </p>
        ) : null}
      </ResponsiveDetails>
    </nav>
  );
}
