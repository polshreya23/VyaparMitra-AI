export type PageId =
  | 'landing'
  | 'dashboard'
  | 'assistant'
  | 'profile'
  | 'eligibility'
  | 'documents'
  | 'guidance'
  | 'application'
  | 'decision-pack'
  | 'trust'
  | 'escalation'
  | 'demo-lab';

export type SupportedLanguage = 'en' | 'hi' | 'mr' | 'gu' | 'ta' | 'te' | 'bn' | 'kn';

export const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; name: string; native: string; bcp47: string }> = [
  { code: 'en', name: 'English', native: 'English', bcp47: 'en-IN' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', bcp47: 'mr-IN' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', bcp47: 'gu-IN' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', bcp47: 'ta-IN' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', bcp47: 'bn-IN' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
];

export type StatutoryStatus = 'enacted' | 'commenced' | 'uncommenced' | 'superseded';

export type RequirementClass =
  | 'official-prerequisite'
  | 'internal-supporting'
  | 'conditional-exceptional';

export type DecisionStatus =
  | 'READY FOR MOCK APPLICATION'
  | 'ACTION REQUIRED'
  | 'MORE INFORMATION REQUIRED'
  | 'ELIGIBILITY NOT ESTABLISHED'
  | 'HUMAN REVIEW REQUIRED';

export type DocumentStatus =
  | 'Uploaded'
  | 'Processing'
  | 'Verified against available information'
  | 'Needs correction'
  | 'Missing'
  | 'Human verification required';

export type DocumentCategory =
  | 'PAN_BUSINESS'
  | 'AADHAAR_CONFIRMATION'
  | 'GST_CERTIFICATE'
  | 'BUSINESS_PROOF'
  | 'OTHER_EVIDENCE';

export interface FieldMetadata {
  source: 'user-confirmed' | 'ai-extracted' | 'document-extracted' | 'scenario-seeded' | 'missing';
  confirmed: boolean;
  updatedAt: string;
}

export interface BusinessProfile {
  id: string;
  businessName: string;
  ownerName: string;
  organizationType: string;
  businessActivity: string;
  sectorClassification: 'Manufacturing' | 'Services' | 'Trading' | '';
  businessAddress: string;
  state: string;
  district: string;
  pinCode: string;
  commencementDate: string;
  employeeCount: number | null;
  investmentInr: number | null;
  annualTurnoverInr: number | null;
  exportsExcludedConfirmed: boolean | null;
  panAvailable: boolean | null;
  panMaskedPlaceholder: string;
  gstinStatus: 'Registered' | 'Exempt / Below Threshold' | 'Applied' | 'Not Sure' | '';
  gstinMaskedPlaceholder: string;
  aadhaarPrerequisiteConfirmed: boolean | null;
  existingUdyamStatus: 'None' | 'Already Registered (Udyam)' | 'Legacy UAM / EM-II' | 'Not Sure' | '';
  preferredLanguage: SupportedLanguage;
  activeScenarioId: string | null;
  fieldMeta: Record<string, FieldMetadata>;
  updatedAt: string;
  createdAt: string;
}

export interface ContradictionItem {
  id: string;
  field: string;
  profileValue: string;
  conflictingValue: string;
  sourceLabel: string;
  severity: 'high' | 'medium';
  explanation: string;
  questionToResolve: string;
}

export interface RegulatoryRule {
  id: string;
  ruleCode: string;
  name: string;
  category: string;
  description: string;
  conditionSummary: string;
  configJson: Record<string, unknown>;
  sourceUrl: string;
  sourceTitle: string;
  sourceReference?: string;
  effectiveDate: string;
  lastVerifiedDate: string;
  version: string;
  verificationStatus: 'verified' | 'conditional' | 'needs-human-verification';
  statutoryStatus?: StatutoryStatus;
  requirementClass?: RequirementClass;
  enabled: boolean;
}

export interface RuleEvaluationResult {
  ruleId: string;
  ruleCode: string;
  ruleName: string;
  requirementType: 'mandatory' | 'conditional' | 'unresolved';
  requirementClass: RequirementClass;
  statutoryStatus: StatutoryStatus;
  outcome: 'PASS' | 'FAIL' | 'MISSING' | 'CONFLICT' | 'UNVERIFIED' | 'INFO';
  businessFactUsed: string;
  evaluationCondition: string;
  actualValue: string;
  applicableThreshold: string;
  evaluatedInput: string;
  reason: string;
  sourceTitle: string;
  sourceReference: string;
  sourceUrl: string;
  effectiveDate: string;
  lastVerifiedDate: string;
  version: string;
  verificationStatus: 'verified' | 'conditional' | 'needs-human-verification';
}

export interface RequirementChecklistItem {
  id: string;
  label: string;
  requirementClass: RequirementClass;
  status: 'satisfied' | 'pending' | 'conflict' | 'unverified' | 'optional-not-uploaded';
  note: string;
  portalUploadRequired: boolean;
  sourceReference: string;
}

export interface WhyMitraDecided {
  headline: string;
  summary: string;
  reviewDisposition:
    | 'READY'
    | 'ACTION REQUIRED'
    | 'MORE INFORMATION REQUIRED'
    | 'ELIGIBILITY NOT ESTABLISHED'
    | 'NEEDS HUMAN REVIEW';
  decisiveRules: Array<{ ruleCode: string; outcome: string; impact: string }>;
  boundaryCheck: string;
  statutoryNote: string;
  aiCannotOverride: true;
}

export interface EligibilityAssessment {
  id: string;
  profileId: string;
  overallStatus: DecisionStatus;
  reviewDisposition: WhyMitraDecided['reviewDisposition'];
  msmeCategory: 'Micro' | 'Small' | 'Medium' | 'Outside MSME Thresholds' | 'Undetermined';
  investmentTier: 'Micro' | 'Small' | 'Medium' | 'Above Medium' | 'Unknown';
  turnoverTier: 'Micro' | 'Small' | 'Medium' | 'Above Medium' | 'Unknown';
  completenessPercent: number;
  missingFields: string[];
  contradictions: ContradictionItem[];
  ruleResults: RuleEvaluationResult[];
  requirementChecklist: RequirementChecklistItem[];
  whyDecided: WhyMitraDecided;
  recommendedNextSteps: string[];
  evaluatedAt: string;
}

export interface UploadedDocument {
  id: string;
  profileId: string;
  category: DocumentCategory;
  originalName: string;
  storedFileName: string;
  mimeType: string;
  sizeBytes: number;
  consentGiven: boolean;
  consentTimestamp: string | null;
  status: DocumentStatus;
  extractedData: Record<string, string | number | null>;
  userCorrections: Record<string, string | number | null>;
  discrepancies: string[];
  ocrNote: string;
  uploadedAt: string;
  updatedAt: string;
}

export interface KnowledgeSource {
  id: string;
  title: string;
  url: string;
  authority: string;
  version: string;
  effectiveDate: string;
  lastVerifiedDate: string;
  verificationStatus: 'verified' | 'conditional' | 'needs-human-verification';
  statutoryStatus?: StatutoryStatus;
  sourceReference?: string;
  topicTags: string[];
  excerpt: string;
  hasConflictFlag: boolean;
  conflictNote?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  profileId: string;
  role: 'user' | 'assistant';
  content: string;
  language: SupportedLanguage;
  wasVoice: boolean;
  extractedFields?: Record<string, string | number | boolean | null>;
  confirmationState?: 'pending' | 'confirmed' | 'dismissed';
  explanationOfNeed?: string;
  missingHints?: string[];
  citations?: Array<{ title: string; url: string; lastVerifiedDate: string; version: string }>;
  createdAt: string;
}

export interface GuidanceStep {
  stepNumber: number;
  title: string;
  description: string;
  whyRequired: string;
  status: 'completed' | 'in-progress' | 'blocked' | 'pending';
  missingInfo: string[];
  actionRequired: string;
  officialSourceTitle: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
}

export interface EscalationCase {
  id: string;
  caseCode: string;
  profileId: string;
  businessName: string;
  regulatoryPathway: string;
  triggerReason: string;
  problemDescription: string;
  conflictingInfo: ContradictionItem[];
  missingEvidence: string[];
  rulesInvolved: Array<{ ruleCode: string; ruleName: string; outcome: string }>;
  sourcesReviewed: Array<{ title: string; url: string; version: string; lastVerifiedDate: string }>;
  questionsForHuman: string[];
  recommendedAction: string;
  status: 'Open' | 'Under Review' | 'Resolved';
  createdAt: string;
}

export interface DemoScenarioSummary {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  businessName: string;
  focusTag: string;
  description: string;
  expectedBehavior: string[];
  interactivePrompt: string;
}

export interface MockApplicationPayload {
  banner: string;
  isOfficialSubmission: false;
  disclaimer: string;
  generatedAt: string;
  readyForExport: boolean;
  blockingReasons: string[];
  sections: {
    identity: Record<string, string>;
    location: Record<string, string>;
    financials: Record<string, string>;
    prerequisites: Record<string, string>;
    ruleSummary: {
      overallStatus: string;
      evaluatedCategory: string;
      investmentTier: string;
      turnoverTier: string;
    };
  };
  officialPortalUrl: string;
}

export interface WorkspaceData {
  profile: BusinessProfile;
  documents: UploadedDocument[];
  assessment: EligibilityAssessment;
  guidance: GuidanceStep[];
  messages: ChatMessage[];
  escalations: EscalationCase[];
  assessmentHistory: Array<{
    id: string;
    overallStatus: string;
    msmeCategory: string;
    assessment: EligibilityAssessment;
    evaluatedAt: string;
  }>;
  rules: RegulatoryRule[];
  knowledgeSources: KnowledgeSource[];
  aiConfigured: boolean;
  activeModel: string;
}

export function formatInrShort(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) return 'Not provided';
  const crore = amount / 10_000_000;
  if (crore >= 1) return `₹${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)} Cr`;
  const lakh = amount / 100_000;
  if (lakh >= 1) return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} Lakh`;
  return `₹${amount.toLocaleString('en-IN')}`;
}
