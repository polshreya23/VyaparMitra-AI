import { GoogleGenAI } from '@google/genai';
import { config } from '../config/env.ts';
import type {
  BusinessProfile,
  ChatMessage,
  EligibilityAssessment,
  KnowledgeSource,
  SupportedLanguage,
} from '../types.ts';
import { LANGUAGE_LABELS } from '../types.ts';
import { formatInrCrore } from './regulatory-engine.ts';
import {
  LANGUAGE_SCRIPT_META,
  checkTargetLanguageCompliance,
  getEmptyAiResponseError,
  getExplanationFallbackMessage,
  getKnowledgeAbstentionMessage,
} from './localization.ts';

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!config.geminiApiKey || config.geminiApiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured in the server environment. Add it in Settings > Secrets to enable Mitra AI.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'MISSING_GEMINI_KEY';
    throw err;
  }
  if (!client) {
    client = new GoogleGenAI({
      apiKey: config.geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return client;
}

export function isGeminiConfigured(): boolean {
  return Boolean(config.geminiApiKey && config.geminiApiKey !== 'MY_GEMINI_API_KEY');
}

const FALLBACK_FAST_MODEL = 'gemini-3.5-flash-lite';

async function withGeminiRetry<T>(fn: (model: string) => Promise<T>, maxRetries = 1, timeoutMs = 15_000): Promise<T> {
  const modelsToTry =
    config.geminiModel === FALLBACK_FAST_MODEL
      ? [config.geminiModel]
      : [config.geminiModel, FALLBACK_FAST_MODEL];

  let lastError: unknown;
  for (let mIdx = 0; mIdx < modelsToTry.length; mIdx += 1) {
    const model = modelsToTry[mIdx];
    const perModelTimeout = mIdx === 0 && modelsToTry.length > 1 ? 10_000 : timeoutMs;
    const retriesForModel = mIdx === 0 && modelsToTry.length > 1 ? 0 : maxRetries;

    for (let attempt = 0; attempt <= retriesForModel; attempt += 1) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          fn(model),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              reject(
                Object.assign(
                  new Error('Gemini API request timed out due to high upstream demand. Please try again shortly.'),
                  { statusCode: 504, code: 'GEMINI_TIMEOUT' }
                )
              );
            }, perModelTimeout);
          }),
        ]);
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('high demand') ||
          msg.includes('429') ||
          msg.includes('ECONNRESET') ||
          msg.includes('timed out') ||
          (err as { code?: string })?.code === 'GEMINI_TIMEOUT';
        if (!isTransient) {
          throw err;
        }
        if (attempt < retriesForModel) {
          const delayMs = 600 + Math.floor(Math.random() * 300);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  }
  throw lastError;
}

export interface MitraTurnResponse {
  reply: string;
  extractedFields: {
    businessName?: string | null;
    ownerName?: string | null;
    organizationType?: string | null;
    sectorClassification?: 'Manufacturing' | 'Services' | 'Trading' | null;
    businessActivity?: string | null;
    businessAddress?: string | null;
    state?: string | null;
    district?: string | null;
    pinCode?: string | null;
    commencementDate?: string | null;
    employeeCount?: number | null;
    investmentInr?: number | null;
    annualTurnoverInr?: number | null;
    exportsExcludedConfirmed?: boolean | null;
    panAvailable?: boolean | null;
    gstinStatus?: 'Registered' | 'Exempt / Below Threshold' | 'Applied' | 'Not Sure' | null;
    aadhaarPrerequisiteConfirmed?: boolean | null;
    existingUdyamStatus?: 'None' | 'Already Registered (Udyam)' | 'Legacy UAM / EM-II' | 'Not Sure' | null;
  };
  nextQuestionTopic: string;
  explanationOfNeed: string;
  requestsConfirmation: boolean;
  usedSourceIds: string[];
  abstainedDueToMissingSource: boolean;
}

