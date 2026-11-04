/**
 * Return a new permutation of `order` (indices into the wheel letters).
 * Guarantees a visibly different arrangement when more than one is possible.
 */
export function shuffleOrder(order: number[], random: () => number = Math.random): number[] {
  if (order.length < 2) return [...order];
  for (let attempt = 0; attempt < 10; attempt++) {
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.some((v, i) => v !== order[i])) return next;
  }
  // Fallback: rotate by one.
  return [...order.slice(1), order[0]];
}
