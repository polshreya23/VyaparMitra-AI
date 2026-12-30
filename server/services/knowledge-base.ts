import { db } from '../db/database.ts';
import type { KnowledgeSource } from '../types.ts';

export interface RetrievedSourceResult {
  source: KnowledgeSource;
  score: number;
}

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'on', 'at', 'for', 'to', 'of', 'a', 'an', 'and', 'or', 'my', 'i', 'me',
  'what', 'how', 'can', 'do', 'does', 'need', 'have', 'are', 'with', 'about', 'this',
  'that', 'from', 'it', 'be', 'am', 'will', 'please', 'tell', 'explain',
  // Common Hinglish / Marathi-English filler words
  'hai', 'hain', 'kya', 'mera', 'meri', 'mere', 'apna', 'apni', 'karna', 'chahiye', 'aur', 'mein',
  'majha', 'majhi', 'aahe', 'mala', 'karaycha', 'kase', 'kiti', 'hota', 'hote', 'aani', 'ani', 'pahije', 'kay',
]);

// Code-mixed Hindi/Marathi -> canonical English regulatory keywords for reliable RAG matching
const MULTILINGUAL_SYNONYMS: Record<string, string[]> = {
  nivesh: ['investment', 'machinery', 'plant'],
  guntavnuk: ['investment', 'machinery', 'plant'],
  guuntavnuk: ['investment', 'machinery', 'plant'],
  mahasul: ['turnover'],
  uladhal: ['turnover'],
  vikri: ['turnover'],
  utpann: ['turnover'],
  utpadan: ['manufacturing'],
  karkhana: ['manufacturing'],
  seva: ['services'],
  niryat: ['export', 'exports'],
  videshi: ['export', 'exports'],
  shulk: ['free'],
  mofat: ['free'],
  paisa: ['free'],
  fees: ['free'],
  fee: ['free'],
  pramanpatra: ['certificate', 'registration'],
  nondni: ['registration', 'udyam'],
  panjikaran: ['registration', 'udyam'],
  sukshma: ['micro'],
  chhota: ['micro', 'small'],
  laghu: ['small'],
  madhyam: ['medium'],
  madyam: ['medium'],
  vyapari: ['trading', 'retail', 'wholesale'],
  dukan: ['trading', 'retail', 'shop'],
  kar: ['tax', 'gst', 'gstin'],
  dastavej: ['document', 'pan', 'aadhaar'],
  kagazpatra: ['document', 'pan', 'aadhaar'],
  adhar: ['aadhaar'],
  aadhar: ['aadhaar'],
  marathi: [],
  eligibility: ['eligibility', 'classification', 'micro', 'small', 'medium'],
  patrata: ['eligibility', 'classification'],
  maryaada: ['limit', 'threshold', 'classification'],
  maryada: ['limit', 'threshold', 'classification'],
  seema: ['limit', 'threshold', 'classification'],
  hadd: ['limit', 'threshold', 'classification'],
};

function expandMultilingualTokens(query: string): string[] {
  const baseTokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const expanded = new Set<string>(baseTokens);
  for (const tok of baseTokens) {
    const mapped = MULTILINGUAL_SYNONYMS[tok];
    if (mapped) {
      mapped.forEach((m) => expanded.add(m));
    }
  }
  // Devanagari quick checks for high-value regulatory concepts
  if (/निवेश|गुंतवणूक/.test(query)) expanded.add('investment');
  if (/टर्नओवर|उलाढाल|विक्री/.test(query)) expanded.add('turnover');
  if (/निर्यात/.test(query)) expanded.add('export');
  if (/आधार/.test(query)) expanded.add('aadhaar');
  if (/पैन|पॅन/.test(query)) expanded.add('pan');
  if (/जीएसटी/.test(query)) expanded.add('gstin');
  if (/उद्यम|नोंदणी|रजिस्ट्रेशन/.test(query)) expanded.add('udyam');
  if (/फीस|शुल्क|मोफत|फ्री/.test(query)) expanded.add('free');
  if (/मर्यादा|सीमा|पात्रता/.test(query)) expanded.add('eligibility');
  if (/सूक्ष्म/.test(query)) expanded.add('micro');
  if (/लघु/.test(query)) expanded.add('small');
  if (/मध्यम/.test(query)) expanded.add('medium');
  if (/ट्रेडिंग|व्यापार|दुकान/.test(query)) expanded.add('trading');

  return Array.from(expanded);
}

export function retrieveRelevantSources(query: string, limit = 3): RetrievedSourceResult[] {
  const sources = db.listKnowledgeSources();
  const tokens = expandMultilingualTokens(query);

  if (tokens.length === 0) {
    return [];
  }

  const scored: RetrievedSourceResult[] = sources.map((source) => {
    const haystack = `${source.title} ${source.topicTags.join(' ')} ${source.excerpt}`.toLowerCase();
    let score = 0;

    for (const token of tokens) {
      if (source.topicTags.some((tag) => tag.toLowerCase().includes(token))) {
        score += 4;
      }
      if (source.title.toLowerCase().includes(token)) {
        score += 2.5;
      }
      if (haystack.includes(token)) {
        score += 1;
      }
    }

    return { source, score };
  });

  return scored
    .filter((item) => item.score >= 2.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function buildSourceCitations(results: RetrievedSourceResult[]) {
  return results.map(({ source }) => ({
    title: source.title,
    url: source.url,
    lastVerifiedDate: source.lastVerifiedDate,
    version: source.version,
  }));
}