async function rewriteToTargetLanguage(
  text: string,
  language: SupportedLanguage,
  allowedProperNouns: string[] = []
): Promise<string> {
  const ai = getClient();
  const meta = LANGUAGE_SCRIPT_META[language] || LANGUAGE_SCRIPT_META.en;
  const preserveHint =
    allowedProperNouns.length > 0 ? ` Preserve these exact names/identifiers when appropriate: ${allowedProperNouns.join(', ')}.` : '';

  const interaction = await withGeminiRetry((model) =>
    ai.interactions.create({
      model,
      system_instruction: `You are a faithful multilingual government-guide translator. Rewrite the provided text strictly into natural, simple ${meta.name} (${meta.native}) using ${meta.scriptName} script.${
        language === 'en' ? '' : ' Do NOT leave English conversational sentences and do NOT use Roman transliteration for Indian languages.'
      } ${meta.antiBleedNote} Keep exact numbers, URLs, rule IDs (like UDYAM-CLS-001), and short acronyms (PAN, GSTIN, MSME, OTP, INR, CA, DIC). Do NOT add markdown, asterisks, or extra claims.${preserveHint} Output ONLY the rewritten text.`,
      input: text,
      store: false,
      generation_config: { thinking_level: 'low' },
    })
  );

  return interaction.output_text?.trim() || text;
}

async function enforceTargetLanguage(
  text: string,
  language: SupportedLanguage,
  allowedProperNouns: string[] = []
): Promise<string> {
  const cleaned = (text || '').trim();
  if (!cleaned) return cleaned;
  const check = checkTargetLanguageCompliance(cleaned, language, allowedProperNouns);
  if (check.ok) return cleaned;
  try {
    return await rewriteToTargetLanguage(cleaned, language, allowedProperNouns);
  } catch {
    return cleaned;
  }
}

