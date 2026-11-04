export interface Myth {
  statement: string
  answer: boolean
  explanation: string
}

export const MYTHS: Myth[] = [
  {
    statement: 'Replacing the letter A with @ automatically makes a password secure.',
    answer: false,
    explanation:
      'Look-alike substitutions (a→@, o→0, s→$) are among the first transformations cracking tools apply to every dictionary word. They add only a few bits of difficulty, far less than people expect.',
  },
  {
    statement: 'Using the same strong password on multiple websites is safe.',
    answer: false,
    explanation:
      'A password is only as safe as the weakest site that stores it. When one site is breached, attackers automatically try the leaked email and password on other services. This is called credential stuffing.',
  },
  {
    statement: 'A password manager can help you use unique passwords for every account.',
    answer: true,
    explanation:
      'A password manager generates long random passwords, remembers them, and only fills them in on the correct website, which also helps against phishing. You only need to remember one strong master password.',
  },
  {
    statement: 'Adding more random characters generally increases resistance to guessing.',
    answer: true,
    explanation:
      'Each truly random character multiplies the number of possibilities: about 95 times more per character from the full keyboard. The key word is random: predictable additions like “123” or “!” add very little.',
  },
  {
    statement: 'You should change every password every 30 days, even if nothing has happened.',
    answer: false,
    explanation:
      'NIST guidance no longer recommends forced periodic changes. They tend to produce predictable patterns (Summer2026! → Autumn2026!). Change a password when there is evidence it may be compromised.',
  },
  {
    statement: 'A long password taken from a famous quote or song lyric is as strong as random words.',
    answer: false,
    explanation:
      'Attackers build wordlists from books, films, lyrics and quotes. A famous phrase is one guess from those lists, regardless of its length. Random word choice is what makes a passphrase strong.',
  },
]
