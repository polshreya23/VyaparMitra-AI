import type {
  BusinessProfile,
  ChatMessage,
  DemoScenarioSummary,
  DocumentCategory,
  EligibilityAssessment,
  EscalationCase,
  GuidanceStep,
  KnowledgeSource,
  MockApplicationPayload,
  RegulatoryRule,
  SupportedLanguage,
  UploadedDocument,
  WorkspaceData,
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;
  if (!res.ok) {
    const errMsg = data?.error || `Request failed (${res.status})`;
    const errCode = typeof data?.code === 'string' ? data.code : undefined;
    throw new ApiError(errMsg, res.status, errCode);
  }
  return data as T;
}

export const api = {
  getWorkspace: () => request<WorkspaceData>('/api/workspace'),

  updateProfile: (patch: Partial<BusinessProfile>) =>
    request<{
      profile: BusinessProfile;
      assessment: EligibilityAssessment;
      guidance: GuidanceStep[];
      messages?: ChatMessage[];
      previousSummary: { msmeCategory?: string; overallStatus?: string } | null;
      sanitizedNotices: string[];
    }>('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),

  resetProfile: () =>
    request<WorkspaceData>('/api/profile/reset', {
      method: 'POST',
    }),

  sendAssistantMessage: (message: string, language: SupportedLanguage, wasVoice: boolean) =>
    request<{
      userMessage: ChatMessage;
      assistantMessage: ChatMessage;
      profile: BusinessProfile;
      assessment: EligibilityAssessment;
      guidance: GuidanceStep[];
      pendingFields: Record<string, string | number | boolean | null>;
      abstainedDueToMissingSource: boolean;
    }>('/api/assistant/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language, wasVoice }),
    }),

  confirmAssistantMessage: (id: string, fields: Record<string, string | number | boolean | null>) =>
    request<{
      message: ChatMessage;
      profile: BusinessProfile;
      assessment: EligibilityAssessment;
      guidance: GuidanceStep[];
      appliedFields: Record<string, string | number | boolean | null>;
      sanitizedNotices: string[];
    }>(`/api/assistant/messages/${id}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    }),

  dismissAssistantMessage: (id: string) =>
    request<{ ok: boolean; message: ChatMessage }>(`/api/assistant/messages/${id}/dismiss`, {
      method: 'POST',
    }),

  clearAssistantMessages: (language?: SupportedLanguage) =>
    request<{ messages: ChatMessage[] }>(
      language ? `/api/assistant/messages?language=${encodeURIComponent(language)}` : '/api/assistant/messages',
      {
        method: 'DELETE',
      }
    ),

  explainEligibility: (language: SupportedLanguage) =>
    request<{ explanation: string; assessment: EligibilityAssessment }>('/api/eligibility/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language }),
    }),

  uploadDocument: (file: File, category: DocumentCategory, consentGiven: boolean) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('consentGiven', String(consentGiven));
    return request<{
      document: UploadedDocument;
      warning?: string;
      warningCode?: string;
      assessment: EligibilityAssessment;
      guidance?: GuidanceStep[];
    }>('/api/documents/upload', {
      method: 'POST',
      body: formData,
    });
  },

  updateDocumentCorrections: (
    id: string,
    userCorrections: Record<string, string | number | null>,
    status?: UploadedDocument['status']
  ) =>
    request<{ document: UploadedDocument; assessment: EligibilityAssessment; guidance: GuidanceStep[] }>(
      `/api/documents/${id}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userCorrections, status }),
      }
    ),

  retryDocumentOcr: (id: string) =>
    request<{ document: UploadedDocument; assessment: EligibilityAssessment; guidance: GuidanceStep[] }>(
      `/api/documents/${id}/process`,
      { method: 'POST' }
    ),

  deleteDocument: (id: string) =>
    request<{ ok: boolean; assessment: EligibilityAssessment; guidance: GuidanceStep[] }>(`/api/documents/${id}`, {
      method: 'DELETE',
    }),

  updateRuleThresholds: (
    ruleCode: string,
    payload: {
      microMaxInvestmentInr: number;
      microMaxTurnoverInr: number;
      smallMaxInvestmentInr: number;
      smallMaxTurnoverInr: number;
      mediumMaxInvestmentInr: number;
      mediumMaxTurnoverInr: number;
    }
  ) =>
    request<{ rule: RegulatoryRule; workspace: WorkspaceData }>(`/api/rules/${ruleCode}/thresholds`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getMockApplication: () => request<MockApplicationPayload>('/api/mock-application'),

  askKnowledge: (question: string, language: SupportedLanguage) =>
    request<{
      answer: string;
      abstained: boolean;
      citations: Array<{ title: string; url: string; lastVerifiedDate: string; version: string }>;
      sources: KnowledgeSource[];
    }>('/api/knowledge/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, language }),
    }),

  addKnowledgeSource: (payload: Omit<KnowledgeSource, 'id' | 'createdAt'>) =>
    request<KnowledgeSource>('/api/knowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  deleteKnowledgeSource: (id: string) =>
    request<{ ok: boolean }>(`/api/knowledge/${id}`, {
      method: 'DELETE',
    }),

  createEscalation: (customNote?: string) =>
    request<EscalationCase>('/api/escalations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customNote }),
    }),

  updateEscalationStatus: (id: string, status: EscalationCase['status']) =>
    request<EscalationCase>(`/api/escalations/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }),

  listScenarios: () => request<DemoScenarioSummary[]>('/api/scenarios'),

  loadScenario: (id: string, language?: SupportedLanguage) =>
    request<{ scenario: DemoScenarioSummary; workspace: WorkspaceData }>(`/api/scenarios/${id}/load`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(language ? { language } : {}),
    }),
};
