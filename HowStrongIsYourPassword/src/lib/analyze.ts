import type { MatchExtended, ZxcvbnResult } from '@zxcvbn-ts/core'
import type { Engine } from './engine'

export type Score = 0 | 1 | 2 | 3 | 4
export type Tone = 'danger' | 'warn' | 'ok' | 'neutral'

export type PatternKind =
  | 'common'
  | 'personal'
  | 'name'
  | 'word'
  | 'phrase'
  | 'keyboard'
  | 'repeat'
  | 'sequence'
  | 'year'
  | 'date'
  | 'random'
  | 'separator'

export interface Segment {
  token: string
  kind: PatternKind
  label: string
  detail: string
  tone: Tone
  substitutions: string[]
}

export interface CharClass {
  key: 'lower' | 'upper' | 'digit' | 'symbol' | 'space' | 'other'
  label: string
  sample: string
  present: boolean
}

export interface CrackScenario {
  key: keyof ZxcvbnResult['crackTimes']
  label: string
  rate: string
  description: string
  seconds: number
}

export interface Analysis {
  score: Score
  guessesLog10: number
  /** log2 of the estimated number of guesses: an estimate, not true entropy. */
  bits: number
  length: number
  uniqueChars: number
  classes: CharClass[]
  segments: Segment[]
  /** Unique, attacker-relevant patterns (random segments and separators excluded). */
  patterns: Segment[]
  warning: string | null
  suggestions: string[]
  crack: CrackScenario[]
}

export const SCORE_META: Record<Score, { label: string; color: string; ink: string; summary: string }> = {
  0: {
    label: 'Very Weak',
    color: 'var(--color-s0)',
    ink: 'var(--color-s0-ink)',
    summary: 'An attacker would likely guess this almost immediately. It matches patterns at the very top of guessing lists.',
  },
  1: {
    label: 'Weak',
    color: 'var(--color-s1)',
    ink: 'var(--color-s1-ink)',
    summary: 'This follows patterns attackers try early. A login page with rate limits slows them down, but stolen hashes would not.',
  },
  2: {
    label: 'Fair',
    color: 'var(--color-s2)',
    ink: 'var(--color-s2-ink)',
    summary: 'Some protection against online guessing, but it would not hold up for long if a site’s password database leaked.',
  },
  3: {
    label: 'Strong',
    color: 'var(--color-s3)',
    ink: 'var(--color-s3-ink)',
    summary: 'Good resistance, even against offline attacks on well-protected hashes. Adding more unpredictability raises it further.',
  },
  4: {
    label: 'Very Strong',
    color: 'var(--color-s4)',
    ink: 'var(--color-s4-ink)',
    summary: 'Highly resistant to guessing under the assumptions of this estimate. No password is uncrackable, so pair it with multifactor authentication.',
  },
}

const CRACK_SCENARIOS: Omit<CrackScenario, 'seconds'>[] = [
  {
    key: 'onlineThrottlingXPerHour',
    label: 'Online, with rate limits',
    rate: '100 guesses per hour',
    description: 'Guessing at a real login page that slows down or locks out repeated attempts.',
  },
  {
    key: 'onlineNoThrottlingXPerSecond',
    label: 'Online, no rate limits',
    rate: '10 guesses per second',
    description: 'A poorly protected login page that lets the attacker keep trying.',
  },
  {
    key: 'offlineSlowHashingXPerSecond',
    label: 'Stolen hashes, slow hashing',
    rate: '10,000 guesses per second',
    description: 'The site leaked its database, but stored passwords with a slow hash such as bcrypt, scrypt or Argon2.',
  },
  {
    key: 'offlineFastHashingXPerSecond',
    label: 'Stolen hashes, fast hashing',
    rate: '10 billion guesses per second',
    description: 'A leaked database using a fast, unsuitable hash (like unsalted MD5) attacked with many GPUs.',
  },
]

function subsOf(match: MatchExtended): string[] {
  const subs = (match as { subs?: { letter: string; substitution: string }[] }).subs
  if (!match.l33t || !Array.isArray(subs)) return []
  return [...new Set(subs.map((s) => `${s.substitution} → ${s.letter}`))]
}

