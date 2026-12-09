/** Initials (max 2) for a person's name. Polaris Avatar shows the first letters of the first two words. */
export function initials(name: string): string {
  const w = name.trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  const first = w[0]![0]!;
  const second = w.length > 1 ? w[1]![0]! : '';
  return (first + second).toUpperCase();
}

/**
 * Stable avatar colour slot 1-7 for a name. Polaris picks one of seven `avatar-*` colour pairs from
 * the customer's identity; with only a name here, hash its characters (shortcut: not Polaris' exact pick).
 */
export function colorSlot(name: string): number {
  // polaris-react Avatar: XOR of every character code, modulo the seven colour pairs.
  let h = 0;
  for (const ch of name) h ^= ch.charCodeAt(0);
  return (h % 7) + 1;
}
