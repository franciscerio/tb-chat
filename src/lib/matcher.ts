import Fuse from "fuse.js";
import { KNOWLEDGE_BASE, type Faq } from "../../shared/knowledge";

/**
 * Simulated AI: used when no API key is set or the Claude API is unreachable.
 * Each meaningful word in the question is fuzzy-matched (typo tolerant)
 * against every FAQ's keywords. A word scores 1 for an exact match and less
 * for a fuzzy one; the FAQ with the highest total wins, if it clears MIN_SCORE.
 */

const STOP_WORDS = new Set(
  "a an and are at be can could do does for from get have help how i if in is it know like me my need of on or our please should tell the this to want we what when where who will with would you your".split(" "),
);

/**
 * Short words must equal a whole keyword word: fuzzy or partial matches cause
 * false hits ("help" ≈ "cheap", "keep" inside "bookkeeping").
 */
const SHORT_WORD = 4;
const FUZZINESS = 0.3;
const isAcceptable = (word: string, keyword: string, fuzziness: number) =>
  word.length <= SHORT_WORD ? keyword.split(" ").includes(word) : fuzziness <= FUZZINESS;

/** Below this, one weak fuzzy hit ("secure" ≈ "service") isn't trusted: hand off instead. */
const MIN_SCORE = 0.75;

const keywordIndex = new Fuse(
  KNOWLEDGE_BASE.flatMap((faq) => faq.keywords.map((keyword) => ({ faqId: faq.id, keyword }))),
  { keys: ["keyword"], threshold: FUZZINESS, includeScore: true, ignoreLocation: true },
);

export interface MatchResult {
  faq: Faq;
  /** Sum of per-word match quality (1 = exact). */
  score: number;
}

export function matchFaq(question: string): MatchResult | null {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const scoreByFaq = new Map<string, number>();
  for (const word of new Set(words)) {
    // Best match quality of this word against each FAQ.
    const bestPerFaq = new Map<string, number>();
    for (const result of keywordIndex.search(word)) {
      const fuzziness = result.score ?? 1;
      if (!isAcceptable(word, result.item.keyword, fuzziness)) continue;
      const quality = 1 - fuzziness;
      const id = result.item.faqId;
      bestPerFaq.set(id, Math.max(bestPerFaq.get(id) ?? 0, quality));
    }
    for (const [id, quality] of bestPerFaq) scoreByFaq.set(id, (scoreByFaq.get(id) ?? 0) + quality);
  }

  let best: MatchResult | null = null;
  for (const faq of KNOWLEDGE_BASE) {
    const score = scoreByFaq.get(faq.id) ?? 0;
    if (score >= MIN_SCORE && (!best || score > best.score)) best = { faq, score };
  }
  return best;
}
