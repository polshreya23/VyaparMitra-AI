import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import multer from 'multer';
import { z } from 'zod';
import { config } from './server/config/env.ts';
import { db } from './server/db/database.ts';
import { seedDatabaseIfEmpty } from './server/db/seed.ts';
import {
  answerKnowledgeQuestionWithGemini,
  explainAssessmentWithGemini,
  isGeminiConfigured,
  runMitraTurn,
} from './server/services/gemini.ts';
import { buildSourceCitations, retrieveRelevantSources } from './server/services/knowledge-base.ts';
import { evaluateEligibility, sanitizeSensitiveValue } from './server/services/regulatory-engine.ts';
import { buildPersonalizedGuidance } from './server/services/guidance.ts';
import { buildMockApplication } from './server/services/mock-application.ts';
import { buildEscalationCase } from './server/services/escalation.ts';
import {
  generateChecklistPdf,
  generateDecisionPackPdf,
  generateEscalationPdf,
  generateMockApplicationPdf,
} from './server/services/decision-pack.ts';
import {
  compareDocumentAgainstProfile,
  processUploadedDocument,
  resolveSafeUploadPath,
} from './server/services/document-processor.ts';
import { DEMO_SCENARIOS, loadScenarioIntoProfile } from './server/services/scenarios.ts';
import {
  getClearedGreeting,
  getInitialGreeting,
  getPrivacyMaskNotice,
  getScenarioGreeting,
  getWorkspaceResetGreeting,
  isAutoGreetingMessage,
} from './server/services/localization.ts';
import { getMarathiTtsStatus, synthesizeMarathiSpeech } from './server/services/tts.ts';
import type { BusinessProfile, DocumentCategory, KnowledgeSource, SupportedLanguage, UploadedDocument } from './server/types.ts';

const SupportedLanguageSchema = z.enum(['en', 'hi', 'mr', 'gu', 'ta', 'te', 'bn', 'kn']);

// Ensure upload dir & seeded database exist on boot
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}
seedDatabaseIfEmpty();

const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadDir),
  filename: (_req, file, cb) => {
    const ext = file.mimetype === 'application/pdf' ? '.pdf' : file.mimetype === 'image/png' ? '.png' : '.jpg';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Only PDF, JPG, and PNG files are allowed (max 5 MB).'));
      return;
    }
    cb(null, true);
  },
});

function getActiveProfile(): BusinessProfile {
  const activeId = db.getState('active_profile_id') || 'default-profile';
  const found = db.getProfile(activeId);
  if (found) return found;
  const all = db.listProfiles();
  if (all.length > 0) {
    db.setState('active_profile_id', all[0].id);
    return all[0];
  }
  seedDatabaseIfEmpty();
  return db.getProfile('default-profile')!;
}

const ProfileUpdateSchema = z.object({
  businessName: z.string().max(160).optional(),
  ownerName: z.string().max(120).optional(),
  organizationType: z.string().max(100).optional(),
  businessActivity: z.string().max(400).optional(),
  sectorClassification: z.enum(['Manufacturing', 'Services', 'Trading', '']).optional(),
  businessAddress: z.string().max(300).optional(),
  state: z.string().max(80).optional(),
  district: z.string().max(80).optional(),
  pinCode: z.string().max(12).optional(),
  commencementDate: z.string().max(30).optional(),
  employeeCount: z.number().int().min(0).max(1_000_000).nullable().optional(),
  investmentInr: z.number().min(0).max(100_000_000_000).nullable().optional(),
  annualTurnoverInr: z.number().min(0).max(500_000_000_000).nullable().optional(),
  exportsExcludedConfirmed: z.boolean().nullable().optional(),
  panAvailable: z.boolean().nullable().optional(),
  panMaskedPlaceholder: z.string().max(60).optional(),
  gstinStatus: z.enum(['Registered', 'Exempt / Below Threshold', 'Applied', 'Not Sure', '']).optional(),
  gstinMaskedPlaceholder: z.string().max(60).optional(),
  aadhaarPrerequisiteConfirmed: z.boolean().nullable().optional(),
  existingUdyamStatus: z.enum(['None', 'Already Registered (Udyam)', 'Legacy UAM / EM-II', 'Not Sure', '']).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'mr', 'gu', 'ta', 'te', 'bn', 'kn']).optional(),
});

function formatApiError(err: unknown): { status: number; message: string; code: string } {
  const e = err as { statusCode?: number; status?: number; message?: string; code?: string };
  const msg = e?.message || 'Unexpected server error';
  if (e?.code === 'MISSING_GEMINI_KEY') {
    return { status: 503, message: msg, code: 'MISSING_GEMINI_KEY' };
  }
  if (e?.code === 'CONSENT_REQUIRED') {
    return { status: 400, message: msg, code: 'CONSENT_REQUIRED' };
  }
  if (e?.code === 'EMPTY_AI_RESPONSE' || e?.code === 'OCR_EMPTY') {
    return { status: e?.statusCode || 422, message: msg, code: e.code };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 400,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      code: 'GEMINI_AUTH_ERROR',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait briefly and try again.',
      code: 'GEMINI_RATE_LIMIT',
    };
  }
  if (
    msg.toLowerCase().includes('no pages') ||
    msg.includes('INVALID_ARGUMENT') ||
    msg.toLowerCase().includes('unable to process input')
  ) {
    return {
      status: 400,
      message: 'The uploaded document appears empty, corrupted, or unreadable. Please upload a valid PDF, JPG, or PNG.',
      code: 'OCR_INVALID_DOCUMENT',
    };
  }
  if ((e?.statusCode || e?.status || 500) >= 500) {
    console.error('[VyaparMitra API Error]', msg);
    return {
      status: e?.statusCode || e?.status || 500,
      message: 'An unexpected server error occurred. Please try again.',
      code: e?.code || 'INTERNAL_SERVER_ERROR',
    };
  }
  return { status: e?.statusCode || e?.status || 400, message: msg, code: e?.code || 'REQUEST_FAILED' };
}

