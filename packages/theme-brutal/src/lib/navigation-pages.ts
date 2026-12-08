/** Page list for Pagination: numbers and 'gap' markers. Always shows first and last page. */
export function pageRange(page: number, total: number, sibling = 1): (number | 'gap')[] {
  const s = Math.max(0, sibling);
  const slots = s * 2 + 5; // first, last, current, siblings, two gaps
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(page - s, 2);
  const right = Math.min(page + s, total - 1);
  const out: (number | 'gap')[] = [1];
  // pad the short side so the strip keeps a constant width as the page moves
  const pad = s * 2 + 3;
  if (page - s <= 3) {
    for (let i = 2; i <= pad; i++) out.push(i);
    out.push('gap', total);
  } else if (page + s >= total - 2) {
    out.push('gap');
    for (let i = total - pad + 1; i < total; i++) out.push(i);
    out.push(total);
  } else {
    out.push('gap');
    for (let i = left; i <= right; i++) out.push(i);
    out.push('gap', total);
  }
  return out;
}
