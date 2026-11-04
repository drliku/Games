/** A fictional person for the "build a strong password" challenge. */
export const PERSONA = {
  name: 'Alex Morgan',
  facts: [
    { label: 'Born', value: '14 May 1994' },
    { label: 'Dog', value: 'Biscuit' },
    { label: 'Lives in', value: 'Denver' },
    { label: 'Team', value: 'Broncos' },
  ],
  /** Passed to zxcvbn as "user inputs" so it penalises passwords built from these details. */
  userInputs: ['alex', 'morgan', 'alexmorgan', 'biscuit', 'denver', 'broncos', '1994', '0514', '1405', '140594', '051494', 'may'],
}
