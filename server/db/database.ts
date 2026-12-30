import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../config/env.ts';
import type {
  BusinessProfile,
  ChatMessage,
  EscalationCase,
  KnowledgeSource,
  RegulatoryRule,
  UploadedDocument,
} from '../types.ts';

/**
 * Repository abstraction backed by SQLite (node:sqlite DatabaseSync).
 * Structured cleanly so a PostgreSQL adapter can drop in later without changing route handlers.
 */
class DatabaseRepository {
  private db: DatabaseSync;

  constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS business_profiles (
        id TEXT PRIMARY KEY,
        data_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS regulatory_rules (
        id TEXT PRIMARY KEY,
        rule_code TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        condition_summary TEXT NOT NULL,
        config_json TEXT NOT NULL,
        source_url TEXT NOT NULL,
        source_title TEXT NOT NULL,
        effective_date TEXT NOT NULL,
        last_verified_date TEXT NOT NULL,
        version TEXT NOT NULL,
        verification_status TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS knowledge_sources (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        authority TEXT NOT NULL,
        version TEXT NOT NULL,
        effective_date TEXT NOT NULL,
        last_verified_date TEXT NOT NULL,
        verification_status TEXT NOT NULL,
        topic_tags_json TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        has_conflict_flag INTEGER NOT NULL DEFAULT 0,
        conflict_note TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS uploaded_documents (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        category TEXT NOT NULL,
        original_name TEXT NOT NULL,
        stored_file_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        consent_given INTEGER NOT NULL DEFAULT 0,
        consent_timestamp TEXT,
        status TEXT NOT NULL,
        extracted_data_json TEXT NOT NULL,
        user_corrections_json TEXT NOT NULL,
        discrepancies_json TEXT NOT NULL,
        ocr_note TEXT NOT NULL,
        uploaded_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        language TEXT NOT NULL,
        was_voice INTEGER NOT NULL DEFAULT 0,
        extracted_fields_json TEXT,
        confirmation_state TEXT,
        explanation_of_need TEXT,
        missing_hints_json TEXT,
        citations_json TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY(profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS assessment_history (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        overall_status TEXT NOT NULL,
        msme_category TEXT NOT NULL,
        assessment_json TEXT NOT NULL,
        evaluated_at TEXT NOT NULL,
        FOREIGN KEY(profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS escalation_cases (
        id TEXT PRIMARY KEY,
        case_code TEXT UNIQUE NOT NULL,
        profile_id TEXT NOT NULL,
        data_json TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY(profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS app_state (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    // Safe forward migration for existing local SQLite databases
    const cols = this.db.prepare('PRAGMA table_info(chat_messages)').all() as Array<{ name: string }>;
    const colNames = new Set(cols.map((c) => c.name));
    if (!colNames.has('confirmation_state')) {
      this.db.exec('ALTER TABLE chat_messages ADD COLUMN confirmation_state TEXT;');
    }
    if (!colNames.has('explanation_of_need')) {
      this.db.exec('ALTER TABLE chat_messages ADD COLUMN explanation_of_need TEXT;');
    }

    const ruleCols = this.db.prepare('PRAGMA table_info(regulatory_rules)').all() as Array<{ name: string }>;
    const ruleColNames = new Set(ruleCols.map((c) => c.name));
    if (!ruleColNames.has('source_reference')) {
      this.db.exec('ALTER TABLE regulatory_rules ADD COLUMN source_reference TEXT;');
    }
    if (!ruleColNames.has('statutory_status')) {
      this.db.exec('ALTER TABLE regulatory_rules ADD COLUMN statutory_status TEXT;');
    }
    if (!ruleColNames.has('requirement_class')) {
      this.db.exec('ALTER TABLE regulatory_rules ADD COLUMN requirement_class TEXT;');
    }

    const srcCols = this.db.prepare('PRAGMA table_info(knowledge_sources)').all() as Array<{ name: string }>;
    const srcColNames = new Set(srcCols.map((c) => c.name));
    if (!srcColNames.has('statutory_status')) {
      this.db.exec('ALTER TABLE knowledge_sources ADD COLUMN statutory_status TEXT;');
    }
    if (!srcColNames.has('source_reference')) {
      this.db.exec('ALTER TABLE knowledge_sources ADD COLUMN source_reference TEXT;');
    }
  }

  // App state helpers (active profile ID, etc.)
  getState(key: string): string | null {
    const row = this.db.prepare('SELECT value FROM app_state WHERE key = ?').get(key) as { value: string } | undefined;
    return row ? row.value : null;
  }

  setState(key: string, value: string): void {
    this.db.prepare(
      'INSERT INTO app_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    ).run(key, value);
  }

  // Business Profiles
  listProfiles(): BusinessProfile[] {
    const rows = this.db.prepare('SELECT data_json FROM business_profiles ORDER BY updated_at DESC').all() as Array<{ data_json: string }>;
    return rows.map((r) => JSON.parse(r.data_json) as BusinessProfile);
  }

  getProfile(id: string): BusinessProfile | null {
    const row = this.db.prepare('SELECT data_json FROM business_profiles WHERE id = ?').get(id) as { data_json: string } | undefined;
    return row ? (JSON.parse(row.data_json) as BusinessProfile) : null;
  }

  saveProfile(profile: BusinessProfile): BusinessProfile {
    this.db.prepare(
      `INSERT INTO business_profiles (id, data_json, updated_at, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    ).run(profile.id, JSON.stringify(profile), profile.updatedAt, profile.createdAt);
    return profile;
  }

  deleteProfile(id: string): void {
    this.db.prepare('DELETE FROM business_profiles WHERE id = ?').run(id);
  }

  // Regulatory Rules
  listRules(): RegulatoryRule[] {
    const rows = this.db.prepare('SELECT * FROM regulatory_rules ORDER BY rule_code ASC').all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      ruleCode: String(r.rule_code),
      name: String(r.name),
      category: r.category as RegulatoryRule['category'],
      description: String(r.description),
      conditionSummary: String(r.condition_summary),
      configJson: JSON.parse(String(r.config_json)) as Record<string, unknown>,
      sourceUrl: String(r.source_url),
      sourceTitle: String(r.source_title),
      sourceReference: r.source_reference ? String(r.source_reference) : undefined,
      effectiveDate: String(r.effective_date),
      lastVerifiedDate: String(r.last_verified_date),
      version: String(r.version),
      verificationStatus: r.verification_status as RegulatoryRule['verificationStatus'],
      statutoryStatus: r.statutory_status ? (String(r.statutory_status) as RegulatoryRule['statutoryStatus']) : 'commenced',
      requirementClass: r.requirement_class ? (String(r.requirement_class) as RegulatoryRule['requirementClass']) : 'official-prerequisite',
      enabled: Number(r.enabled) === 1,
    }));
  }

  upsertRule(rule: RegulatoryRule): void {
    this.db.prepare(
      `INSERT INTO regulatory_rules (
        id, rule_code, name, category, description, condition_summary, config_json,
        source_url, source_title, source_reference, effective_date, last_verified_date, version, verification_status, statutory_status, requirement_class, enabled
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(rule_code) DO UPDATE SET
        name = excluded.name,
        category = excluded.category,
        description = excluded.description,
        condition_summary = excluded.condition_summary,
        config_json = excluded.config_json,
        source_url = excluded.source_url,
        source_title = excluded.source_title,
        source_reference = excluded.source_reference,
        effective_date = excluded.effective_date,
        last_verified_date = excluded.last_verified_date,
        version = excluded.version,
        verification_status = excluded.verification_status,
        statutory_status = excluded.statutory_status,
        requirement_class = excluded.requirement_class,
        enabled = excluded.enabled`
    ).run(
      rule.id,
      rule.ruleCode,
      rule.name,
      rule.category,
      rule.description,
      rule.conditionSummary,
      JSON.stringify(rule.configJson),
      rule.sourceUrl,
      rule.sourceTitle,
      rule.sourceReference ?? null,
      rule.effectiveDate,
      rule.lastVerifiedDate,
      rule.version,
      rule.verificationStatus,
      rule.statutoryStatus ?? 'commenced',
      rule.requirementClass ?? 'official-prerequisite',
      rule.enabled ? 1 : 0
    );
  }

  // Knowledge Base Sources
  listKnowledgeSources(): KnowledgeSource[] {
    const rows = this.db.prepare('SELECT * FROM knowledge_sources ORDER BY last_verified_date DESC, title ASC').all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      url: String(r.url),
      authority: String(r.authority),
      version: String(r.version),
      effectiveDate: String(r.effective_date),
      lastVerifiedDate: String(r.last_verified_date),
      verificationStatus: r.verification_status as KnowledgeSource['verificationStatus'],
      statutoryStatus: r.statutory_status ? (String(r.statutory_status) as KnowledgeSource['statutoryStatus']) : 'commenced',
      sourceReference: r.source_reference ? String(r.source_reference) : undefined,
      topicTags: JSON.parse(String(r.topic_tags_json)) as string[],
      excerpt: String(r.excerpt),
      hasConflictFlag: Number(r.has_conflict_flag) === 1,
      conflictNote: r.conflict_note ? String(r.conflict_note) : undefined,
      createdAt: String(r.created_at),
    }));
  }

  upsertKnowledgeSource(source: KnowledgeSource): void {
    this.db.prepare(
      `INSERT INTO knowledge_sources (
        id, title, url, authority, version, effective_date, last_verified_date,
        verification_status, statutory_status, source_reference, topic_tags_json, excerpt, has_conflict_flag, conflict_note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        url = excluded.url,
        authority = excluded.authority,
        version = excluded.version,
        effective_date = excluded.effective_date,
        last_verified_date = excluded.last_verified_date,
        verification_status = excluded.verification_status,
        statutory_status = excluded.statutory_status,
        source_reference = excluded.source_reference,
        topic_tags_json = excluded.topic_tags_json,
        excerpt = excluded.excerpt,
        has_conflict_flag = excluded.has_conflict_flag,
        conflict_note = excluded.conflict_note`
    ).run(
      source.id,
      source.title,
      source.url,
      source.authority,
      source.version,
      source.effectiveDate,
      source.lastVerifiedDate,
      source.verificationStatus,
      source.statutoryStatus ?? 'commenced',
      source.sourceReference ?? null,
      JSON.stringify(source.topicTags),
      source.excerpt,
      source.hasConflictFlag ? 1 : 0,
      source.conflictNote ?? null,
      source.createdAt
    );
  }

  deleteKnowledgeSource(id: string): void {
    this.db.prepare('DELETE FROM knowledge_sources WHERE id = ?').run(id);
  }

  // Uploaded Documents
  listDocuments(profileId: string): UploadedDocument[] {
    const rows = this.db.prepare('SELECT * FROM uploaded_documents WHERE profile_id = ? ORDER BY uploaded_at DESC').all(profileId) as Array<Record<string, unknown>>;
    return rows.map((r) => this.mapDocumentRow(r));
  }

  getDocument(id: string): UploadedDocument | null {
    const row = this.db.prepare('SELECT * FROM uploaded_documents WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    return row ? this.mapDocumentRow(row) : null;
  }

  private mapDocumentRow(r: Record<string, unknown>): UploadedDocument {
    return {
      id: String(r.id),
      profileId: String(r.profile_id),
      category: r.category as UploadedDocument['category'],
      originalName: String(r.original_name),
      storedFileName: String(r.stored_file_name),
      mimeType: String(r.mime_type),
      sizeBytes: Number(r.size_bytes),
      consentGiven: Number(r.consent_given) === 1,
      consentTimestamp: r.consent_timestamp ? String(r.consent_timestamp) : null,
      status: r.status as UploadedDocument['status'],
      extractedData: JSON.parse(String(r.extracted_data_json)) as Record<string, string | number | null>,
      userCorrections: JSON.parse(String(r.user_corrections_json)) as Record<string, string | number | null>,
      discrepancies: JSON.parse(String(r.discrepancies_json)) as string[],
      ocrNote: String(r.ocr_note),
      uploadedAt: String(r.uploaded_at),
      updatedAt: String(r.updated_at),
    };
  }

  saveDocument(doc: UploadedDocument): UploadedDocument {
    this.db.prepare(
      `INSERT INTO uploaded_documents (
        id, profile_id, category, original_name, stored_file_name, mime_type, size_bytes,
        consent_given, consent_timestamp, status, extracted_data_json, user_corrections_json,
        discrepancies_json, ocr_note, uploaded_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        category = excluded.category,
        consent_given = excluded.consent_given,
        consent_timestamp = excluded.consent_timestamp,
        status = excluded.status,
        extracted_data_json = excluded.extracted_data_json,
        user_corrections_json = excluded.user_corrections_json,
        discrepancies_json = excluded.discrepancies_json,
        ocr_note = excluded.ocr_note,
        updated_at = excluded.updated_at`
    ).run(
      doc.id,
      doc.profileId,
      doc.category,
      doc.originalName,
      doc.storedFileName,
      doc.mimeType,
      doc.sizeBytes,
      doc.consentGiven ? 1 : 0,
      doc.consentTimestamp,
      doc.status,
      JSON.stringify(doc.extractedData),
      JSON.stringify(doc.userCorrections),
      JSON.stringify(doc.discrepancies),
      doc.ocrNote,
      doc.uploadedAt,
      doc.updatedAt
    );
    return doc;
  }

  deleteDocument(id: string): void {
    this.db.prepare('DELETE FROM uploaded_documents WHERE id = ?').run(id);
  }

  clearDocumentsForProfile(profileId: string): UploadedDocument[] {
    const existing = this.listDocuments(profileId);
    this.db.prepare('DELETE FROM uploaded_documents WHERE profile_id = ?').run(profileId);
    return existing;
  }

  // Chat Messages
  listMessages(profileId: string): ChatMessage[] {
    const rows = this.db.prepare('SELECT * FROM chat_messages WHERE profile_id = ? ORDER BY created_at ASC').all(profileId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      profileId: String(r.profile_id),
      role: r.role as ChatMessage['role'],
      content: String(r.content),
      language: r.language as ChatMessage['language'],
      wasVoice: Number(r.was_voice) === 1,
      extractedFields: r.extracted_fields_json ? JSON.parse(String(r.extracted_fields_json)) : undefined,
      confirmationState: r.confirmation_state ? (String(r.confirmation_state) as ChatMessage['confirmationState']) : undefined,
      explanationOfNeed: r.explanation_of_need ? String(r.explanation_of_need) : undefined,
      missingHints: r.missing_hints_json ? JSON.parse(String(r.missing_hints_json)) : undefined,
      citations: r.citations_json ? JSON.parse(String(r.citations_json)) : undefined,
      createdAt: String(r.created_at),
    }));
  }

  getMessage(id: string): ChatMessage | null {
    const r = this.db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!r) return null;
    return {
      id: String(r.id),
      profileId: String(r.profile_id),
      role: r.role as ChatMessage['role'],
      content: String(r.content),
      language: r.language as ChatMessage['language'],
      wasVoice: Number(r.was_voice) === 1,
      extractedFields: r.extracted_fields_json ? JSON.parse(String(r.extracted_fields_json)) : undefined,
      confirmationState: r.confirmation_state ? (String(r.confirmation_state) as ChatMessage['confirmationState']) : undefined,
      explanationOfNeed: r.explanation_of_need ? String(r.explanation_of_need) : undefined,
      missingHints: r.missing_hints_json ? JSON.parse(String(r.missing_hints_json)) : undefined,
      citations: r.citations_json ? JSON.parse(String(r.citations_json)) : undefined,
      createdAt: String(r.created_at),
    };
  }

  saveMessage(msg: ChatMessage): ChatMessage {
    this.db.prepare(
      `INSERT INTO chat_messages (
        id, profile_id, role, content, language, was_voice,
        extracted_fields_json, confirmation_state, explanation_of_need, missing_hints_json, citations_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      msg.id,
      msg.profileId,
      msg.role,
      msg.content,
      msg.language,
      msg.wasVoice ? 1 : 0,
      msg.extractedFields ? JSON.stringify(msg.extractedFields) : null,
      msg.confirmationState ?? null,
      msg.explanationOfNeed ?? null,
      msg.missingHints ? JSON.stringify(msg.missingHints) : null,
      msg.citations ? JSON.stringify(msg.citations) : null,
      msg.createdAt
    );
    return msg;
  }

  updateMessageConfirmation(
    id: string,
    confirmationState: 'pending' | 'confirmed' | 'dismissed',
    extractedFields?: Record<string, string | number | boolean | null>
  ): void {
    if (extractedFields !== undefined) {
      this.db
        .prepare('UPDATE chat_messages SET confirmation_state = ?, extracted_fields_json = ? WHERE id = ?')
        .run(confirmationState, JSON.stringify(extractedFields), id);
    } else {
      this.db.prepare('UPDATE chat_messages SET confirmation_state = ? WHERE id = ?').run(confirmationState, id);
    }
  }

  updateMessageContent(id: string, content: string, language: ChatMessage['language']): void {
    this.db.prepare('UPDATE chat_messages SET content = ?, language = ? WHERE id = ?').run(content, language, id);
  }

  clearMessages(profileId: string): void {
    this.db.prepare('DELETE FROM chat_messages WHERE profile_id = ?').run(profileId);
  }

  // Assessment History
  recordAssessment(id: string, profileId: string, overallStatus: string, msmeCategory: string, assessmentJson: string, evaluatedAt: string): void {
    this.db.prepare(
      `INSERT INTO assessment_history (id, profile_id, overall_status, msme_category, assessment_json, evaluated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, profileId, overallStatus, msmeCategory, assessmentJson, evaluatedAt);
  }

  getAssessmentHistory(profileId: string, limit = 10): Array<{ id: string; overallStatus: string; msmeCategory: string; assessment: unknown; evaluatedAt: string }> {
    const rows = this.db.prepare(
      'SELECT id, overall_status, msme_category, assessment_json, evaluated_at FROM assessment_history WHERE profile_id = ? ORDER BY evaluated_at DESC LIMIT ?'
    ).all(profileId, limit) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      overallStatus: String(r.overall_status),
      msmeCategory: String(r.msme_category),
      assessment: JSON.parse(String(r.assessment_json)),
      evaluatedAt: String(r.evaluated_at),
    }));
  }

  clearAssessmentHistory(profileId: string): void {
    this.db.prepare('DELETE FROM assessment_history WHERE profile_id = ?').run(profileId);
  }

  // Escalation Cases
  listEscalations(profileId?: string): EscalationCase[] {
    const rows = profileId
      ? (this.db.prepare('SELECT data_json FROM escalation_cases WHERE profile_id = ? ORDER BY created_at DESC').all(profileId) as Array<{ data_json: string }>)
      : (this.db.prepare('SELECT data_json FROM escalation_cases ORDER BY created_at DESC').all() as Array<{ data_json: string }>);
    return rows.map((r) => JSON.parse(r.data_json) as EscalationCase);
  }

  getEscalation(id: string): EscalationCase | null {
    const row = this.db.prepare('SELECT data_json FROM escalation_cases WHERE id = ?').get(id) as { data_json: string } | undefined;
    return row ? (JSON.parse(row.data_json) as EscalationCase) : null;
  }

  saveEscalation(escalation: EscalationCase): EscalationCase {
    this.db.prepare(
      `INSERT INTO escalation_cases (id, case_code, profile_id, data_json, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, status = excluded.status`
    ).run(escalation.id, escalation.caseCode, escalation.profileId, JSON.stringify(escalation), escalation.status, escalation.createdAt);
    return escalation;
  }

  clearEscalations(profileId: string): void {
    this.db.prepare('DELETE FROM escalation_cases WHERE profile_id = ?').run(profileId);
  }
}

export const db = new DatabaseRepository(config.dbPath);
