import type { AIDetectionResult, AIDetectionSentence } from "../types";

const AI_PHRASES = [
  // English
  "furthermore", "moreover", "it is worth noting", "in conclusion",
  "in summary", "it is important to note", "it should be noted",
  "plays a crucial role", "plays an important role", "delves into",
  "it is essential", "not only but also", "as previously mentioned",
  "in the realm of", "in today's world", "in today's society",
  "in today's fast-paced", "as we navigate", "in an era of",
  "in a world where", "it is imperative", "as a result",
  "this article aims", "this paper aims", "this document aims",
  "it is undeniable", "undoubtedly", "it goes without saying",
  "needless to say", "as mentioned above", "as mentioned earlier",
  "first and foremost", "last but not least", "in light of",
  "with that being said", "that being said", "having said that",
  "in other words", "to put it simply", "to summarize",
  "in essence", "at its core", "it is crucial", "it is vital",
  "it is worth mentioning", "needless to say", "one must consider",
  "it can be argued", "it can be said", "it can be noted",
  "this highlights", "this underscores", "this demonstrates",
  "this illustrates", "this emphasizes", "this signifies",

  // Romanian
  "în concluzie", "de asemenea", "în plus", "cu toate acestea",
  "pe de altă parte", "este important să", "în acest context",
  "joacă un rol crucial", "joacă un rol important", "este esențial",
  "nu numai", "totodată", "prin urmare", "ca atare",
  "în ceea ce privește", "se poate afirma", "este demn de menționat",
  "în final", "mai mult decât atât", "cu alte cuvinte",
  "în esență", "nu în ultimul rând", "în lumina",
  "în era digitală", "în lumea modernă", "în lumea contemporană",
  "reprezintă o provocare", "reprezintă un aspect",
  "este necesar să", "este crucial să", "este vital să",
  "în primul rând", "în al doilea rând", "în ultimul rând",
  "astfel", "totodată", "prin urmare", "în consecință",
  "este important de menționat", "merită menționat",
  "joacă un rol", "are un impact", "are o influență",
  "în contextul actual", "în contextul modern",
  "în ziua de azi", "în societatea modernă",
  "este de remarcat", "este de subliniat",
  "fapt ce demonstrează", "ceea ce demonstrează",
];

const AI_TRANSITION_STARTS = [
  // English
  /^(however|therefore|thus|consequently|additionally|subsequently|furthermore|moreover|nevertheless|nonetheless|regardless|in conclusion|in summary|to summarize|ultimately|essentially|significantly|notably|importantly|interestingly|surprisingly|remarkably|crucially|critically)/i,
  // Romanian
  /^(însă|totuși|astfel|prin urmare|în consecință|de aceea|de asemenea|în plus|mai mult|totodată|în final|în concluzie|în rezumat|în esență|în primul rând|în al doilea rând)/i,
];

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/\b\w+\b/g) ?? [];
}

function typeTokenRatio(tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const unique = new Set(tokens);
  return unique.size / tokens.length;
}

