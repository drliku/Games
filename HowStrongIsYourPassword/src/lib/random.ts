/**
 * Cryptographically secure random helpers for the generator demo.
 * Uses crypto.getRandomValues with rejection sampling so every character or
 * word is equally likely (no modulo bias).
 */

export function secureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 0 || maxExclusive > 2 ** 32) throw new RangeError('maxExclusive out of range')
  const limit = Math.floor(2 ** 32 / maxExclusive) * maxExclusive
  const buf = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) return buf[0] % maxExclusive
  }
}

// Look-alike characters (l, I, 1, O, 0) are left out so the result is easy to read.
const LOWER = 'abcdefghijkmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGITS = '23456789'
const SYMBOLS = '!#$%&*+-=?@^_~'
export const PASSWORD_ALPHABET = LOWER + UPPER + DIGITS + SYMBOLS

export interface Generated {
  value: string
  /** Entropy of the generation process in bits (exact for uniform random choices). */
  bits: number
  description: string
}

export function generatePassword(length = 16): Generated {
  const alphabet = PASSWORD_ALPHABET
  let value = ''
  // Re-roll until every character class appears. This keeps the result
  // uniform among valid passwords and costs well under one bit of entropy.
  do {
    value = Array.from({ length }, () => alphabet[secureRandomInt(alphabet.length)]).join('')
  } while (![LOWER, UPPER, DIGITS, SYMBOLS].every((set) => [...value].some((c) => set.includes(c))))

  return {
    value,
    bits: length * Math.log2(alphabet.length),
    description: `${length} characters, each picked at random from ${alphabet.length} possibilities.`,
  }
}

export function generatePassphrase(words: readonly string[], count = 5, separator = '-'): Generated {
  if (words.length < 2) throw new Error('Word list not loaded')
  const picked = Array.from({ length: count }, () => words[secureRandomInt(words.length)])
  return {
    value: picked.join(separator),
    bits: count * Math.log2(words.length),
    description: `${count} words, each picked at random from a list of ${words.length.toLocaleString('en-US')}.`,
  }
}
