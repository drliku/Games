export interface Comparison {
  a: string
  b: string
  stronger: 'a' | 'b'
  lesson: string
  explanation: string
  deeper: string
}

/** Five fictional match-ups. Verdicts are confirmed live by the zxcvbn estimate on screen. */
export const COMPARISONS: Comparison[] = [
  {
    a: 'P@ssw0rd123!',
    b: 'violet-train-copper-lantern',
    stronger: 'b',
    lesson: "Substitutions are predictable",
    explanation:
      'Password A ticks every “complexity” box, yet it is the word “password” with the swaps every cracking tool already tries, followed by 123 and !. Password B is four unrelated words, which gives the attacker no shortcut.',
    deeper:
      'Cracking software ships with “rules” that turn each dictionary word into its common variants: capitalised, a→@, o→0, s→$, with digits or a symbol appended. A single base word expands to a few thousand variants, which is trivial work. The passphrase is stronger because of how unpredictable its words are, not simply because it is longer.',
  },
  {
    a: '7#kQ9vLm',
    b: 'aaaaaaaaaaaaaaaaaaaaaaaa',
    stronger: 'a',
    lesson: "Length alone isn't strength",
    explanation:
      'Password B is three times longer, but it is one character repeated. Attackers test repetitions early, so its length barely helps. Password A is short, yet every character is unpredictable.',
    deeper:
      'Strength comes from how many guesses an attacker needs, and that depends on how unpredictable a password is. Length multiplies strength only when the added characters are themselves unpredictable. Long and random is best: an eight-character random password is still too short for a leaked, fast-hashed database.',
  },
  {
    a: 'plum-otter-gravel',
    b: 'qwertyuiop12345',
    stronger: 'a',
    lesson: "Keyboard walks are on every list",
    explanation:
      'Password B looks random to a human eye, but it is the top row of the keyboard followed by 12345. Both pieces appear in leaked-password lists. Password A uses three random words with nothing to exploit.',
    deeper:
      'Estimators like zxcvbn model keyboard layouts directly: they know which keys sit next to each other on QWERTY, AZERTY and number pads, and how often people turn the pattern. Straight lines and zig-zags across the keyboard cost an attacker only a handful of guesses.',
  },
  {
    a: 'Jessica1995',
    b: 'Vj7#qL2m9!',
    stronger: 'b',
    lesson: "Names and birth years are guessable",
    explanation:
      'Password A is a common first name plus a year in the plausible birth-year range: one of the most frequent shapes in breach data. Password B has no recognisable parts at all.',
    deeper:
      'Targeted attackers also mine social media for names of partners, children and pets, home towns and important dates. Even a name that isn’t yours is risky: popular names and years from 1950 to today form a small search space.',
  },
  {
    a: 'kettle-mosaic-fjord-ember',
    b: 'Summer2026!',
    stronger: 'a',
    lesson: "Following the rules isn't enough",
    explanation:
      'Password B satisfies the usual rules: uppercase, lowercase, digits and a symbol. It is also the season + current year + ! pattern that shows up across breach lists. Password A uses four randomly chosen words.',
    deeper:
      'Composition rules push people toward the same few tricks, so attackers prioritise exactly those tricks. Current guidance from NIST recommends long passwords, screening against breached and common passwords, and dropping arbitrary composition rules.',
  },
]