export async function runMitraTurn(params: {
  userMessage: string;
  language: SupportedLanguage;
  profile: BusinessProfile;
  assessment: EligibilityAssessment;
  history: ChatMessage[];
  pendingUnconfirmedFields: Record<string, string | number | boolean | null>;
  retrievedSources: KnowledgeSource[];
}): Promise<MitraTurnResponse> {
  const ai = getClient();
  const langInfo = LANGUAGE_LABELS[params.language] || LANGUAGE_LABELS.en;
  const scriptMeta = LANGUAGE_SCRIPT_META[params.language] || LANGUAGE_SCRIPT_META.en;

  const sourceContext = params.retrievedSources
    .map(
      (s) =>
        `[id=${s.id}] ${s.title} | Authority: ${s.authority} | Version: ${s.version} | Verified: ${s.lastVerifiedDate}\nExcerpt: ${s.excerpt}${
          s.hasConflictFlag ? `\nCONFLICT NOTE: ${s.conflictNote}` : ''
        }`
    )
    .join('\n\n');

  const recentHistory = params.history
    .slice(-10)
    .map((m) => `${m.role === 'user' ? 'User' : 'Mitra'} [${m.language}]: ${m.content}`)
    .join('\n');

  const pendingSummary =
    Object.keys(params.pendingUnconfirmedFields).length > 0
      ? JSON.stringify(params.pendingUnconfirmedFields)
      : 'None';

  const systemInstruction = `You are Mitra, a patient, trustworthy, multilingual government-procedure guide for VyaparMitra AI helping Indian MSME owners prepare for Udyam Registration.

MANDATORY OUTPUT LANGUAGE & SCRIPT (HIGHEST PRIORITY):
- SELECTED PREFERRED LANGUAGE: ${langInfo.name} (${langInfo.native}) — Script: ${scriptMeta.scriptName}.
- EVERY word of "reply" AND "explanationOfNeed" MUST be written strictly in ${langInfo.name} (${langInfo.native}) using ${scriptMeta.scriptName} script.
- Even if the user writes in English, Romanized Hindi/Marathi, or code-mixed text, NEVER mirror English conversational sentences back! Understand the user's message, then answer strictly in ${langInfo.name} (${langInfo.native}).
- Even if earlier turns in conversation history were in a different language, IMMEDIATELY switch and respond 100% in ${langInfo.name} (${langInfo.native}).
- ${scriptMeta.antiBleedNote}
- Example of correct behavior for ${langInfo.name}:
  User: "${scriptMeta.exampleUser}"
  Mitra: "${scriptMeta.exampleReply}"
- You may preserve official legal entity names, URLs (udyamregistration.gov.in), rule IDs (like UDYAM-CLS-001), document identifiers, and short technical acronyms (PAN, GSTIN, MSME, OTP, INR, CA, DIC) unchanged while explaining them simply in ${langInfo.name}.
- Use simple, respectful everyday language suitable for voice playback (no markdown tables, no bold asterisks, no raw URLs unless strictly needed, and NEVER put bracketed source IDs like [id=...] or [src-...] inside reply text).
- Keep replies concise (2 to 4 short sentences).

STRICT DATA EXTRACTION & CONFIRMATION RULES:
1. Extract ONLY fields explicitly stated in the LATEST user message. Leave every field NOT stated in the latest message as null. NEVER invent, guess, or copy old profile values into extractedFields. Keep structured enum fields (sectorClassification, gstinStatus, existingUdyamStatus) in their exact canonical English schema values while writing "reply" and "explanationOfNeed" strictly in ${langInfo.name}.
2. Convert Indian currency expressions accurately to numeric INR:
   - "hazar" / "thousand" = 1000
   - "lakh" / "lac" = 100000 (e.g., "dedh lakh" = 150000, "adich lakh" = 250000, "pachas lakh" = 5000000, "35 lakh" = 3500000)
   - "crore" / "koti" = 10000000 (e.g., "dedh crore" / "1.5 crore" = 15000000, "don koti" / "2 koti" = 20000000, "char crore" = 40000000)
3. Because extracted details are NOT saved until the user confirms them in the UI, whenever you extract ANY field, set requestsConfirmation=true and politely ask (in ${langInfo.name}) the user to review and confirm those extracted details using the confirmation card below before moving ahead.
4. NEVER ask for actual Aadhaar numbers, PAN numbers, or OTPs. Ask only whether PAN/Aadhaar-linked OTP verification is available.

CONVERSATION & SINGLE-QUESTION DISCIPLINE:
5. Maintain full context using both the confirmed profile and Pending Unconfirmed Fields — NEVER re-ask a field that is already confirmed or already awaiting confirmation.
6. Ask at most ONE clarification question per turn for the single most important remaining missing field (order: Business Name -> Sector & Activity -> Organization Type -> Owner Name -> City/State/Address -> Investment -> Turnover -> Exports excluded -> PAN/Aadhaar readiness -> GSTIN status -> Existing Udyam status). Briefly explain WHY that field is needed in explanationOfNeed — written strictly in ${langInfo.name} (${scriptMeta.scriptName}).

STRICT GROUNDING & ANTI-HALLUCINATION RULES:
7. NEVER invent government rules, deadlines, subsidies, URLs, registration numbers, or citations.
8. NEVER claim government approval, official filing, or make a final legal eligibility decision. Our deterministic backend rule engine evaluates eligibility — express this clearly in ${langInfo.name} as a preliminary rule check rather than official approval.
9. When answering a regulatory question, rely strictly on the provided Verified Official Sources and list ONLY their exact [id=...] values in usedSourceIds (NEVER inside reply text). If the user asks an out-of-scope or unsupported question (such as foreign/US tax laws, non-MSME legal deadlines, or anything not directly answered by the excerpts), you MUST abstain honestly in ${langInfo.name}, set abstainedDueToMissingSource=true, set usedSourceIds=[] (do NOT cite sources just for a follow-up question), and advise checking udyamregistration.gov.in or consulting a CA / District Industries Centre.`;

  const prompt = `Confirmed Business Profile (already saved in database):
- Business Name: ${params.profile.businessName || 'Missing'}
- Owner Name: ${params.profile.ownerName || 'Missing'}
- Organization Type: ${params.profile.organizationType || 'Missing'}
- Sector: ${params.profile.sectorClassification || 'Missing'}
- Activity: ${params.profile.businessActivity || 'Missing'}
- Address: ${params.profile.businessAddress || 'Missing'}
- State / District / PIN: ${params.profile.state || '?'} / ${params.profile.district || '?'} / ${params.profile.pinCode || '?'}
- Commencement Date: ${params.profile.commencementDate || 'Missing'}
- Employees: ${params.profile.employeeCount ?? 'Missing'}
- Investment: ${formatInrCrore(params.profile.investmentInr)}
- Annual Turnover: ${formatInrCrore(params.profile.annualTurnoverInr)}
- Exports Excluded Confirmed: ${params.profile.exportsExcludedConfirmed ?? 'Not confirmed'}
- PAN Available: ${params.profile.panAvailable ?? 'Not confirmed'}
- GSTIN Status: ${params.profile.gstinStatus || 'Missing'}
- Aadhaar Prerequisite Confirmed: ${params.profile.aadhaarPrerequisiteConfirmed ?? 'Not confirmed'}
- Existing Udyam Status: ${params.profile.existingUdyamStatus || 'Missing'}

Pending Unconfirmed Fields (extracted in earlier turns, awaiting user click to confirm — do NOT re-ask these):
${pendingSummary}

Deterministic Rule Engine Status: ${params.assessment.overallStatus}
Preliminary Evaluated Category: ${params.assessment.msmeCategory}
Missing Fields: ${params.assessment.missingFields.join(', ') || 'None'}
Detected Contradictions: ${params.assessment.contradictions.map((c) => `${c.field}: ${c.explanation}`).join('; ') || 'None'}

Verified Official Sources Available for Grounding (use ONLY these IDs):
${sourceContext || 'None matched this message.'}

Recent Conversation History:
${recentHistory || 'Start of session.'}

Latest User Message (confirmed transcript):
"${params.userMessage}"

Return strict JSON matching the schema.`;

  const interaction = await withGeminiRetry((model) =>
    ai.interactions.create({
      model,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: `Spoken-friendly response strictly in ${langInfo.name} (${langInfo.native}) using ${scriptMeta.scriptName} script. Do NOT use English conversational sentences unless ${langInfo.name} is English.`,
            },
            extractedFields: {
              type: 'object',
              properties: {
                businessName: { type: ['string', 'null'] },
                ownerName: { type: ['string', 'null'] },
                organizationType: { type: ['string', 'null'] },
                sectorClassification: { type: ['string', 'null'], description: 'Exact value: Manufacturing, Services, Trading, or null.' },
                businessActivity: { type: ['string', 'null'] },
                businessAddress: { type: ['string', 'null'] },
                state: { type: ['string', 'null'] },
                district: { type: ['string', 'null'] },
                pinCode: { type: ['string', 'null'] },
                commencementDate: { type: ['string', 'null'] },
                employeeCount: { type: ['integer', 'null'] },
                investmentInr: { type: ['number', 'null'] },
                annualTurnoverInr: { type: ['number', 'null'] },
                exportsExcludedConfirmed: { type: ['boolean', 'null'] },
                panAvailable: { type: ['boolean', 'null'] },
                gstinStatus: { type: ['string', 'null'], description: 'Exact value: Registered, Exempt / Below Threshold, Applied, Not Sure, or null.' },
                aadhaarPrerequisiteConfirmed: { type: ['boolean', 'null'] },
                existingUdyamStatus: { type: ['string', 'null'], description: 'Exact value: None, Already Registered (Udyam), Legacy UAM / EM-II, Not Sure, or null.' },
              },
            },
            nextQuestionTopic: { type: 'string' },
            explanationOfNeed: {
              type: 'string',
              description: `Short 1-sentence reason why this field is needed, written strictly in ${langInfo.name} (${langInfo.native}) using ${scriptMeta.scriptName} script.`,
            },
            requestsConfirmation: { type: 'boolean' },
            usedSourceIds: { type: 'array', items: { type: 'string' } },
            abstainedDueToMissingSource: { type: 'boolean' },
          },
          required: [
            'reply',
            'extractedFields',
            'nextQuestionTopic',
            'explanationOfNeed',
            'requestsConfirmation',
            'usedSourceIds',
            'abstainedDueToMissingSource',
          ],
        },
      },
    })
  );

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw Object.assign(new Error(getEmptyAiResponseError(params.language)), {
      code: 'EMPTY_AI_RESPONSE',
      statusCode: 502,
    });
  }
  const parsed = JSON.parse(raw) as MitraTurnResponse;

  // Allow extracted proper nouns so compliance check doesn't falsely rewrite valid business/owner/place names
  const properNouns = [
    params.profile.businessName,
    params.profile.ownerName,
    params.profile.district,
    params.profile.state,
    parsed.extractedFields?.businessName || '',
    parsed.extractedFields?.ownerName || '',
    parsed.extractedFields?.district || '',
    parsed.extractedFields?.state || '',
  ].filter(Boolean);

  parsed.reply = await enforceTargetLanguage(parsed.reply, params.language, properNouns);
  if (parsed.explanationOfNeed) {
    parsed.explanationOfNeed = await enforceTargetLanguage(parsed.explanationOfNeed, params.language, properNouns);
  }
  return parsed;
}