export function describeMatch(match: MatchExtended): Segment {
  const token = match.token
  const substitutions = subsOf(match)
  const leet = substitutions.length > 0 ? ' with predictable substitutions' : ''
  const reversed = match.reversed ? ', written backwards' : ''
  const base = { token, substitutions }

  switch (match.pattern) {
    case 'dictionary': {
      const dict = String(match.dictionaryName ?? '')
      if (dict.startsWith('passwords')) {
        return {
          ...base,
          kind: 'common',
          tone: 'danger',
          label: 'Common password',
          detail: `Appears in lists of leaked passwords${leet}${reversed}.`,
        }
      }
      if (dict === 'userInputs') {
        return {
          ...base,
          kind: 'personal',
          tone: 'danger',
          label: 'Personal information',
          detail: `Matches details from the profile${leet}. Attackers research their targets.`,
        }
      }
      if (dict.startsWith('firstnames') || dict.startsWith('lastnames')) {
        return { ...base, kind: 'name', tone: 'warn', label: 'Name', detail: `A common first name or surname${leet}${reversed}.` }
      }
      return { ...base, kind: 'word', tone: 'warn', label: 'Dictionary word', detail: `A word attackers include in their wordlists${leet}${reversed}.` }
    }
    case 'spatial':
      return {
        ...base,
        kind: 'keyboard',
        tone: 'danger',
        label: 'Keyboard pattern',
        detail: `Keys that sit next to each other on a ${String(match.graph ?? 'keyboard').replace(/[^a-z]/gi, ' ').trim()} layout.`,
      }
    case 'repeat':
      return { ...base, kind: 'repeat', tone: 'danger', label: 'Repetition', detail: 'Repeated characters or chunks add very little.' }
    case 'sequence':
      return { ...base, kind: 'sequence', tone: 'danger', label: 'Sequence', detail: 'A run like abc, 123 or 987 is one of the first things tried.' }
    case 'wordSequence':
      return { ...base, kind: 'phrase', tone: 'warn', label: 'Common word sequence', detail: 'A familiar run of words in a predictable order.' }
    case 'regex':
      return { ...base, kind: 'year', tone: 'warn', label: 'Recent year', detail: 'Years like birthdays and anniversaries are guessed early.' }
    case 'date':
      return { ...base, kind: 'date', tone: 'warn', label: 'Date', detail: 'Dates have few possibilities and are often personal.' }
    case 'separator':
      return { ...base, kind: 'separator', tone: 'neutral', label: 'Separator', detail: 'Divides words. Helps readability.' }
    default: {
      const long = [...token].length >= 6
      return {
        ...base,
        kind: 'random',
        tone: long ? 'ok' : 'neutral',
        label: long ? 'No pattern found' : 'Short leftover',
        detail: long
          ? 'No known pattern here, so the attacker has to try character combinations.'
          : 'No known pattern, but it is so short that trying every combination is quick.',
      }
    }
  }
}

function charClasses(password: string): CharClass[] {
  const has = (re: RegExp) => re.test(password)
  return [
    { key: 'lower', label: 'Lowercase', sample: 'a–z', present: has(/[a-z]/) },
    { key: 'upper', label: 'Uppercase', sample: 'A–Z', present: has(/[A-Z]/) },
    { key: 'digit', label: 'Digits', sample: '0–9', present: has(/[0-9]/) },
    { key: 'symbol', label: 'Symbols', sample: '!#@', present: has(/[!-/:-@[-`{-~]/) },
    { key: 'space', label: 'Spaces', sample: '␣', present: has(/\s/) },
    { key: 'other', label: 'Other', sample: 'é ñ ✓', present: has(/[^\x00-\x7F]/) },
  ]
}

export function analyze(engine: Engine, password: string, userInputs?: string[]): Analysis {
  const result = engine.check(password, userInputs)
  const segments = result.sequence.map(describeMatch)

  const seen = new Set<string>()
  const patterns = segments.filter((s) => {
    if (s.kind === 'random' || s.kind === 'separator') return false
    const key = `${s.kind}:${s.token.toLowerCase()}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  return {
    score: result.score as Score,
    guessesLog10: result.guessesLog10,
    bits: Math.max(0, result.guessesLog10 * Math.log2(10)),
    length: [...password].length,
    uniqueChars: new Set(password).size,
    classes: charClasses(password),
    segments,
    patterns,
    warning: result.feedback.warning,
    suggestions: result.feedback.suggestions,
    crack: CRACK_SCENARIOS.map((s) => ({ ...s, seconds: result.crackTimes[s.key].seconds })),
  }
}
