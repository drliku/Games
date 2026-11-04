/**
 * Scripted, illustrative attack scenarios.
 *
 * Nothing here performs real guessing. Each scenario is a predefined fictional
 * password with a predefined outcome; the terminal simply replays these lines
 * to show the ORDER in which real attackers tend to try candidates.
 */

export type PhaseId = 'common' | 'dictionary' | 'substitution' | 'bruteforce'

export interface Phase {
  id: PhaseId
  title: string
  command: string
  blurb: string
  /** Illustrative size of this phase's candidate pool. */
  poolLabel: string
  pool: number
  attempts: string[]
}

export const PHASES: Phase[] = [
  {
    id: 'common',
    title: 'Common passwords',
    command: 'try --list leaked-top-100k',
    blurb: 'Attackers start with the passwords people actually use, taken from past data breaches.',
    poolLabel: '100,000 leaked passwords',
    pool: 100_000,
    attempts: ['123456', 'password', '123456789', 'qwerty', '12345678', '111111', 'iloveyou', 'abc123', 'letmein', 'monkey', 'football', 'sunshine', 'princess', 'shadow'],
  },
  {
    id: 'dictionary',
    title: 'Dictionary-based guesses',
    command: 'try --words en,names,seasons --append years,123,!',
    blurb: 'Next come words, names and seasons, combined with the endings people habitually add: years, 123 and an exclamation mark.',
    poolLabel: '≈ 250 million word + ending combinations',
    pool: 250_000_000,
    attempts: ['sunshine2024', 'Michael1990', 'football!', 'Winter2025!', 'Spring2026', 'Autumn2026!', 'Summer2025', 'summer2026', 'Summer2026', 'Monkey123!', 'Jessica1995'],
  },
  {
    id: 'substitution',
    title: 'Predictable substitutions',
    command: 'try --rules leet,capitalize,suffix',
    blurb: 'Then the same words with the swaps everyone knows: a→@, o→0, s→$, e→3, plus a capital first letter.',
    poolLabel: '≈ 4 billion rule-based variants',
    pool: 4_000_000_000,
    attempts: ['P@ssword', 'Passw0rd', 'P@ssw0rd', 'P@ssw0rd!', 'P@ssw0rd1', 'Pa$$w0rd', 'P@$$w0rd1', 'M0nk3y!', 'Dr@g0n123', 'Sunsh1ne!', 'P@ssw0rd12'],
  },
  {
    id: 'bruteforce',
    title: 'Brute-force search',
    command: 'try --charset all --length 1..12',
    blurb: 'When patterns fail, the only option left is trying every combination. Each extra random character multiplies the work.',
    poolLabel: 'every combination, shortest first',
    pool: 95 ** 8,
    attempts: [], // generated for display only
  },
]

export interface Scenario {
  id: string
  password: string
  /** The phase in which the scripted attacker finds the password, or null if it survives the demo. */
  foundIn: PhaseId | null
  /** Illustrative number of guesses at the moment of the match. */
  foundAfter?: number
  headline: string
  lesson: string
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'dragon',
    password: 'dragon',
    foundIn: 'common',
    foundAfter: 7,
    headline: 'Found in the first second of the attack',
    lesson: 'Popular passwords are at the very top of every attacker’s list. It doesn’t matter how clever it felt; if millions of people chose it, it is guessed first.',
  },
  {
    id: 'summer',
    password: 'Summer2026!',
    foundIn: 'dictionary',
    foundAfter: 18_400_000,
    headline: 'Found during dictionary guesses',
    lesson: 'Season + current year + "!" is one of the most common patterns in breach data. It meets most complexity rules and is still predictable.',
  },
  {
    id: 'leet',
    password: 'P@ssw0rd123!',
    foundIn: 'substitution',
    foundAfter: 412_000_000,
    headline: 'Found by substitution rules',
    lesson: 'Swapping letters for look-alike symbols is so common that cracking tools apply those rules automatically. The password looks complex but behaves like the word "password".',
  },
  {
    id: 'random',
    password: 'Vj7#qL2m9!wE',
    foundIn: null,
    headline: 'Survived the simulation',
    lesson: 'No word, name or pattern to exploit, so the attacker is left with brute force across a huge space. A well-hashed database makes each guess slow. It is still not uncrackable, only very expensive.',
  },
  {
    id: 'passphrase',
    password: 'violet-train-copper-lantern',
    foundIn: null,
    headline: 'Survived the simulation',
    lesson: 'Four words picked at random from a large list create trillions of combinations while staying easy to type. What matters is that the words were chosen at random, not taken from a quote or song.',
  },
]
