/** A question's title inside a sentence: "Database" is "database", and "UI library" keeps its acronym. */
export function titleInSentence(title: string): string {
  return title.replaceAll(/\S+/g, (word) => (/\p{Lu}.*\p{Lu}/u.test(word) ? word : word.toLowerCase()))
}
