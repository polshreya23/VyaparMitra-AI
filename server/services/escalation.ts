import crypto from 'crypto';
import type { BusinessProfile, EligibilityAssessment, EscalationCase, UploadedDocument } from '../types.ts';

export function buildEscalationCase(
  profile: BusinessProfile,
  assessment: EligibilityAssessment,
  documents: UploadedDocument[],
  customNote?: string
): EscalationCase {
  const triggerReasons: string[] = [];
  if (assessment.contradictions.length > 0) triggerReasons.push('Conflicting information between profile and records');
  if (assessment.ruleResults.some((r) => r.outcome === 'UNVERIFIED')) triggerReasons.push('Activity subject to unverified/conditional regulatory circular');
  if (assessment.overallStatus === 'ELIGIBILITY NOT ESTABLISHED') triggerReasons.push('Business exceeds verified MSME thresholds');
  if (documents.some((d) => d.status === 'Human verification required')) triggerReasons.push('Document could not be confidently verified by AI');
  if (triggerReasons.length === 0) {
    triggerReasons.push('Manual regulatory review requested by business owner');
  }

  const questionsForHuman: string[] = [];
  for (const c of assessment.contradictions) {
    questionsForHuman.push(`[${c.field}] ${c.questionToResolve}`);
  }
  if (profile.sectorClassification === 'Trading') {
    questionsForHuman.push('[Trading Scope] Which specific Priority Sector Lending (PSL) or state/central MSME benefits apply to this trading enterprise under current circulars?');
  }
  if (assessment.msmeCategory === 'Outside MSME Thresholds') {
    questionsForHuman.push('[Classification] Confirm whether exports, land/building, or non-qualifying items were excluded accurately before confirming non-MSME status.');
  }
  if (profile.gstinStatus === 'Not Sure' || profile.gstinStatus === 'Applied') {
    questionsForHuman.push('[GSTIN] Does the enterprise legally require GST registration under the CGST Act prior to Udyam filing?');
  }
  if (questionsForHuman.length === 0) {
    questionsForHuman.push('Please review the business profile and confirm readiness for independent self-declaration on udyamregistration.gov.in.');
  }

  const involvedRules = assessment.ruleResults
    .filter((r) => r.outcome !== 'PASS' || r.verificationStatus !== 'verified')
    .map((r) => ({
      ruleCode: r.ruleCode,
      ruleName: r.ruleName,
      outcome: r.outcome,
    }));

  const uniqueSources = new Map<string, { title: string; url: string; version: string; lastVerifiedDate: string }>();
  for (const r of assessment.ruleResults) {
    uniqueSources.set(r.sourceTitle, {
      title: r.sourceTitle,
      url: r.sourceUrl,
      version: r.version,
      lastVerifiedDate: r.lastVerifiedDate,
    });
  }

  const caseCode = `VM-ESC-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

  const problemSummary = [
    customNote?.trim(),
    assessment.contradictions.length > 0
      ? `Detected ${assessment.contradictions.length} conflict(s): ${assessment.contradictions.map((c) => c.field).join(', ')}.`
      : null,
    assessment.missingFields.length > 0
      ? `Missing ${assessment.missingFields.length} profile field(s).`
      : null,
    `Rule engine status: ${assessment.overallStatus}.`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    id: crypto.randomUUID(),
    caseCode,
    profileId: profile.id,
    businessName: profile.businessName || 'Unnamed Enterprise',
    regulatoryPathway: 'Udyam Registration (MSME — India)',
    triggerReason: triggerReasons.join(' · '),
    problemDescription: problemSummary,
    conflictingInfo: assessment.contradictions,
    missingEvidence: assessment.missingFields,
    rulesInvolved: involvedRules,
    sourcesReviewed: Array.from(uniqueSources.values()),
    questionsForHuman,
    recommendedAction:
      'Do not proceed with self-declaration until the questions above are verified by a Chartered Accountant, Company Secretary, or your local District Industries Centre (DIC).',
    status: 'Open',
    createdAt: new Date().toISOString(),
  };
}