function splitSentences(text: string): string[] {
  return text
    .replace(/([.!?])\s+/g, "$1\n")
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

function avgSentenceLength(sentences: string[]): number {
  if (!sentences.length) return 0;
  return sentences.reduce((acc, s) => acc + tokenize(s).length, 0) / sentences.length;
}

function sentenceLengthVariance(sentences: string[]): number {
  if (sentences.length < 2) return 0;
  const lengths = sentences.map((s) => tokenize(s).length);
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance =
    lengths.reduce((acc, l) => acc + Math.pow(l - mean, 2), 0) / lengths.length;
  return Math.sqrt(variance);
}

function countAIPhrases(text: string): number {
  const lower = text.toLowerCase();
  return AI_PHRASES.filter((p) => lower.includes(p)).length;
}

function passiveVoiceRatio(sentences: string[]): number {
  const passivePatterns = /\b(is|are|was|were|be|been|being|este|sunt|era|erau|fie|fost|fiind)\s+\w+([uă]t|ed)\b/gi;
  let count = 0;
  sentences.forEach((s) => {
    const matches = s.match(passivePatterns);
    if (matches) count += matches.length;
  });
  return count / Math.max(sentences.length, 1);
}

function scoreSentence(
  sentence: string,
  avgLen: number,
  aiPhraseCount: number
): number {
  const tokens = tokenize(sentence);
  const len = tokens.length;
  let score = 0;

  // Sentence length close to average = more AI-like (AI has very uniform sentences)
  const lengthDiff = Math.abs(len - avgLen) / Math.max(avgLen, 1);
  if (lengthDiff < 0.15) score += 25;
  else if (lengthDiff < 0.3) score += 12;

  // AI phrases in this sentence
  const lowerSent = sentence.toLowerCase();
  const phrasesInSent = AI_PHRASES.filter((p) => lowerSent.includes(p)).length;
  score += phrasesInSent * 25;

  // Passive voice
  const passive = /\b(is|are|was|were|be|been|being|este|sunt|era|erau|fie|fost|fiind)\s+\w+([uă]t|ed)\b/gi;
  if (passive.test(sentence)) score += 10;

  // AI-typical transition starts
  const startsWithTransition = AI_TRANSITION_STARTS.some((p) => p.test(sentence.trim()));
  if (startsWithTransition) score += 20;

  // Long formal sentence
  if (len > 25) score += 10;
  else if (len > 18) score += 5;

  return Math.min(score, 100);
}

export function analyzeText(text: string): AIDetectionResult {
  if (!text || text.trim().length < 20) {
    return { aiGenerated: 0, humanWritten: 100, mixed: 0, sentences: [], analyzed: true };
  }

  const sentences = splitSentences(text);
  if (sentences.length === 0) {
    return { aiGenerated: 0, humanWritten: 100, mixed: 0, sentences: [], analyzed: true };
  }

  const tokens = tokenize(text);
  const ttr = typeTokenRatio(tokens);
  const avgLen = avgSentenceLength(sentences);
  const stdDev = sentenceLengthVariance(sentences);
  const aiPhrases = countAIPhrases(text);
  const passiveRatio = passiveVoiceRatio(sentences);

  let globalScore = 0;

  // High vocabulary diversity = more AI-like (modern LLMs use varied vocab)
  if (ttr > 0.75) globalScore += 10;
  else if (ttr > 0.65) globalScore += 5;

  // Low sentence length variance = very uniform = AI
  const normalizedStdDev = stdDev / Math.max(avgLen, 1);
  if (normalizedStdDev < 0.2) globalScore += 25;
  else if (normalizedStdDev < 0.35) globalScore += 12;

  // AI phrases
  if (aiPhrases >= 4) globalScore += 30;
  else if (aiPhrases >= 2) globalScore += 18;
  else if (aiPhrases >= 1) globalScore += 10;

  // Passive voice
  if (passiveRatio > 0.25) globalScore += 15;
  else if (passiveRatio > 0.1) globalScore += 7;

  // High average sentence length
  if (avgLen > 22) globalScore += 12;
  else if (avgLen > 17) globalScore += 6;

  // Many sentences = structured document = more likely AI
  if (sentences.length > 10) globalScore += 8;
  else if (sentences.length > 5) globalScore += 4;

  globalScore = Math.min(globalScore, 95);

  // Per-sentence scoring
  const scoredSentences: AIDetectionSentence[] = sentences.map((s) => {
    const rawScore = scoreSentence(s, avgLen, aiPhrases);
    let label: "ai" | "human" | "mixed";
    if (rawScore >= 40) label = "ai";
    else if (rawScore >= 20) label = "mixed";
    else label = "human";
    return { text: s, score: label, confidence: rawScore };
  });

  const aiCount = scoredSentences.filter((s) => s.score === "ai").length;
  const mixedCount = scoredSentences.filter((s) => s.score === "mixed").length;
  const total = scoredSentences.length;

  const sentenceAiPct = (aiCount / total) * 100;
  const sentenceMixedPct = (mixedCount / total) * 100;

  // Blend global score with per-sentence analysis
  const blendedAI = Math.min(95, Math.round(globalScore * 0.45 + sentenceAiPct * 0.55));
  const blendedMixed = Math.round(sentenceMixedPct * 0.6);
  const blendedHuman = Math.max(0, 100 - blendedAI - blendedMixed);

  return {
    aiGenerated: blendedAI,
    humanWritten: blendedHuman,
    mixed: blendedMixed,
    sentences: scoredSentences,
    analyzed: true,
  };
}
