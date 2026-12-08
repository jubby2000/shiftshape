/** Pagination label helper: "1-10 of 95"-style text is the app's; this only clamps a page. */
export function clampPage(page: number, total: number): number {
  return Math.min(Math.max(1, page), Math.max(1, total));
}
