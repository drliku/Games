/** Count each letter in a word or letter list. */
export function letterCounts(letters: Iterable<string>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ch of letters) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return counts;
}

/** True when `word` can be spelled using each wheel letter at most once. */
export function canFormFromLetters(word: string, letters: readonly string[]): boolean {
  if (!word) return false;
  const available = letterCounts(letters.map((l) => l.toUpperCase()));
  for (const ch of word.toUpperCase()) {
    const n = available.get(ch) ?? 0;
    if (n === 0) return false;
    available.set(ch, n - 1);
  }
  return true;
}

export const cellKey = (row: number, col: number) => `${row},${col}`;