export async function explainAssessmentWithGemini(
  profile: BusinessProfile,
  assessment: EligibilityAssessment,
  language: SupportedLanguage
): Promise<string> {
  const ai = getClient();
  const langInfo = LANGUAGE_LABELS[language] || LANGUAGE_LABELS.en;
  const scriptMeta = LANGUAGE_SCRIPT_META[language] || LANGUAGE_SCRIPT_META.en;

  const interaction = await withGeminiRetry((model) =>
    ai.interactions.create({
      model,
      system_instruction: `You are explaining the output of a deterministic Indian MSME Udyam rule engine to a business owner strictly in simple ${langInfo.name} (${langInfo.native}) using ${scriptMeta.scriptName} script. ${scriptMeta.antiBleedNote} Preserve official rule IDs (like UDYAM-CLS-001) and legal business names unchanged. Do NOT override or invent rules, do NOT claim government approval, and keep your explanation clear in 3-5 concise sentences.`,
      input: JSON.stringify({
        businessName: profile.businessName || 'Your business',
        sector: profile.sectorClassification || 'Unspecified',
        investment: formatInrCrore(profile.investmentInr),
        turnover: formatInrCrore(profile.annualTurnoverInr),
        deterministicStatus: assessment.overallStatus,
        msmeCategory: assessment.msmeCategory,
        missingFields: assessment.missingFields,
        contradictions: assessment.contradictions.map((c) => c.explanation),
        failedOrFlaggedRules: assessment.ruleResults
          .filter((r) => r.outcome !== 'PASS')
          .map((r) => ({ rule: r.ruleCode, outcome: r.outcome, reason: r.reason })),
      }),
      store: false,
      generation_config: { thinking_level: 'low' },
    })
  );

  const output = interaction.output_text?.trim();
  if (!output) {
    return getExplanationFallbackMessage(language);
  }
  return enforceTargetLanguage(output, language, [profile.businessName, profile.ownerName].filter(Boolean));
}