function getFullWorkspacePayload() {
  const profile = getActiveProfile();
  const documents = db.listDocuments(profile.id);
  const assessment = evaluateEligibility(profile, documents);
  const guidance = buildPersonalizedGuidance(profile, assessment, documents);
  const messages = db.listMessages(profile.id);
  const escalations = db.listEscalations(profile.id);
  const history = db.getAssessmentHistory(profile.id, 6);
  const rules = db.listRules();
  const sources = db.listKnowledgeSources();

  return {
    profile,
    documents,
    assessment,
    guidance,
    messages,
    escalations,
    assessmentHistory: history,
    rules,
    knowledgeSources: sources,
    aiConfigured: isGeminiConfigured(),
    activeModel: config.geminiModel,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Lightweight security headers without blocking AI Studio iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & workspace bootstrap
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: isGeminiConfigured(), model: config.geminiModel });
  });

  // Google Cloud Text-to-Speech (Marathi Chirp 3: HD)
  app.get('/api/tts/status', (_req, res) => {
    res.json(getMarathiTtsStatus());
  });

  app.post('/api/tts/marathi', async (req, res) => {
    try {
      const schema = z.object({
        text: z.string().min(1).max(3000),
        voice: z
          .enum(['mr-IN-Chirp3-HD-Aoede', 'mr-IN-Chirp3-HD-Kore', 'mr-IN-Chirp3-HD-Charon'])
          .optional(),
      });
      const parsed = schema.parse(req.body);
      const result = await synthesizeMarathiSpeech(parsed.text, parsed.voice);
      res.setHeader('Content-Type', result.contentType);
      res.setHeader('Content-Length', String(result.audioBuffer.byteLength));
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('X-TTS-Voice', result.voice);
      res.setHeader('X-TTS-Language', result.languageCode);
      res.setHeader('X-TTS-Cached', result.cached ? '1' : '0');
      res.setHeader('X-TTS-Input-Mode', result.inputMode);
      res.send(result.audioBuffer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: 'Invalid Marathi TTS request payload.', code: 'TTS_BAD_REQUEST' });
        return;
      }
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code || 'TTS_UNAVAILABLE' });
    }
  });

  app.get('/api/workspace', (_req, res) => {
    res.json(getFullWorkspacePayload());
  });

  // Business Profile routes
  app.get('/api/profile', (_req, res) => {
    res.json(getActiveProfile());
  });

  app.put('/api/profile', (req, res) => {
    try {
      const parsed = ProfileUpdateSchema.parse(req.body);
      const current = getActiveProfile();
      const now = new Date().toISOString();
      const sanitizedNotices: string[] = [];

      const updated: BusinessProfile = { ...current, fieldMeta: { ...current.fieldMeta }, updatedAt: now };

      for (const [key, rawVal] of Object.entries(parsed)) {
        if (rawVal === undefined) continue;
        let value = rawVal;
        if (typeof value === 'string') {
          const check = sanitizeSensitiveValue(value);
          value = check.value;
          if (check.wasMasked) {
            sanitizedNotices.push(`Sensitive number detected in "${key}" and automatically masked for privacy.`);
          }
        }
        (updated as unknown as Record<string, unknown>)[key] = value;
        if (key !== 'preferredLanguage') {
          updated.fieldMeta[key] = {
            source: value !== null && String(value).trim() !== '' ? 'user-confirmed' : 'missing',
            confirmed: value !== null && String(value).trim() !== '',
            updatedAt: now,
          };
        }
      }

      db.saveProfile(updated);

      // Re-localize the initial/scenario/reset auto-greeting immediately when language changes and no user turns exist yet
      if (parsed.preferredLanguage) {
        const existingMsgs = db.listMessages(updated.id);
        const hasUserTurns = existingMsgs.some((m) => m.role === 'user');
        if (!hasUserTurns && existingMsgs.length === 1 && existingMsgs[0].role === 'assistant') {
          const msg = existingMsgs[0];
          if (isAutoGreetingMessage(msg.content)) {
            const activeScenario = updated.activeScenarioId
              ? DEMO_SCENARIOS.find((s) => s.id === updated.activeScenarioId)
              : undefined;
            const nextGreeting = activeScenario
              ? getScenarioGreeting(updated.preferredLanguage, activeScenario.number, activeScenario.businessName)
              : msg.content.startsWith('Workspace reset.')
              ? getWorkspaceResetGreeting(updated.preferredLanguage)
              : msg.content.startsWith('Conversation cleared.')
              ? getClearedGreeting(updated.preferredLanguage)
              : getInitialGreeting(updated.preferredLanguage);
            db.updateMessageContent(msg.id, nextGreeting, updated.preferredLanguage);
          }
        }
      }

      const docs = db.listDocuments(updated.id);
      const previousHistory = db.getAssessmentHistory(updated.id, 1);
      const prevAssessment = previousHistory[0]?.assessment as { msmeCategory?: string; overallStatus?: string } | undefined;
      const assessment = evaluateEligibility(updated, docs);
      db.recordAssessment(assessment.id, updated.id, assessment.overallStatus, assessment.msmeCategory, JSON.stringify(assessment), now);

      res.json({
        profile: updated,
        assessment,
        guidance: buildPersonalizedGuidance(updated, assessment, docs),
        messages: db.listMessages(updated.id),
        previousSummary: prevAssessment ?? null,
        sanitizedNotices,
      });
    } catch (err) {
      const message = err instanceof z.ZodError ? err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') : 'Invalid profile update';
      res.status(400).json({ error: message, code: 'INVALID_PROFILE_UPDATE' });
    }
  });

  // Reset active profile to blank slate
  app.post('/api/profile/reset', (_req, res) => {
    const current = getActiveProfile();
    const now = new Date().toISOString();
    const existingDocs = db.clearDocumentsForProfile(current.id);
    for (const d of existingDocs) {
      if (!d.storedFileName.startsWith('scenario-virtual-')) {
        try {
          const p = resolveSafeUploadPath(d.storedFileName);
          if (fs.existsSync(p)) fs.unlinkSync(p);
        } catch {
          // ignore cleanup failure
        }
      }
    }

    const blank: BusinessProfile = {
      id: current.id,
      businessName: '',
      ownerName: '',
      organizationType: '',
      businessActivity: '',
      sectorClassification: '',
      businessAddress: '',
      state: '',
      district: '',
      pinCode: '',
      commencementDate: '',
      employeeCount: null,
      investmentInr: null,
      annualTurnoverInr: null,
      exportsExcludedConfirmed: null,
      panAvailable: null,
      panMaskedPlaceholder: '',
      gstinStatus: '',
      gstinMaskedPlaceholder: '',
      aadhaarPrerequisiteConfirmed: null,
      existingUdyamStatus: '',
      preferredLanguage: current.preferredLanguage,
      activeScenarioId: null,
      fieldMeta: {},
      createdAt: current.createdAt,
      updatedAt: now,
    };
    db.saveProfile(blank);
    db.clearAssessmentHistory(current.id);
    db.clearEscalations(current.id);
    db.clearMessages(current.id);
    db.saveMessage({
      id: crypto.randomUUID(),
      profileId: current.id,
      role: 'assistant',
      content: getWorkspaceResetGreeting(current.preferredLanguage),
      language: current.preferredLanguage,
      wasVoice: false,
      createdAt: now,
    });
    res.json(getFullWorkspacePayload());
  });

  // Eligibility & Rule Engine routes
  app.get('/api/eligibility', (_req, res) => {
    const profile = getActiveProfile();
    const docs = db.listDocuments(profile.id);
    const assessment = evaluateEligibility(profile, docs);
    res.json({ assessment, history: db.getAssessmentHistory(profile.id, 8) });
  });

  app.post('/api/eligibility/explain', async (req, res) => {
    try {
      const profile = getActiveProfile();
      const langParsed = SupportedLanguageSchema.safeParse(req.body?.language);
      const language: SupportedLanguage = langParsed.success ? langParsed.data : (profile.preferredLanguage || 'en');
      const docs = db.listDocuments(profile.id);
      const assessment = evaluateEligibility(profile, docs);
      const explanation = await explainAssessmentWithGemini(profile, assessment, language);
      res.json({ explanation, assessment });
    } catch (err) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  app.get('/api/rules', (_req, res) => {
    res.json(db.listRules());
  });

  app.put('/api/rules/:ruleCode/thresholds', (req, res) => {
    try {
      const schema = z.object({
        microMaxInvestmentInr: z.number().positive(),
        microMaxTurnoverInr: z.number().positive(),
        smallMaxInvestmentInr: z.number().positive(),
        smallMaxTurnoverInr: z.number().positive(),
        mediumMaxInvestmentInr: z.number().positive(),
        mediumMaxTurnoverInr: z.number().positive(),
      });
      const parsed = schema.parse(req.body);
      const rules = db.listRules();
      const target = rules.find((r) => r.ruleCode === req.params.ruleCode);
      if (!target) {
        res.status(404).json({ error: 'Rule not found', code: 'RULE_NOT_FOUND' });
        return;
      }
      target.configJson = {
        ...target.configJson,
        micro: { maxInvestmentInr: parsed.microMaxInvestmentInr, maxTurnoverInr: parsed.microMaxTurnoverInr },
        small: { maxInvestmentInr: parsed.smallMaxInvestmentInr, maxTurnoverInr: parsed.smallMaxTurnoverInr },
        medium: { maxInvestmentInr: parsed.mediumMaxInvestmentInr, maxTurnoverInr: parsed.mediumMaxTurnoverInr },
      };
      target.lastVerifiedDate = new Date().toISOString().slice(0, 10);
      const baseVer = target.version.replace(/(-custom)+$/, '');
      const matchesDefault =
        parsed.microMaxInvestmentInr === 25_000_000 &&
        parsed.microMaxTurnoverInr === 100_000_000 &&
        parsed.smallMaxInvestmentInr === 250_000_000 &&
        parsed.smallMaxTurnoverInr === 1_000_000_000 &&
        parsed.mediumMaxInvestmentInr === 1_250_000_000 &&
        parsed.mediumMaxTurnoverInr === 5_000_000_000;
      target.version = matchesDefault ? baseVer : `${baseVer}-custom`;
      db.upsertRule(target);
      res.json({ rule: target, workspace: getFullWorkspacePayload() });
    } catch (err) {
      const msg = err instanceof z.ZodError ? 'Invalid threshold values.' : (err instanceof Error ? err.message : 'Invalid thresholds');
      res.status(400).json({ error: msg, code: 'INVALID_THRESHOLDS' });
    }
  });

  // Knowledge Base / RAG routes
  app.get('/api/knowledge', (_req, res) => {
    res.json(db.listKnowledgeSources());
  });

  app.post('/api/knowledge', (req, res) => {
    try {
      const schema = z.object({
        title: z.string().min(4).max(200),
        url: z.string().url().refine((u) => u.startsWith('https://') || u.startsWith('http://'), 'Must be http/https URL'),
        authority: z.string().min(2).max(160),
        version: z.string().min(1).max(30),
        effectiveDate: z.string().min(4).max(30),
        lastVerifiedDate: z.string().min(4).max(30),
        verificationStatus: z.enum(['verified', 'conditional', 'needs-human-verification']),
        statutoryStatus: z.enum(['enacted', 'commenced', 'uncommenced', 'superseded']).optional(),
        sourceReference: z.string().max(160).optional(),
        topicTags: z.array(z.string()).default([]),
        excerpt: z.string().min(20).max(2500),
        hasConflictFlag: z.boolean().default(false),
        conflictNote: z.string().max(400).optional(),
      });
      const parsed = schema.parse(req.body);
      const source: KnowledgeSource = {
        id: `src-${crypto.randomUUID().slice(0, 8)}`,
        ...parsed,
        createdAt: new Date().toISOString(),
      };
      db.upsertKnowledgeSource(source);
      res.status(201).json(source);
    } catch (err) {
      const msg = err instanceof z.ZodError ? 'Invalid knowledge source payload.' : (err instanceof Error ? err.message : 'Invalid knowledge source payload');
      res.status(400).json({ error: msg, code: 'KNOWLEDGE_INVALID_PAYLOAD' });
    }
  });

  app.delete('/api/knowledge/:id', (req, res) => {
    db.deleteKnowledgeSource(req.params.id);
    res.json({ ok: true });
  });

  app.post('/api/knowledge/ask', async (req, res) => {
    try {
      const profile = getActiveProfile();
      const question = String(req.body?.question || '').trim();
      const langParsed = SupportedLanguageSchema.safeParse(req.body?.language);
      const language: SupportedLanguage = langParsed.success ? langParsed.data : (profile.preferredLanguage || 'en');
      if (!question) {
        res.status(400).json({ error: 'Please enter a question.', code: 'QUESTION_REQUIRED' });
        return;
      }
      const hits = retrieveRelevantSources(question, 3);
      const result = await answerKnowledgeQuestionWithGemini(
        question,
        hits.map((h) => h.source),
        language
      );
      res.json({
        answer: result.answer,
        abstained: result.abstained,
        citations: result.abstained ? [] : buildSourceCitations(hits),
        sources: result.abstained ? [] : hits.map((h) => h.source),
      });
    } catch (err) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // Mitra AI Assistant routes
  app.get('/api/assistant/messages', (_req, res) => {
    const profile = getActiveProfile();
    res.json(db.listMessages(profile.id));
  });

const ALLOWED_EXTRACTED_FIELDS = new Set([
  'businessName',
  'ownerName',
  'organizationType',
  'sectorClassification',
  'businessActivity',
  'businessAddress',
  'state',
  'district',
  'pinCode',
  'commencementDate',
  'employeeCount',
  'investmentInr',
  'annualTurnoverInr',
  'exportsExcludedConfirmed',
  'panAvailable',
  'gstinStatus',
  'aadhaarPrerequisiteConfirmed',
  'existingUdyamStatus',
]);

const NUMERIC_FIELDS = new Set(['employeeCount', 'investmentInr', 'annualTurnoverInr']);
const BOOLEAN_FIELDS = new Set(['exportsExcludedConfirmed', 'panAvailable', 'aadhaarPrerequisiteConfirmed']);

function normalizeExtractedField(
  key: string,
  val: unknown
): { value: string | number | boolean | null; wasMasked: boolean } {
  if (!ALLOWED_EXTRACTED_FIELDS.has(key) || val === null || val === undefined || val === '') {
    return { value: null, wasMasked: false };
  }

  if (NUMERIC_FIELDS.has(key)) {
    const num = typeof val === 'number' ? val : Number(String(val).replace(/,/g, '').trim());
    if (!Number.isFinite(num) || num < 0) return { value: null, wasMasked: false };
    if (key === 'employeeCount') {
      const count = Math.round(num);
      return { value: count <= 1_000_000 ? count : null, wasMasked: false };
    }
    if (key === 'investmentInr' && num > 100_000_000_000) return { value: null, wasMasked: false };
    if (key === 'annualTurnoverInr' && num > 500_000_000_000) return { value: null, wasMasked: false };
    return { value: num, wasMasked: false };
  }

  if (BOOLEAN_FIELDS.has(key)) {
    if (typeof val === 'boolean') return { value: val, wasMasked: false };
    const low = String(val).trim().toLowerCase();
    if (low === 'true' || low === 'yes' || low === 'haan' || low === 'ho') return { value: true, wasMasked: false };
    if (low === 'false' || low === 'no' || low === 'nahi') return { value: false, wasMasked: false };
    return { value: null, wasMasked: false };
  }

  const str = String(val).trim();
  if (!str) return { value: null, wasMasked: false };
  const low = str.toLowerCase();

  if (key === 'sectorClassification') {
    if (low.includes('manufactur') || low.includes('utpadan') || low.includes('karkhana')) {
      return { value: 'Manufacturing', wasMasked: false };
    }
    if (low.includes('service') || low.includes('seva')) {
      return { value: 'Services', wasMasked: false };
    }
    if (low.includes('trad') || low.includes('retail') || low.includes('wholesale') || low.includes('vyapar')) {
      return { value: 'Trading', wasMasked: false };
    }
    return { value: null, wasMasked: false };
  }

  if (key === 'gstinStatus') {
    if (low.includes('exempt') || low.includes('below')) return { value: 'Exempt / Below Threshold', wasMasked: false };
    if (low.includes('applied') || low.includes('pending')) return { value: 'Applied', wasMasked: false };
    if (low.includes('not sure') || low.includes('unsure') || low.includes('unknown')) return { value: 'Not Sure', wasMasked: false };
    if (low.includes('register') || low === 'yes' || low === 'active') return { value: 'Registered', wasMasked: false };
    return { value: null, wasMasked: false };
  }

  if (key === 'existingUdyamStatus') {
    if (low.includes('already') || low.includes('existing')) return { value: 'Already Registered (Udyam)', wasMasked: false };
    if (low.includes('uam') || low.includes('em-ii') || low.includes('legacy')) return { value: 'Legacy UAM / EM-II', wasMasked: false };
    if (low.includes('not sure') || low.includes('unsure')) return { value: 'Not Sure', wasMasked: false };
    if (low.includes('none') || low === 'no' || low.includes('fresh')) return { value: 'None', wasMasked: false };
    return { value: null, wasMasked: false };
  }

  const sanitized = sanitizeSensitiveValue(str.slice(0, 400));
  return { value: sanitized.value, wasMasked: sanitized.wasMasked };
}

  app.post('/api/assistant/chat', async (req, res) => {
    try {
      const schema = z.object({
        message: z.string().min(1).max(2000),
        language: z.enum(['en', 'hi', 'mr', 'gu', 'ta', 'te', 'bn', 'kn']).default('en'),
        wasVoice: z.boolean().default(false),
      });
      const parsed = schema.parse(req.body);
      const profile = getActiveProfile();
      const sanitizedInput = sanitizeSensitiveValue(parsed.message);
      const now = new Date().toISOString();

      // Store user message immediately
      const userMsg = db.saveMessage({
        id: crypto.randomUUID(),
        profileId: profile.id,
        role: 'user',
        content: sanitizedInput.value,
        language: parsed.language,
        wasVoice: parsed.wasVoice,
        createdAt: now,
      });

      const docs = db.listDocuments(profile.id);
      const preAssessment = evaluateEligibility(profile, docs);
      const history = db.listMessages(profile.id);
      const retrieved = retrieveRelevantSources(sanitizedInput.value, 3);

      // Collect any previously extracted fields still awaiting user confirmation
      const pendingUnconfirmedFields: Record<string, string | number | boolean | null> = {};
      for (const m of history) {
        if (m.role === 'assistant' && m.confirmationState === 'pending' && m.extractedFields) {
          for (const [k, v] of Object.entries(m.extractedFields)) {
            if (v !== null && v !== undefined && v !== '') {
              pendingUnconfirmedFields[k] = v;
            }
          }
        }
      }

      const turn = await runMitraTurn({
        userMessage: sanitizedInput.value,
        language: parsed.language,
        profile,
        assessment: preAssessment,
        history,
        pendingUnconfirmedFields,
        retrievedSources: retrieved.map((r) => r.source),
      });

      // Persist language preference only — DO NOT auto-save extracted business facts until user confirms
      let currentProfile = profile;
      if (profile.preferredLanguage !== parsed.language) {
        currentProfile = {
          ...profile,
          preferredLanguage: parsed.language,
          updatedAt: new Date().toISOString(),
        };
        db.saveProfile(currentProfile);
      }

      // Normalize & sanitize extracted fields into a pending staging object
      const stagedFields: Record<string, string | number | boolean | null> = {};
      for (const [k, rawValue] of Object.entries(turn.extractedFields || {})) {
        const normalized = normalizeExtractedField(k, rawValue);
        if (normalized.value === null) continue;
        stagedFields[k] = normalized.value;
      }
      const hasStaged = Object.keys(stagedFields).length > 0;

      // Ground citations strictly to retrieved sources referenced by Mitra's usedSourceIds
      const usedIdSet = new Set((turn.usedSourceIds || []).map((id) => String(id).trim()));
      const groundedHits = turn.abstainedDueToMissingSource
        ? []
        : retrieved.filter((r) => usedIdSet.has(r.source.id));
      const citations = buildSourceCitations(groundedHits);

      const cleanReply = turn.reply
        .replace(/\s*\[id=[^\]]*\]/gi, '')
        .replace(/\s*\[src-[^\]]*\]/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      const assistantMsg = db.saveMessage({
        id: crypto.randomUUID(),
        profileId: profile.id,
        role: 'assistant',
        content: sanitizedInput.wasMasked
          ? `${cleanReply} ${getPrivacyMaskNotice(parsed.language)}`
          : cleanReply,
        language: parsed.language,
        wasVoice: false,
        extractedFields: hasStaged ? stagedFields : undefined,
        confirmationState: hasStaged ? 'pending' : undefined,
        explanationOfNeed: turn.explanationOfNeed?.trim() || undefined,
        missingHints: preAssessment.missingFields.slice(0, 4),
        citations,
        createdAt: new Date().toISOString(),
      });

      res.json({
        userMessage: userMsg,
        assistantMessage: assistantMsg,
        profile: currentProfile,
        assessment: preAssessment,
        guidance: buildPersonalizedGuidance(currentProfile, preAssessment, docs),
        pendingFields: stagedFields,
        abstainedDueToMissingSource: Boolean(turn.abstainedDueToMissingSource),
      });
    } catch (err) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  app.post('/api/assistant/messages/:id/confirm', (req, res) => {
    try {
      const msg = db.getMessage(req.params.id);
      if (!msg || msg.role !== 'assistant') {
        res.status(404).json({ error: 'Assistant message not found.', code: 'MESSAGE_NOT_FOUND' });
        return;
      }
      if (msg.confirmationState !== 'pending') {
        res.status(400).json({ error: 'This extraction is no longer pending confirmation.', code: 'EXTRACTION_NOT_PENDING' });
        return;
      }

      const rawFields =
        req.body?.fields && typeof req.body.fields === 'object'
          ? (req.body.fields as Record<string, unknown>)
          : (msg.extractedFields || {});

      const profile = getActiveProfile();
      const now = new Date().toISOString();
      const updatedProfile: BusinessProfile = {
        ...profile,
        fieldMeta: { ...profile.fieldMeta },
        updatedAt: now,
      };
      const appliedFields: Record<string, string | number | boolean | null> = {};
      const sanitizedNotices: string[] = [];

      for (const [key, rawVal] of Object.entries(rawFields)) {
        const normalized = normalizeExtractedField(key, rawVal);
        if (normalized.value === null) continue;
        if (normalized.wasMasked) {
          sanitizedNotices.push(`Sensitive number detected in "${key}" and automatically masked for privacy.`);
        }
        (updatedProfile as unknown as Record<string, unknown>)[key] = normalized.value;
        updatedProfile.fieldMeta[key] = {
          source: 'user-confirmed',
          confirmed: true,
          updatedAt: now,
        };
        appliedFields[key] = normalized.value;
      }

      if (Object.keys(appliedFields).length === 0) {
        res.status(400).json({ error: 'No valid fields to save. Edit a value or click Dismiss.', code: 'NO_VALID_FIELDS' });
        return;
      }

      db.saveProfile(updatedProfile);
      const docs = db.listDocuments(updatedProfile.id);
      const postAssessment = evaluateEligibility(updatedProfile, docs);
      db.recordAssessment(
        postAssessment.id,
        updatedProfile.id,
        postAssessment.overallStatus,
        postAssessment.msmeCategory,
        JSON.stringify(postAssessment),
        now
      );
      db.updateMessageConfirmation(msg.id, 'confirmed', appliedFields);

      res.json({
        message: db.getMessage(msg.id),
        profile: updatedProfile,
        assessment: postAssessment,
        guidance: buildPersonalizedGuidance(updatedProfile, postAssessment, docs),
        appliedFields,
        sanitizedNotices,
      });
    } catch (err) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  app.post('/api/assistant/messages/:id/dismiss', (req, res) => {
    const msg = db.getMessage(req.params.id);
    if (!msg || msg.role !== 'assistant') {
      res.status(404).json({ error: 'Assistant message not found.', code: 'MESSAGE_NOT_FOUND' });
      return;
    }
    if (msg.confirmationState !== 'pending') {
      res.status(400).json({ error: 'This extraction is no longer pending confirmation.', code: 'EXTRACTION_NOT_PENDING' });
      return;
    }
    db.updateMessageConfirmation(msg.id, 'dismissed');
    res.json({ ok: true, message: db.getMessage(msg.id) });
  });

  app.delete('/api/assistant/messages', (req, res) => {
    const profile = getActiveProfile();
    const langParsed = SupportedLanguageSchema.safeParse(req.query?.language);
    const activeLang: SupportedLanguage = langParsed.success ? langParsed.data : (profile.preferredLanguage || 'en');
    db.clearMessages(profile.id);
    db.saveMessage({
      id: crypto.randomUUID(),
      profileId: profile.id,
      role: 'assistant',
      content: getClearedGreeting(activeLang),
      language: activeLang,
      wasVoice: false,
      createdAt: new Date().toISOString(),
    });
    res.json({ messages: db.listMessages(profile.id) });
  });

  // Document Upload & Verification routes
  app.get('/api/documents', (_req, res) => {
    const profile = getActiveProfile();
    res.json(db.listDocuments(profile.id));
  });

  app.post('/api/documents/upload', (req, res) => {
    upload.single('file')(req, res, async (uploadErr) => {
      if (uploadErr) {
        const upCode =
          (uploadErr as { code?: string })?.code === 'LIMIT_FILE_SIZE'
            ? 'FILE_TOO_LARGE'
            : String(uploadErr.message || '').toLowerCase().includes('only pdf')
            ? 'INVALID_FILE_TYPE'
            : 'UPLOAD_FAILED';
        res.status(400).json({ error: uploadErr.message || 'File upload failed.', code: upCode });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Please select a PDF, JPG, or PNG file to upload.', code: 'FILE_REQUIRED' });
        return;
      }

      const consentGiven = String(req.body?.consentGiven) === 'true';
      if (!consentGiven) {
        try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
        res.status(400).json({ error: 'Explicit consent is required before uploading and processing documents.', code: 'CONSENT_REQUIRED' });
        return;
      }

      const DocumentCategorySchema = z.enum([
        'PAN_BUSINESS',
        'AADHAAR_CONFIRMATION',
        'GST_CERTIFICATE',
        'BUSINESS_PROOF',
        'OTHER_EVIDENCE',
      ]);
      const catParsed = DocumentCategorySchema.safeParse(req.body?.category || 'OTHER_EVIDENCE');
      if (!catParsed.success) {
        try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
        res.status(400).json({ error: 'Invalid document category.', code: 'INVALID_DOC_CATEGORY' });
        return;
      }
      const category: DocumentCategory = catParsed.data;
      const profile = getActiveProfile();
      const now = new Date().toISOString();

      let docRecord: UploadedDocument = {
        id: crypto.randomUUID(),
        profileId: profile.id,
        category,
        originalName: req.file.originalname.slice(0, 180),
        storedFileName: req.file.filename,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        consentGiven: true,
        consentTimestamp: now,
        status: 'Processing',
        extractedData: {},
        userCorrections: {},
        discrepancies: [],
        ocrNote: 'Consent recorded. Preparing Gemini multimodal OCR extraction...',
        uploadedAt: now,
        updatedAt: now,
      };
      db.saveDocument(docRecord);

      try {
        docRecord = await processUploadedDocument(docRecord, profile);
        db.saveDocument(docRecord);
        const docs = db.listDocuments(profile.id);
        const assessment = evaluateEligibility(profile, docs);
        res.status(201).json({
          document: docRecord,
          assessment,
          guidance: buildPersonalizedGuidance(profile, assessment, docs),
        });
      } catch (err) {
        const info = formatApiError(err);
        docRecord = {
          ...docRecord,
          status: 'Uploaded',
          ocrNote: `Saved securely, but AI extraction could not run: ${info.message}`,
          updatedAt: new Date().toISOString(),
        };
        db.saveDocument(docRecord);
        res.status(info.status === 503 ? 201 : info.status).json({
          document: docRecord,
          warning: info.message,
          warningCode: info.code,
          error: info.status === 503 ? undefined : info.message,
          code: info.code,
          assessment: evaluateEligibility(profile, db.listDocuments(profile.id)),
        });
      }
    });
  });

  app.get('/api/documents/:id/file', (req, res) => {
    const doc = db.getDocument(req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found', code: 'DOC_NOT_FOUND' });
      return;
    }
    if (doc.storedFileName.startsWith('scenario-virtual-')) {
      res.status(404).json({ error: 'This is a synthetic demo document record with no binary attachment.', code: 'DOC_SYNTHETIC_NO_FILE' });
      return;
    }
    try {
      const safePath = resolveSafeUploadPath(doc.storedFileName);
      if (!fs.existsSync(safePath)) {
        res.status(404).json({ error: 'File no longer available on disk.', code: 'DOC_FILE_UNAVAILABLE' });
        return;
      }
      res.setHeader('Content-Type', doc.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.originalName)}"`);
      fs.createReadStream(safePath).pipe(res);
    } catch {
      res.status(400).json({ error: 'Invalid document reference.', code: 'INVALID_DOC_REFERENCE' });
    }
  });

  app.put('/api/documents/:id', (req, res) => {
    const doc = db.getDocument(req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found', code: 'DOC_NOT_FOUND' });
      return;
    }
    const profile = getActiveProfile();
    const corrections = (req.body?.userCorrections || {}) as Record<string, string | number | null>;
    const sanitizedCorrections: Record<string, string | number | null> = {};
    for (const [k, v] of Object.entries(corrections)) {
      if (typeof v === 'string') {
        sanitizedCorrections[k] = sanitizeSensitiveValue(v).value;
      } else {
        sanitizedCorrections[k] = v;
      }
    }

    const merged = { ...doc.extractedData, ...sanitizedCorrections };
    const discrepancies = compareDocumentAgainstProfile(profile, merged);
    const updatedStatus = req.body?.status
      ? (req.body.status as UploadedDocument['status'])
      : discrepancies.length > 0
      ? 'Needs correction'
      : 'Verified against available information';

    const updated: UploadedDocument = {
      ...doc,
      userCorrections: sanitizedCorrections,
      discrepancies,
      status: updatedStatus,
      updatedAt: new Date().toISOString(),
    };
    db.saveDocument(updated);
    const docs = db.listDocuments(profile.id);
    const assessment = evaluateEligibility(profile, docs);
    res.json({ document: updated, assessment, guidance: buildPersonalizedGuidance(profile, assessment, docs) });
  });

  app.post('/api/documents/:id/process', async (req, res) => {
    const doc = db.getDocument(req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found', code: 'DOC_NOT_FOUND' });
      return;
    }
    if (!doc.consentGiven) {
      res.status(400).json({ error: 'User consent is required before AI document processing.', code: 'CONSENT_REQUIRED' });
      return;
    }
    const profile = getActiveProfile();
    try {
      const processed = await processUploadedDocument(doc, profile);
      db.saveDocument(processed);
      const docs = db.listDocuments(profile.id);
      const assessment = evaluateEligibility(profile, docs);
      res.json({
        document: processed,
        assessment,
        guidance: buildPersonalizedGuidance(profile, assessment, docs),
      });
    } catch (err) {
      const info = formatApiError(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  app.delete('/api/documents/:id', (req, res) => {
    const doc = db.getDocument(req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found', code: 'DOC_NOT_FOUND' });
      return;
    }
    if (!doc.storedFileName.startsWith('scenario-virtual-')) {
      try {
        const safePath = resolveSafeUploadPath(doc.storedFileName);
        if (fs.existsSync(safePath)) fs.unlinkSync(safePath);
      } catch {
        // ignore missing file
      }
    }
    db.deleteDocument(doc.id);
    const profile = getActiveProfile();
    const docs = db.listDocuments(profile.id);
    const assessment = evaluateEligibility(profile, docs);
    res.json({
      ok: true,
      assessment,
      guidance: buildPersonalizedGuidance(profile, assessment, docs),
    });
  });

  // Mock Application routes
  app.get('/api/mock-application', (_req, res) => {
    const profile = getActiveProfile();
    const docs = db.listDocuments(profile.id);
    const assessment = evaluateEligibility(profile, docs);
    res.json(buildMockApplication(profile, assessment));
  });

  app.get('/api/mock-application/pdf', async (_req, res) => {
    try {
      const profile = getActiveProfile();
      const docs = db.listDocuments(profile.id);
      const assessment = evaluateEligibility(profile, docs);
      const pdfBuffer = await generateMockApplicationPdf(profile, assessment);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="VyaparMitra_DEMO_Mock_Udyam_Application.pdf"');
      res.send(pdfBuffer);
    } catch (err) {
      console.error('[VyaparMitra PDF Error]', err);
      res.status(500).json({ error: 'PDF generation failed', code: 'PDF_FAILED' });
    }
  });

  // Decision Pack & Checklist PDF downloads
  app.get('/api/decision-pack/pdf', async (_req, res) => {
    try {
      const profile = getActiveProfile();
      const docs = db.listDocuments(profile.id);
      const assessment = evaluateEligibility(profile, docs);
      const escalations = db.listEscalations(profile.id);
      const pdfBuffer = await generateDecisionPackPdf(profile, assessment, docs, escalations);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="VyaparMitra_AI_Regulatory_Readiness_Decision_Pack.pdf"');
      res.send(pdfBuffer);
    } catch (err) {
      console.error('[VyaparMitra Decision Pack PDF Error]', err);
      res.status(500).json({ error: 'Decision Pack PDF generation failed', code: 'PDF_FAILED' });
    }
  });

  app.get('/api/checklist/pdf', async (_req, res) => {
    try {
      const profile = getActiveProfile();
      const docs = db.listDocuments(profile.id);
      const assessment = evaluateEligibility(profile, docs);
      const pdfBuffer = await generateChecklistPdf(profile, assessment, docs);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="VyaparMitra_Personalized_Udyam_Checklist.pdf"');
      res.send(pdfBuffer);
    } catch (err) {
      console.error('[VyaparMitra Checklist PDF Error]', err);
      res.status(500).json({ error: 'Checklist PDF generation failed', code: 'PDF_FAILED' });
    }
  });

  // Human Escalation routes
  app.get('/api/escalations', (_req, res) => {
    const profile = getActiveProfile();
    res.json(db.listEscalations(profile.id));
  });

  app.post('/api/escalations', (req, res) => {
    const profile = getActiveProfile();
    const docs = db.listDocuments(profile.id);
    const assessment = evaluateEligibility(profile, docs);
    const rawNote = typeof req.body?.customNote === 'string' ? req.body.customNote.slice(0, 800) : undefined;
    const customNote = rawNote ? sanitizeSensitiveValue(rawNote).value : undefined;
    const esc = buildEscalationCase(profile, assessment, docs, customNote);
    db.saveEscalation(esc);
    res.status(201).json(esc);
  });

  app.put('/api/escalations/:id/status', (req, res) => {
    const esc = db.getEscalation(req.params.id);
    if (!esc) {
      res.status(404).json({ error: 'Escalation case not found', code: 'ESCALATION_NOT_FOUND' });
      return;
    }
    const status = req.body?.status;
    if (!['Open', 'Under Review', 'Resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid status', code: 'INVALID_STATUS' });
      return;
    }
    esc.status = status;
    db.saveEscalation(esc);
    res.json(esc);
  });

  app.get('/api/escalations/:id/pdf', async (req, res) => {
    try {
      const esc = db.getEscalation(req.params.id);
      if (!esc) {
        res.status(404).json({ error: 'Escalation case not found', code: 'ESCALATION_NOT_FOUND' });
        return;
      }
      const pdfBuffer = await generateEscalationPdf(esc);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="VyaparMitra_Escalation_${esc.caseCode}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      console.error('[VyaparMitra Escalation PDF Error]', err);
      res.status(500).json({ error: 'Escalation PDF generation failed', code: 'PDF_FAILED' });
    }
  });

  // Demo Scenarios routes
  app.get('/api/scenarios', (_req, res) => {
    res.json(
      DEMO_SCENARIOS.map(({ id, number, title, subtitle, businessName, focusTag, description, expectedBehavior, interactivePrompt }) => ({
        id,
        number,
        title,
        subtitle,
        businessName,
        focusTag,
        description,
        expectedBehavior,
        interactivePrompt,
      }))
    );
  });

  app.post('/api/scenarios/:id/load', (req, res) => {
    try {
      const langParsed = SupportedLanguageSchema.safeParse(req.body?.language);
      const { scenario } = loadScenarioIntoProfile(
        req.params.id,
        undefined,
        langParsed.success ? langParsed.data : undefined
      );
      res.json({ scenario, workspace: getFullWorkspacePayload() });
    } catch (err) {
      res.status(404).json({ error: err instanceof Error ? err.message : 'Scenario not found', code: 'SCENARIO_NOT_FOUND' });
    }
  });

  // Frontend Vite Dev / Production Static Serving
  if (config.nodeEnv !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found', code: 'API_NOT_FOUND' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`VyaparMitra AI server running at http://localhost:${config.port} (model: ${config.geminiModel})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VyaparMitra AI server:', err);
  process.exit(1);
});
