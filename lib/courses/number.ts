/**
 * Display numbers only. Saved progress, URLs and answers always use the original ID.
 * Chapter 5 keeps its existing numbering even though its guided path starts at 44.
 */
export function courseNumberForDisplay(courseId: number) {
  if (courseId === 3) return 2;
  if (courseId === 2) return 3;
  return courseId;
}