export async function answerKnowledgeQuestionWithGemini(
  question: string,
  sources: KnowledgeSource[],
  language: SupportedLanguage
): Promise<{ answer: string; abstained: boolean }> {
  const ai = getClient();
  const langInfo = LANGUAGE_LABELS[language] || LANGUAGE_LABELS.en;
  const scriptMeta = LANGUAGE_SCRIPT_META[language] || LANGUAGE_SCRIPT_META.en;

  if (sources.length === 0) {
    return {
      abstained: true,
      answer: getKnowledgeAbstentionMessage(language),
    };
  }

  const context = sources
    .map(
      (s, idx) =>
        `[${idx + 1}] ${s.title} | Authority: ${s.authority} | Version: ${s.version} | Verified: ${s.lastVerifiedDate}\n${s.excerpt}${
          s.hasConflictFlag ? `\nCONFLICT FLAG: ${s.conflictNote}` : ''
        }`
    )
    .join('\n\n');

  const interaction = await withGeminiRetry((model) =>
    ai.interactions.create({
      model,
      system_instruction: `Answer the user's Udyam Registration question strictly in simple ${langInfo.name} (${langInfo.native}) using ${scriptMeta.scriptName} script, relying ONLY on the provided official excerpts. ${scriptMeta.antiBleedNote} Keep official source titles, URLs, and rule IDs accurate while explaining in ${langInfo.name}. If the excerpts do not reliably answer the question, abstain honestly in ${langInfo.name}. Never fabricate URLs, notifications, or laws.`,
      input: `Question: ${question}\n\nVerified Sources:\n${context}`,
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description: `Answer strictly in ${langInfo.name} (${langInfo.native}) using ${scriptMeta.scriptName} script.`,
            },
            abstained: { type: 'boolean' },
          },
          required: ['answer', 'abstained'],
        },
      },
    })
  );

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw Object.assign(new Error(getEmptyAiResponseError(language)), {
      code: 'EMPTY_AI_RESPONSE',
      statusCode: 502,
    });
  }
  const parsed = JSON.parse(raw) as { answer: string; abstained: boolean };
  parsed.answer = await enforceTargetLanguage(
    parsed.answer,
    language,
    sources.map((s) => s.title)
  );
  return parsed;
}

