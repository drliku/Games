import raw from './definitions.generated.json';

/** Short definitions (WordNet-derived, curated) for every target word. */
const definitions = raw as Record<string, string>;

export function getDefinition(word: string): string | null {
  return definitions[word.toUpperCase()] ?? null;
}
