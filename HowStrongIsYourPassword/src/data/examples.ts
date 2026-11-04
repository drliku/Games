/**
 * Fictional example passwords. None of these belong to anyone; several are
 * deliberately taken from the kinds of patterns found in public breach lists.
 */
export interface Example {
  value: string
  note: string
}

export const TESTER_EXAMPLES: Example[] = [
  { value: 'Summer2026!', note: 'Season + year + symbol' },
  { value: 'dragon', note: 'A top-100 leaked password' },
  { value: 'P@ssw0rd123!', note: 'Predictable substitutions' },
  { value: 'qwertyuiop12345', note: 'Keyboard walk + sequence' },
  { value: 'Jessica1995', note: 'Name + birth year' },
  { value: 'aaaaaaaaaaaaaaaaaaaa', note: 'Long but repetitive' },
  { value: 'Vj7#qL2m9!wE', note: 'Random characters' },
  { value: 'violet-train-copper-lantern', note: 'Four random words' },
]

export const INITIAL_EXAMPLE = TESTER_EXAMPLES[0]