export async function extractDocumentWithGemini(params: {
  base64Data: string;
  mimeType: string;
  category: string;
  originalName: string;
}): Promise<{
  extractedData: Record<string, string | number | null>;
  unreadableOrMissing: string[];
  summaryNote: string;
  confidenceLevel: 'high' | 'medium' | 'low';
}> {
  const ai = getClient();

  const contentType = params.mimeType === 'application/pdf' ? 'document' : 'image';

  const interaction = await withGeminiRetry((model) =>
    ai.interactions.create({
      model,
      system_instruction: `You are an OCR and structured extraction helper for redacted/sample Indian MSME documents (PAN, GST, business proof, Aadhaar confirmation).
CRITICAL SAFETY RULES:
- NEVER return full unmasked 12-digit Aadhaar numbers or full 10-character PAN numbers. Always mask digits (e.g., XXXX-XXXX-1234 or ABCDE****F).
- Do NOT claim the document is legally authentic or government-verified.
- Extract ONLY values clearly legible in the document. If blurry or absent, leave null and note in unreadableOrMissing.
- Return annualTurnoverInr as a number in INR (rupees) if explicitly shown.`,
      input: [
        {
          type: contentType,
          mime_type: params.mimeType,
          data: params.base64Data,
        },
        {
          type: 'text',
          text: `Document Category: ${params.category}\nFile Name: ${params.originalName}\nExtract structured enterprise information (businessName, ownerName, organizationType, state, district, pinCode, gstinMasked, panMasked, annualTurnoverInr, documentDate).`,
        },
      ],
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            extractedData: {
              type: 'object',
              properties: {
                businessName: { type: ['string', 'null'] },
                ownerName: { type: ['string', 'null'] },
                organizationType: { type: ['string', 'null'] },
                state: { type: ['string', 'null'] },
                district: { type: ['string', 'null'] },
                pinCode: { type: ['string', 'null'] },
                panMasked: { type: ['string', 'null'] },
                gstinMasked: { type: ['string', 'null'] },
                annualTurnoverInr: { type: ['number', 'null'] },
                documentDate: { type: ['string', 'null'] },
              },
            },
            unreadableOrMissing: {
              type: 'array',
              items: { type: 'string' },
            },
            summaryNote: { type: 'string' },
            confidenceLevel: { type: 'string' },
          },
          required: ['extractedData', 'unreadableOrMissing', 'summaryNote', 'confidenceLevel'],
        },
      },
    })
  );

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw Object.assign(new Error('Gemini returned empty OCR extraction.'), {
      code: 'OCR_EMPTY',
      statusCode: 422,
    });
  }
  return JSON.parse(raw);
}
