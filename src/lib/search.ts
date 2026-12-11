/** Arabic-aware tolerant search for MADAR catalogs and trader directory. */
export function normalizeMadarSearch(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[ـ\u200C\u200D]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function isOneEditAway(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

/** Every query word may match a contained word or a one-character typo variant. */
export function matchesMadarSearch(query: string, content: string): boolean {
  const q = normalizeMadarSearch(query);
  if (!q) return true;
  const haystack = normalizeMadarSearch(content);
  if (haystack.includes(q)) return true;
  const queryWords = q.split(" ").filter(Boolean);
  const contentWords = haystack.split(" ").filter(Boolean);
  return queryWords.every((word) => contentWords.some((candidate) =>
    candidate.includes(word) ||
    word.includes(candidate) ||
    (Math.min(word.length, candidate.length) >= 4 && isOneEditAway(word, candidate))
  ));
}
