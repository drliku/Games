/**
 * Loads the zxcvbn-ts estimator and its dictionaries on demand.
 *
 * The dictionaries (leaked passwords, common words, names, keyboard layouts)
 * are several hundred kilobytes, so they are split into their own chunk and
 * loaded after the page has rendered. Everything runs locally in the browser:
 * nothing typed into this app is ever sent anywhere.
 */
import type { ZxcvbnResult } from '@zxcvbn-ts/core'

export interface Engine {
  check: (password: string, userInputs?: string[]) => ZxcvbnResult
  /** The 7,776-word diceware list shipped with zxcvbn-ts, used for the passphrase demo. */
  dicewareWords: readonly string[]
}

let enginePromise: Promise<Engine> | null = null

export function loadEngine(): Promise<Engine> {
  if (!enginePromise) {
    enginePromise = (async () => {
      const [{ ZxcvbnFactory }, common, en] = await Promise.all([
        import('@zxcvbn-ts/core'),
        import('@zxcvbn-ts/language-common'),
        import('@zxcvbn-ts/language-en'),
      ])

      const factory = new ZxcvbnFactory({
        translations: en.translations,
        graphs: common.adjacencyGraphs,
        dictionary: { ...common.dictionary, ...en.dictionary },
        useLevenshteinDistance: true,
      })

      const rawDiceware = (common.dictionary as Record<string, unknown>)['diceware-common']
      const dicewareWords = Array.isArray(rawDiceware)
        ? rawDiceware.filter((w): w is string => typeof w === 'string' && /^[a-z]{3,9}$/.test(w))
        : []

      return {
        check: (password, userInputs) => factory.check(password, userInputs),
        dicewareWords,
      }
    })()
    // Allow a retry if the chunk failed to load (e.g. a flaky connection).
    enginePromise.catch(() => {
      enginePromise = null
    })
  }
  return enginePromise
}
