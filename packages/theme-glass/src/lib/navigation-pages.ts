/**
 * Pure helpers for Pagination.
 *
 * pageRange: macOS-style numbered buttons. First and last page always show, the
 * current page gets `siblings` neighbours on each side, gaps collapse to 'gap'.
 * dotWindow: UIPageControl. Up to 7 dots are shown at full size; with more pages
 * the dots at the edge of the visible window shrink, like UIPageControl does when it
 * has to scroll (UIKit: UIPageControl keeps 7 visible indicators, the outer ones scale down).
 */
export type PageItem = number | 'gap';

export function pageRange(page: number, total: number, siblings = 1): PageItem[] {
  const last = Math.max(1, total);
  const cur = Math.min(Math.max(1, page), last);
  const slots = siblings * 2 + 5; // first, last, current, 2 siblings sides, 2 gaps
  if (last <= slots) return Array.from({ length: last }, (_, i) => i + 1);
  const left = Math.max(cur - siblings, 2);
  const right = Math.min(cur + siblings, last - 1);
  const out: PageItem[] = [1];
  if (left > 2) out.push(left === 3 ? 2 : 'gap');
  for (let p = left; p <= right; p++) out.push(p);
  if (right < last - 1) out.push(right === last - 2 ? last - 1 : 'gap');
  out.push(last);
  return out;
}

export interface Dot {
  page: number;
  /** 1 = full size, 0.6 / 0.4 = shrunk edge dot. */
  scale: number;
}

export function dotWindow(page: number, total: number, visible = 7): Dot[] {
  const last = Math.max(1, total);
  const cur = Math.min(Math.max(1, page), last);
  if (last <= visible) return Array.from({ length: last }, (_, i) => ({ page: i + 1, scale: 1 }));
  const start = Math.min(Math.max(cur - Math.ceil(visible / 2), 0), last - visible);
  return Array.from({ length: visible }, (_, i) => {
    const p = start + i + 1;
    const edgeL = start > 0 ? 2 - i : 0; // how many dots from the left edge while more pages hide behind it
    const edgeR = start + visible < last ? i - (visible - 3) : 0;
    const d = Math.max(edgeL, edgeR, 0);
    return { page: p, scale: d >= 2 ? 0.4 : d === 1 ? 0.7 : 1 };
  });
}
