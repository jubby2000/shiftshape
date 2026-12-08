/** Initials (max 2) and a stable colour slot (1-8) for a person's name. Slots map to Linear's label palette in data-display.css. */
export function initials(name: string): string {
  const w = name.trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  const first = w[0]![0]!;
  const last = w.length > 1 ? w[w.length - 1]![0]! : '';
  return (first + last).toUpperCase();
}

export function colorSlot(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return (h % 8) + 1;
}
