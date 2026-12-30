import crypto from 'crypto';
import { db } from '../db/database.ts';
import type {
  BusinessProfile,
  ContradictionItem,
  DecisionStatus,
  EligibilityAssessment,
  RegulatoryRule,
  RequirementChecklistItem,
  RuleEvaluationResult,
  UploadedDocument,
  WhyMitraDecided,
} from '../types.ts';

export function formatInrCrore(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) return 'Not provided';
  const crore = amount / 10_000_000;
  if (crore >= 1) {
    return `₹${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)} Crore`;
  }
  const lakh = amount / 100_000;
  if (lakh >= 1) {
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} Lakh`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function sanitizeSensitiveValue(input: string): { value: string; wasMasked: boolean } {
  if (!input) return { value: '', wasMasked: false };
  // Never store raw 12-digit Aadhaar, raw 10-char PAN numbers, or raw 10-digit Indian mobile numbers
  let value = input;
  let wasMasked = false;
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(value)) {
    value = value.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, 'XXXX-XXXX-****');
    wasMasked = true;
  }
  if (/\b([A-Z]{5})(\d{4})([A-Z])\b/i.test(value)) {
    value = value.replace(
      /\b([A-Z]{5})(\d{4})([A-Z])\b/gi,
      (_m, p1: string, _p2: string, p3: string) => `${p1.toUpperCase()}****${p3.toUpperCase()}`
    );
    wasMasked = true;
  }
  // Indian mobile numbers (+91 9876543210, +91-98765-43210, or standalone 10-digit starting 6-9)
  const phonePattern = /(\+91[\s-]?)?(?<!\d)([6-9]\d{4})[\s-]?(\d{5})(?!\d)/g;
  if (phonePattern.test(value)) {
    value = value.replace(phonePattern, (_m, cc?: string) => `${cc ? '+91-' : ''}XXXXX-*****`);
    wasMasked = true;
  }
  return { value, wasMasked };
}

const CORE_PROFILE_FIELDS: Array<{ key: keyof BusinessProfile; label: string }> = [
  { key: 'businessName', label: 'Business Name' },
  { key: 'ownerName', label: 'Owner / Proprietor Name' },
  { key: 'organizationType', label: 'Type of Organization' },
  { key: 'sectorClassification', label: 'Manufacturing / Services Classification' },
  { key: 'businessActivity', label: 'Primary Business Activity' },
  { key: 'businessAddress', label: 'Business Address' },
  { key: 'state', label: 'State' },
  { key: 'district', label: 'District' },
  { key: 'pinCode', label: 'PIN Code' },
  { key: 'commencementDate', label: 'Commencement Date' },
  { key: 'employeeCount', label: 'Number of Employees' },
  { key: 'investmentInr', label: 'Investment in Plant & Machinery / Equipment' },
  { key: 'annualTurnoverInr', label: 'Annual Turnover' },
  { key: 'panAvailable', label: 'PAN Availability Confirmation' },
  { key: 'gstinStatus', label: 'GSTIN Applicability / Status' },
  { key: 'aadhaarPrerequisiteConfirmed', label: 'Aadhaar-Linked Prerequisite Confirmation' },
  { key: 'existingUdyamStatus', label: 'Existing Udyam Registration Status' },
];

export function computeCompleteness(profile: BusinessProfile): { percent: number; missingFields: string[] } {
  const missing: string[] = [];
  let filled = 0;

  for (const field of CORE_PROFILE_FIELDS) {
    const val = profile[field.key];
    const isPresent = val !== null && val !== undefined && String(val).trim() !== '';
    if (isPresent) {
      filled += 1;
    } else {
      missing.push(field.label);
    }
  }

  return {
    percent: Math.round((filled / CORE_PROFILE_FIELDS.length) * 100),
    missingFields: missing,
  };
}

export function detectContradictions(profile: BusinessProfile, docs: UploadedDocument[]): ContradictionItem[] {
  const contradictions: ContradictionItem[] = [];

  if (
    profile.investmentInr !== null &&
    profile.annualTurnoverInr !== null &&
    profile.investmentInr > 100_000_000 &&
    profile.annualTurnoverInr === 0
  ) {
    contradictions.push({
      id: 'int-high-inv-zero-turn',
      field: 'Investment vs Annual Turnover',
      profileValue: `Investment ${formatInrCrore(profile.investmentInr)} with ₹0 turnover`,
      conflictingValue: 'Zero turnover despite >₹10 Cr machinery investment',
      sourceLabel: 'Internal Consistency Check',
      severity: 'medium',
      explanation: 'Large capital investment paired with zero reported turnover may indicate a pre-revenue unit or a missing turnover figure.',
      questionToResolve: 'Has commercial billing begun, or should prior-year turnover be updated?',
    });
  }

  if (profile.gstinStatus === 'Exempt / Below Threshold' && profile.annualTurnoverInr !== null && profile.annualTurnoverInr > 4_000_000) {
    contradictions.push({
      id: 'int-gst-turnover-mismatch',
      field: 'GSTIN Status vs Annual Turnover',
      profileValue: `GSTIN marked "${profile.gstinStatus}"`,
      conflictingValue: `Declared Annual Turnover is ${formatInrCrore(profile.annualTurnoverInr)}`,
      sourceLabel: 'Internal Consistency Check (CGST Act Threshold Guidance)',
      severity: 'high',
      explanation:
        'Annual turnover above ₹40 Lakh (or ₹20 Lakh for many services / special category states) typically requires verifying whether GST registration applies under the CGST Act, 2017.',
      questionToResolve: 'Are your supplies GST-exempt, or do you need to confirm GSTIN registration status with a CA?',
    });
  }

  if (profile.pinCode && !/^\d{6}$/.test(profile.pinCode.trim())) {
    contradictions.push({
      id: 'int-invalid-pin',
      field: 'PIN Code',
      profileValue: profile.pinCode,
      conflictingValue: 'Indian PIN codes must contain exactly 6 digits',
      sourceLabel: 'Format Validation Check',
      severity: 'medium',
      explanation: 'The entered PIN code does not match the standard 6-digit Indian postal format.',
      questionToResolve: 'Please confirm the correct 6-digit PIN code for the business premises.',
    });
  }

  for (const doc of docs) {
    const merged: Record<string, string | number | null> = {
      ...doc.extractedData,
      ...doc.userCorrections,
    };

    const docBusinessName = merged.businessName ? String(merged.businessName).trim() : '';
    if (
      docBusinessName &&
      profile.businessName &&
      docBusinessName.toLowerCase().replace(/[^a-z0-9]/g, '') !== profile.businessName.toLowerCase().replace(/[^a-z0-9]/g, '')
    ) {
      contradictions.push({
        id: `doc-name-${doc.id}`,
        field: 'Business Name',
        profileValue: profile.businessName,
        conflictingValue: docBusinessName,
        sourceLabel: `Internal Evidence: ${doc.originalName}`,
        severity: 'high',
        explanation: 'The legal/trade name extracted from the supporting document does not match the Business Name in your profile.',
        questionToResolve: 'Which legal business name matches your PAN/GST records, and is there a trade-name alias?',
      });
    }

    const docOwnerName = merged.ownerName ? String(merged.ownerName).trim() : '';
    if (
      docOwnerName &&
      profile.ownerName &&
      docOwnerName.toLowerCase().replace(/[^a-z0-9]/g, '') !== profile.ownerName.toLowerCase().replace(/[^a-z0-9]/g, '')
    ) {
      contradictions.push({
        id: `doc-owner-${doc.id}`,
        field: 'Owner / Authorized Signatory Name',
        profileValue: profile.ownerName,
        conflictingValue: docOwnerName,
        sourceLabel: `Internal Evidence: ${doc.originalName}`,
        severity: 'high',
        explanation: 'The owner/signatory name in the supporting document differs from the profile owner name.',
        questionToResolve: 'Please verify who is the legal proprietor/authorized signatory recorded on Aadhaar and PAN.',
      });
    }

    const docTurnover = merged.annualTurnoverInr !== undefined && merged.annualTurnoverInr !== null ? Number(merged.annualTurnoverInr) : null;
    if (
      docTurnover !== null &&
      !Number.isNaN(docTurnover) &&
      profile.annualTurnoverInr !== null &&
      Math.abs(docTurnover - profile.annualTurnoverInr) > Math.max(100_000, profile.annualTurnoverInr * 0.1)
    ) {
      contradictions.push({
        id: `doc-turnover-${doc.id}`,
        field: 'Annual Turnover',
        profileValue: formatInrCrore(profile.annualTurnoverInr),
        conflictingValue: formatInrCrore(docTurnover),
        sourceLabel: `Internal Evidence: ${doc.originalName}`,
        severity: 'high',
        explanation: 'Reported turnover differs by more than 10% from the turnover figure present in the supporting document.',
        questionToResolve: 'Does the document represent a different financial year, or include GST/exports that should be excluded?',
      });
    }

    const docOrgType = merged.organizationType ? String(merged.organizationType).trim() : '';
    if (
      docOrgType &&
      profile.organizationType &&
      docOrgType.toLowerCase() !== profile.organizationType.toLowerCase()
    ) {
      contradictions.push({
        id: `doc-org-${doc.id}`,
        field: 'Type of Organization',
        profileValue: profile.organizationType,
        conflictingValue: docOrgType,
        sourceLabel: `Internal Evidence: ${doc.originalName}`,
        severity: 'high',
        explanation: 'The organization constitution (e.g., Proprietorship vs Partnership / Pvt Ltd) in the document conflicts with your profile.',
        questionToResolve: 'Please confirm the exact legal constitution shown on your PAN/incorporation record.',
      });
    }
  }

  return contradictions;
}

type Tier = 'Micro' | 'Small' | 'Medium' | 'Above Medium' | 'Unknown';

function getTierRank(tier: Tier): number {
  switch (tier) {
    case 'Micro': return 1;
    case 'Small': return 2;
    case 'Medium': return 3;
    case 'Above Medium': return 4;
    default: return 0;
  }
}

export function evaluateEligibility(profile: BusinessProfile, docs?: UploadedDocument[]): EligibilityAssessment {
  const documents = docs ?? db.listDocuments(profile.id);
  const rules = db.listRules().filter((r) => r.enabled);
  const ruleResults: RuleEvaluationResult[] = [];
  const { percent, missingFields } = computeCompleteness(profile);
  const contradictions = detectContradictions(profile, documents);

  const clsRule = rules.find((r) => r.ruleCode === 'UDYAM-CLS-001');
  const limits = (clsRule?.configJson ?? {
    micro: { maxInvestmentInr: 25_000_000, maxTurnoverInr: 100_000_000 },
    small: { maxInvestmentInr: 250_000_000, maxTurnoverInr: 1_000_000_000 },
    medium: { maxInvestmentInr: 1_250_000_000, maxTurnoverInr: 5_000_000_000 },
  }) as {
    micro: { maxInvestmentInr: number; maxTurnoverInr: number };
    small: { maxInvestmentInr: number; maxTurnoverInr: number };
    medium: { maxInvestmentInr: number; maxTurnoverInr: number };
  };

  let investmentTier: Tier = 'Unknown';
  if (profile.investmentInr !== null && profile.investmentInr >= 0) {
    if (profile.investmentInr <= limits.micro.maxInvestmentInr) investmentTier = 'Micro';
    else if (profile.investmentInr <= limits.small.maxInvestmentInr) investmentTier = 'Small';
    else if (profile.investmentInr <= limits.medium.maxInvestmentInr) investmentTier = 'Medium';
    else investmentTier = 'Above Medium';
  }

  let turnoverTier: Tier = 'Unknown';
  if (profile.annualTurnoverInr !== null && profile.annualTurnoverInr >= 0) {
    if (profile.annualTurnoverInr <= limits.micro.maxTurnoverInr) turnoverTier = 'Micro';
    else if (profile.annualTurnoverInr <= limits.small.maxTurnoverInr) turnoverTier = 'Small';
    else if (profile.annualTurnoverInr <= limits.medium.maxTurnoverInr) turnoverTier = 'Medium';
    else turnoverTier = 'Above Medium';
  }

  let msmeCategory: EligibilityAssessment['msmeCategory'] = 'Undetermined';
  if (investmentTier === 'Above Medium' || turnoverTier === 'Above Medium') {
    msmeCategory = 'Outside MSME Thresholds';
  } else if (investmentTier !== 'Unknown' && turnoverTier !== 'Unknown') {
    const maxRank = Math.max(getTierRank(investmentTier), getTierRank(turnoverTier));
    msmeCategory = maxRank === 1 ? 'Micro' : maxRank === 2 ? 'Small' : 'Medium';
  }

  const pushRuleResult = (
    rule: RegulatoryRule,
    requirementType: RuleEvaluationResult['requirementType'],
    outcome: RuleEvaluationResult['outcome'],
    evidence: {
      businessFactUsed: string;
      evaluationCondition: string;
      actualValue: string;
      applicableThreshold: string;
      evaluatedInput?: string;
      reason: string;
    }
  ) => {
    ruleResults.push({
      ruleId: rule.id,
      ruleCode: rule.ruleCode,
      ruleName: rule.name,
      requirementType,
      requirementClass: rule.requirementClass ?? 'official-prerequisite',
      statutoryStatus: rule.statutoryStatus ?? 'commenced',
      outcome,
      businessFactUsed: evidence.businessFactUsed,
      evaluationCondition: evidence.evaluationCondition,
      actualValue: evidence.actualValue,
      applicableThreshold: evidence.applicableThreshold,
      evaluatedInput: evidence.evaluatedInput ?? evidence.actualValue,
      reason: evidence.reason,
      sourceTitle: rule.sourceTitle,
      sourceReference: rule.sourceReference ?? rule.sourceTitle,
      sourceUrl: rule.sourceUrl,
      effectiveDate: rule.effectiveDate,
      lastVerifiedDate: rule.lastVerifiedDate,
      version: rule.version,
      verificationStatus: rule.verificationStatus,
    });
  };

  for (const rule of rules) {
    switch (rule.ruleCode) {
      case 'UDYAM-CLS-001': {
        const inputText = `Investment: ${formatInrCrore(profile.investmentInr)} · Turnover: ${formatInrCrore(profile.annualTurnoverInr)}`;
        const capText = `Micro ≤ ${formatInrCrore(limits.micro.maxInvestmentInr)} / ${formatInrCrore(limits.micro.maxTurnoverInr)} · Small ≤ ${formatInrCrore(limits.small.maxInvestmentInr)} / ${formatInrCrore(limits.small.maxTurnoverInr)} · Medium ≤ ${formatInrCrore(limits.medium.maxInvestmentInr)} / ${formatInrCrore(limits.medium.maxTurnoverInr)}`;
        const hasTurnoverConflict = contradictions.some((c) => c.field === 'Annual Turnover');
        if (hasTurnoverConflict) {
          pushRuleResult(rule, 'unresolved', 'CONFLICT', {
            businessFactUsed: 'investmentInr + annualTurnoverInr vs supporting document',
            evaluationCondition: 'Both criteria must be consistent across records and within Medium ceiling',
            actualValue: inputText,
            applicableThreshold: capText,
            reason: 'Supporting document turnover conflicts with declared profile turnover. Automated classification is paused until reconciled.',
          });
        } else if (investmentTier === 'Unknown' || turnoverTier === 'Unknown') {
          pushRuleResult(rule, 'unresolved', 'MISSING', {
            businessFactUsed: 'investmentInr + annualTurnoverInr',
            evaluationCondition: 'Both Investment (WDV) AND Annual Turnover (net of GST & exports) are required',
            actualValue: inputText,
            applicableThreshold: capText,
            reason: 'Unresolved eligibility: cannot classify until both plant & machinery/equipment investment and annual turnover (net of exports) are confirmed.',
          });
        } else if (msmeCategory === 'Outside MSME Thresholds') {
          const breaches: string[] = [];
          if (profile.investmentInr !== null && profile.investmentInr > limits.medium.maxInvestmentInr) {
            breaches.push(`Investment exceeds Medium ceiling by ${formatInrCrore(profile.investmentInr - limits.medium.maxInvestmentInr)}`);
          }
          if (profile.annualTurnoverInr !== null && profile.annualTurnoverInr > limits.medium.maxTurnoverInr) {
            breaches.push(`Turnover exceeds Medium ceiling by ${formatInrCrore(profile.annualTurnoverInr - limits.medium.maxTurnoverInr)}`);
          }
          pushRuleResult(rule, 'mandatory', 'FAIL', {
            businessFactUsed: 'investmentInr + annualTurnoverInr',
            evaluationCondition: `Investment ≤ ${formatInrCrore(limits.medium.maxInvestmentInr)} AND Turnover ≤ ${formatInrCrore(limits.medium.maxTurnoverInr)}`,
            actualValue: inputText,
            applicableThreshold: `Medium max: ${formatInrCrore(limits.medium.maxInvestmentInr)} inv / ${formatInrCrore(limits.medium.maxTurnoverInr)} turn`,
            reason: `Exceeds active S.O. 1364(E) Medium ceiling. ${breaches.join('; ')}.`,
          });
        } else {
          const appliedCap =
            msmeCategory === 'Micro'
              ? limits.micro
              : msmeCategory === 'Small'
              ? limits.small
              : limits.medium;
          pushRuleResult(rule, 'mandatory', 'PASS', {
            businessFactUsed: 'investmentInr + annualTurnoverInr',
            evaluationCondition: `Composite tier = max(Investment tier, Turnover tier)`,
            actualValue: `${inputText} (${investmentTier} / ${turnoverTier})`,
            applicableThreshold: `${msmeCategory} max: ${formatInrCrore(appliedCap.maxInvestmentInr)} inv & ${formatInrCrore(appliedCap.maxTurnoverInr)} turn`,
            reason: `Qualifies as ${msmeCategory} Enterprise under S.O. 1364(E) (effective April 1, 2025). Investment tier: ${investmentTier}; Turnover tier: ${turnoverTier}.`,
          });
        }
        break;
      }

      case 'UDYAM-EXP-002': {
        if (profile.annualTurnoverInr === null) {
          pushRuleResult(rule, 'conditional', 'MISSING', {
            businessFactUsed: 'annualTurnoverInr + exportsExcludedConfirmed',
            evaluationCondition: 'Declared turnover must exclude exports of goods/services and GST',
            actualValue: 'Annual turnover not provided',
            applicableThreshold: 'Exports = ₹0 counted toward MSME limit',
            reason: 'Confirm annual turnover and whether export revenue is excluded.',
          });
        } else if (profile.exportsExcludedConfirmed === true) {
          pushRuleResult(rule, 'conditional', 'PASS', {
            businessFactUsed: 'exportsExcludedConfirmed',
            evaluationCondition: 'exportsExcludedConfirmed === true',
            actualValue: 'Confirmed (exports excluded)',
            applicableThreshold: 'Exports excluded per S.O. 2119(E)',
            reason: 'Turnover is confirmed net of exports of goods/services as permitted by Ministry of MSME guidelines.',
          });
        } else {
          pushRuleResult(rule, 'unresolved', 'MISSING', {
            businessFactUsed: 'exportsExcludedConfirmed',
            evaluationCondition: 'exportsExcludedConfirmed === true',
            actualValue: profile.exportsExcludedConfirmed === false ? 'No / Needs adjustment' : 'Not confirmed',
            applicableThreshold: 'Exports must be excluded before locking tier',
            reason: 'Please confirm whether exports of goods or services are excluded from your declared annual turnover.',
          });
        }
        break;
      }

      case 'UDYAM-ID-003': {
        if (profile.aadhaarPrerequisiteConfirmed === true) {
          pushRuleResult(rule, 'mandatory', 'PASS', {
            businessFactUsed: 'aadhaarPrerequisiteConfirmed',
            evaluationCondition: 'Signatory confirms Aadhaar-mobile OTP readiness (no upload / no raw storage)',
            actualValue: 'Confirmed ready (number never stored)',
            applicableThreshold: 'Required on udyamregistration.gov.in',
            reason: 'Owner/authorized signatory confirmed Aadhaar-linked OTP e-KYC readiness for the paperless official portal.',
          });
        } else {
          pushRuleResult(rule, 'mandatory', 'MISSING', {
            businessFactUsed: 'aadhaarPrerequisiteConfirmed',
            evaluationCondition: 'Signatory confirms Aadhaar-mobile OTP readiness',
            actualValue: profile.aadhaarPrerequisiteConfirmed === false ? 'Not available yet' : 'Not confirmed',
            applicableThreshold: 'Required on udyamregistration.gov.in',
            reason: 'Official Udyam Registration requires Aadhaar OTP verification. Confirm readiness without sharing your Aadhaar number.',
          });
        }
        break;
      }

      case 'UDYAM-ID-004': {
        if (profile.panAvailable === true) {
          pushRuleResult(rule, 'mandatory', 'PASS', {
            businessFactUsed: 'panAvailable + organizationType',
            evaluationCondition: 'Entity PAN (or individual PAN for unregistered proprietorship) available',
            actualValue: profile.panMaskedPlaceholder ? `Confirmed (${profile.panMaskedPlaceholder})` : 'PAN availability confirmed',
            applicableThreshold: 'Mandatory per S.O. 1055(E) (no PDF upload needed)',
            reason: 'PAN availability confirmed for ITR-linked aggregation on the official portal. No scanned PAN upload is required.',
          });
        } else {
          pushRuleResult(rule, 'mandatory', 'MISSING', {
            businessFactUsed: 'panAvailable',
            evaluationCondition: 'Entity PAN (or individual PAN for unregistered proprietorship) available',
            actualValue: profile.panAvailable === false ? 'PAN unavailable' : 'Not confirmed',
            applicableThreshold: 'Mandatory per S.O. 1055(E)',
            reason: 'PAN is required for Udyam Registration. Confirm business or proprietor PAN availability before official filing.',
          });
        }
        break;
      }

      case 'UDYAM-GST-005': {
        const hasGstConflict = contradictions.some((c) => c.field === 'GSTIN Status vs Annual Turnover');
        if (hasGstConflict) {
          pushRuleResult(rule, 'conditional', 'CONFLICT', {
            businessFactUsed: 'gstinStatus + annualTurnoverInr',
            evaluationCondition: 'GST exemption only applies if exempt under CGST Act, 2017',
            actualValue: `GSTIN: ${profile.gstinStatus} · Turnover: ${formatInrCrore(profile.annualTurnoverInr)}`,
            applicableThreshold: 'Indicative GST threshold ₹40L goods / ₹20L services (verify with CA)',
            reason: 'Declared turnover exceeds typical GST exemption thresholds. Verify CGST Act applicability with a CA before filing.',
          });
        } else if (!profile.gstinStatus || profile.gstinStatus === 'Not Sure') {
          pushRuleResult(rule, 'conditional', 'MISSING', {
            businessFactUsed: 'gstinStatus',
            evaluationCondition: 'Must be Registered or legally Exempt under CGST Act, 2017',
            actualValue: profile.gstinStatus || 'Not specified',
            applicableThreshold: 'Mandatory only if liable under CGST Act (S.O. 1055(E))',
            reason: 'Clarify whether your enterprise is GST-registered or exempt under the CGST Act.',
          });
        } else if (profile.gstinStatus === 'Applied') {
          pushRuleResult(rule, 'conditional', 'INFO', {
            businessFactUsed: 'gstinStatus',
            evaluationCondition: 'GSTIN registration status check',
            actualValue: 'GST Registration Applied',
            applicableThreshold: 'Valid GSTIN needed once allotted if liable',
            reason: 'Await GSTIN allotment or verify transitional filing applicability before completing official portal entry.',
          });
        } else {
          pushRuleResult(rule, 'conditional', 'PASS', {
            businessFactUsed: 'gstinStatus',
            evaluationCondition: 'GSTIN alignment with CGST Act, 2017',
            actualValue: profile.gstinStatus,
            applicableThreshold: 'Per S.O. 1055(E) (exempt units need only Aadhaar + PAN)',
            reason:
              profile.gstinStatus === 'Registered'
                ? 'GSTIN status confirmed as registered. Keep your GSTIN handy for the official portal.'
                : 'Self-declared as exempt / below GST threshold under CGST Act, 2017.',
          });
        }
        break;
      }

      case 'UDYAM-PRF-006': {
        const requiredKeys: Array<[keyof BusinessProfile, string]> = [
          ['businessName', 'Business Name'],
          ['ownerName', 'Owner Name'],
          ['organizationType', 'Organization Type'],
          ['sectorClassification', 'Sector'],
          ['businessActivity', 'Business Activity'],
          ['businessAddress', 'Address'],
          ['state', 'State'],
          ['district', 'District'],
          ['pinCode', 'PIN Code'],
          ['commencementDate', 'Commencement Date'],
        ];
        const missingCore = requiredKeys.filter(([k]) => !String(profile[k] || '').trim()).map(([, label]) => label);
        const identityConflict = contradictions.some(
          (c) => c.field === 'Business Name' || c.field === 'Owner / Authorized Signatory Name' || c.field === 'Type of Organization' || c.field === 'PIN Code'
        );
        if (identityConflict) {
          pushRuleResult(rule, 'mandatory', 'CONFLICT', {
            businessFactUsed: 'Core identity & location fields vs supporting documents',
            evaluationCondition: 'Identity fields must match Aadhaar/PAN/GST records with valid 6-digit PIN',
            actualValue: 'Conflicting identity record(s) detected',
            applicableThreshold: '0 high-severity mismatches',
            reason: 'One or more identity fields conflict with supporting documents or format validation rules.',
          });
        } else if (missingCore.length > 0) {
          pushRuleResult(rule, 'mandatory', 'MISSING', {
            businessFactUsed: '10 core self-declaration identity & location fields',
            evaluationCondition: 'All 10 mandatory identity fields must be present',
            actualValue: `${10 - missingCore.length}/10 present (Missing: ${missingCore.join(', ')})`,
            applicableThreshold: '10/10 fields complete',
            reason: 'Complete all core enterprise identity and location fields before preparing the mock application.',
          });
        } else {
          pushRuleResult(rule, 'mandatory', 'PASS', {
            businessFactUsed: '10 core self-declaration identity & location fields',
            evaluationCondition: 'All 10 mandatory identity fields must be present',
            actualValue: `10/10 complete (${profile.businessName} · ${profile.district}, ${profile.state})`,
            applicableThreshold: '10/10 fields complete',
            reason: 'All mandatory enterprise identity and location fields are present with no contradictions.',
          });
        }
        break;
      }

      case 'UDYAM-EXS-007': {
        if (!profile.existingUdyamStatus || profile.existingUdyamStatus === 'Not Sure') {
          pushRuleResult(rule, 'mandatory', 'MISSING', {
            businessFactUsed: 'existingUdyamStatus',
            evaluationCondition: 'Verify no duplicate Udyam exists for the same PAN/entity',
            actualValue: profile.existingUdyamStatus || 'Not specified',
            applicableThreshold: 'Max 1 active Udyam per enterprise',
            reason: 'Confirm whether you already hold an Udyam Registration or legacy UAM/EM-II.',
          });
        } else if (profile.existingUdyamStatus === 'Already Registered (Udyam)') {
          pushRuleResult(rule, 'mandatory', 'INFO', {
            businessFactUsed: 'existingUdyamStatus',
            evaluationCondition: 'No duplicate Udyam Registration allowed',
            actualValue: 'Already Registered (Udyam)',
            applicableThreshold: 'Use "Update Udyam Registration" pathway',
            reason: 'Do not file a duplicate Udyam Registration. Update your existing record directly on udyamregistration.gov.in.',
          });
        } else if (profile.existingUdyamStatus === 'Legacy UAM / EM-II') {
          pushRuleResult(rule, 'mandatory', 'INFO', {
            businessFactUsed: 'existingUdyamStatus',
            evaluationCondition: 'Legacy registrations migrate rather than duplicate',
            actualValue: 'Legacy UAM / EM-II',
            applicableThreshold: 'Use official migration/re-registration option',
            reason: 'Use the official migration pathway on udyamregistration.gov.in rather than filing as an unregistered entity.',
          });
        } else {
          pushRuleResult(rule, 'mandatory', 'PASS', {
            businessFactUsed: 'existingUdyamStatus',
            evaluationCondition: 'No duplicate Udyam Registration exists',
            actualValue: 'None (Fresh registration)',
            applicableThreshold: 'Max 1 active Udyam per enterprise',
            reason: 'Eligible to proceed with a fresh paperless Udyam self-declaration.',
          });
        }
        break;
      }

      case 'UDYAM-TRD-008': {
        if (profile.sectorClassification === 'Trading') {
          pushRuleResult(rule, 'unresolved', 'UNVERIFIED', {
            businessFactUsed: 'sectorClassification',
            evaluationCondition: 'Trading entities eligible primarily for PSL benefits — scheme scope needs review',
            actualValue: 'Trading (Retail / Wholesale)',
            applicableThreshold: 'Verify latest Ministry circular for non-PSL schemes',
            reason: 'Retail & wholesale traders qualify under Udyam primarily for Priority Sector Lending (PSL). Verify specific subsidy eligibility with a DIC advisor.',
          });
        } else if (profile.sectorClassification) {
          pushRuleResult(rule, 'conditional', 'PASS', {
            businessFactUsed: 'sectorClassification',
            evaluationCondition: 'Manufacturing and Services are in core Udyam scope',
            actualValue: profile.sectorClassification,
            applicableThreshold: 'Manufacturing / Services',
            reason: 'Manufacturing and Service enterprises qualify under core Udyam scope.',
          });
        } else {
          pushRuleResult(rule, 'conditional', 'MISSING', {
            businessFactUsed: 'sectorClassification',
            evaluationCondition: 'Must identify Manufacturing, Services, or Trading',
            actualValue: 'Not selected',
            applicableThreshold: 'Valid sector selection',
            reason: 'Specify whether the enterprise performs Manufacturing, Services, or Trading.',
          });
        }
        break;
      }

      case 'MSMED-2026-009': {
        pushRuleResult(rule, 'conditional', 'INFO', {
          businessFactUsed: 'Regulatory pathway: Udyam Registration (Act No. 16 of 2026)',
          evaluationCondition: 'Check commenced provisions under S.O. 5575(E) dt. 12.10.2026',
          actualValue: 'Sec. 2–7, 11, 13–17 (eff. 15 Oct 2026) & Sec. 12 (eff. 15 Dec 2026)',
          applicableThreshold: 'In force as of 29 Dec 2026',
          reason: 'Core MSMED Amendment Act, 2026 provisions formalizing Udyam, CPSE TReDS invoice routing, and MSEFC composition are currently commenced and active.',
        });
        break;
      }

      case 'MSMED-2026-010': {
        pushRuleResult(rule, 'conditional', 'INFO', {
          businessFactUsed: 'Dispute-resolution applicability check (not active for filing)',
          evaluationCondition: 'Verify Gazette commencement date before citing Sec. 8–10 changes',
          actualValue: 'Sec. 8, 9, 10: No commencement date notified yet',
          applicableThreshold: 'Do NOT apply until notified; MSMED Act, 2006 Sec. 18–19 apply',
          reason: 'Enacted but UNCOMMENCED provision. Pre-existing Sections 18 and 19 of the MSMED Act, 2006 continue to govern conciliation, arbitration, and award challenges.',
        });
        break;
      }
    }
  }

  // Three-part regulatory separation: Official Prerequisites vs Internal Evidence vs Conditional/Exceptional
  const requirementChecklist: RequirementChecklistItem[] = [
    // 1. Official Registration Prerequisites (Paperless Portal — NO uploads needed)
    {
      id: 'pre-aadhaar',
      label: 'Aadhaar-linked mobile OTP readiness (Signatory)',
      requirementClass: 'official-prerequisite',
      status: profile.aadhaarPrerequisiteConfirmed === true ? 'satisfied' : 'pending',
      note: 'Entered via OTP on udyamregistration.gov.in — NO scan upload, and never stored here.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 2119(E) Para 6',
    },
    {
      id: 'pre-pan',
      label: 'PAN availability (Proprietor / Entity PAN)',
      requirementClass: 'official-prerequisite',
      status: profile.panAvailable === true ? 'satisfied' : 'pending',
      note: 'Portal auto-pulls ITR investment/turnover via PAN — NO PDF upload required.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 1055(E) dt. 05.03.2021',
    },
    {
      id: 'pre-identity',
      label: 'Core identity, address, NIC activity & commencement date',
      requirementClass: 'official-prerequisite',
      status: contradictions.some((c) => ['Business Name', 'Owner / Authorized Signatory Name', 'Type of Organization', 'PIN Code'].includes(c.field))
        ? 'conflict'
        : missingFields.some((f) => ['Business Name', 'Owner / Proprietor Name', 'Type of Organization', 'Manufacturing / Services Classification', 'Primary Business Activity', 'Business Address', 'State', 'District', 'PIN Code', 'Commencement Date'].includes(f))
        ? 'pending'
        : 'satisfied',
      note: 'Self-declared directly on the official portal; name must match Aadhaar & PAN.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 2119(E) Official Form',
    },
    {
      id: 'pre-financials',
      label: 'Investment (WDV) & Annual Turnover figures',
      requirementClass: 'official-prerequisite',
      status: contradictions.some((c) => c.field === 'Annual Turnover')
        ? 'conflict'
        : profile.investmentInr !== null && profile.annualTurnoverInr !== null
        ? 'satisfied'
        : 'pending',
      note: 'Pulled from ITR/GST where linked; declared under S.O. 1364(E) thresholds.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 1364(E) dt. 21.03.2025',
    },
    // 2. Internal Supporting Evidence (Optional pre-filing checks — NOT Udyam uploads)
    {
      id: 'int-pan-copy',
      label: 'Redacted PAN reference copy (internal cross-check only)',
      requirementClass: 'internal-supporting',
      status: documents.some((d) => d.category === 'PAN_BUSINESS' && (d.status === 'Needs correction' || d.status === 'Human verification required'))
        ? 'conflict'
        : documents.some((d) => d.category === 'PAN_BUSINESS')
        ? 'satisfied'
        : 'optional-not-uploaded',
      note: 'Optional internal check to catch spelling mismatches before filing. NOT uploaded to Udyam portal.',
      portalUploadRequired: false,
      sourceReference: 'VyaparMitra Pre-Filing Check',
    },
    {
      id: 'int-gst-copy',
      label: 'GST summary / REG-06 sample (internal cross-check only)',
      requirementClass: 'internal-supporting',
      status: documents.some((d) => d.category === 'GST_CERTIFICATE' && (d.status === 'Needs correction' || d.status === 'Human verification required'))
        ? 'conflict'
        : documents.some((d) => d.category === 'GST_CERTIFICATE')
        ? 'satisfied'
        : 'optional-not-uploaded',
      note: 'Optional internal consistency check for constitution & turnover. NOT uploaded to Udyam portal.',
      portalUploadRequired: false,
      sourceReference: 'VyaparMitra Pre-Filing Check',
    },
    {
      id: 'int-biz-proof',
      label: 'Financial / audited summary (internal cross-check only)',
      requirementClass: 'internal-supporting',
      status: documents.some((d) => d.category === 'BUSINESS_PROOF' && (d.status === 'Needs correction' || d.status === 'Human verification required'))
        ? 'conflict'
        : documents.some((d) => d.category === 'BUSINESS_PROOF')
        ? 'satisfied'
        : 'optional-not-uploaded',
      note: 'Optional backup for your CA/advisor verifying WDV machinery & export exclusions. NOT uploaded to Udyam portal.',
      portalUploadRequired: false,
      sourceReference: 'VyaparMitra Pre-Filing Check',
    },
    // 3. Conditional / Exceptional Requirements
    {
      id: 'cond-gstin',
      label: 'GSTIN (mandatory ONLY if liable under CGST Act, 2017)',
      requirementClass: 'conditional-exceptional',
      status: contradictions.some((c) => c.field === 'GSTIN Status vs Annual Turnover')
        ? 'conflict'
        : profile.gstinStatus === 'Registered' || profile.gstinStatus === 'Exempt / Below Threshold'
        ? 'satisfied'
        : 'pending',
      note: 'Exempt businesses below CGST threshold can register with Aadhaar + PAN alone.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 1055(E) Para 5',
    },
    {
      id: 'cond-exports',
      label: 'Export turnover exclusion confirmation',
      requirementClass: 'conditional-exceptional',
      status: profile.exportsExcludedConfirmed === true ? 'satisfied' : 'pending',
      note: 'Applicable if you export goods/services; exports are excluded from MSME turnover limits.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 2119(E) Para 4–5',
    },
    {
      id: 'cond-existing',
      label: 'Existing Udyam update / legacy UAM migration check',
      requirementClass: 'conditional-exceptional',
      status:
        profile.existingUdyamStatus === 'None'
          ? 'satisfied'
          : profile.existingUdyamStatus === 'Already Registered (Udyam)' || profile.existingUdyamStatus === 'Legacy UAM / EM-II'
          ? 'unverified'
          : 'pending',
      note: 'Prevents duplicate filings; existing holders update or migrate rather than re-registering.',
      portalUploadRequired: false,
      sourceReference: 'S.O. 2119(E) Para 6(6) & 7',
    },
    {
      id: 'cond-trading',
      label: 'Retail / wholesale trade PSL benefit-scope verification',
      requirementClass: 'conditional-exceptional',
      status: profile.sectorClassification === 'Trading' ? 'unverified' : profile.sectorClassification ? 'satisfied' : 'pending',
      note: 'Triggered only for Trading enterprises; PSL benefits apply, verify other schemes with DIC.',
      portalUploadRequired: false,
      sourceReference: 'OM dt. 02.07.2021',
    },
  ];

  // Determine overall status deterministically (AI can never override this)
  const hasHighConflict = contradictions.some((c) => c.severity === 'high');
  const hasUnverifiedTriggered = ruleResults.some((r) => r.outcome === 'UNVERIFIED');
  const hasDocNeedsHuman = documents.some((d) => d.status === 'Human verification required');
  const hasFailedClassification = msmeCategory === 'Outside MSME Thresholds';
  const hasMissingMandatory = ruleResults.some((r) => r.requirementType === 'mandatory' && r.outcome === 'MISSING');
  const hasMissingClassification = investmentTier === 'Unknown' || turnoverTier === 'Unknown';

  let overallStatus: DecisionStatus;
  let reviewDisposition: WhyMitraDecided['reviewDisposition'];
  if (hasHighConflict || hasUnverifiedTriggered || hasDocNeedsHuman) {
    overallStatus = 'HUMAN REVIEW REQUIRED';
    reviewDisposition = 'NEEDS HUMAN REVIEW';
  } else if (hasFailedClassification) {
    overallStatus = 'ELIGIBILITY NOT ESTABLISHED';
    reviewDisposition = 'ELIGIBILITY NOT ESTABLISHED';
  } else if (hasMissingClassification || hasMissingMandatory) {
    overallStatus = 'MORE INFORMATION REQUIRED';
    reviewDisposition = 'MORE INFORMATION REQUIRED';
  } else if (
    contradictions.length > 0 ||
    profile.existingUdyamStatus === 'Already Registered (Udyam)' ||
    profile.existingUdyamStatus === 'Legacy UAM / EM-II' ||
    profile.gstinStatus === 'Not Sure' ||
    profile.gstinStatus === 'Applied' ||
    profile.exportsExcludedConfirmed !== true ||
    documents.some((d) => d.status === 'Needs correction')
  ) {
    overallStatus = 'ACTION REQUIRED';
    reviewDisposition = 'ACTION REQUIRED';
  } else {
    overallStatus = 'READY FOR MOCK APPLICATION';
    reviewDisposition = 'READY';
  }

  const decisiveRules = ruleResults
    .filter((r) => ['FAIL', 'CONFLICT', 'UNVERIFIED', 'MISSING'].includes(r.outcome) || r.ruleCode === 'UDYAM-CLS-001')
    .slice(0, 5)
    .map((r) => ({
      ruleCode: r.ruleCode,
      outcome: r.outcome,
      impact: r.reason,
    }));

  const boundaryCheck =
    investmentTier === 'Unknown' || turnoverTier === 'Unknown'
      ? 'Boundary check abstained — missing investment and/or annual turnover.'
      : `Investment tier = ${investmentTier} (${formatInrCrore(profile.investmentInr)}) · Turnover tier = ${turnoverTier} (${formatInrCrore(profile.annualTurnoverInr)}) -> Composite category = ${msmeCategory} under S.O. 1364(E).`;

  const headlineMap: Record<WhyMitraDecided['reviewDisposition'], string> = {
    READY: `Ready for mock Udyam application as ${msmeCategory} Enterprise`,
    'ACTION REQUIRED': `Classified as ${msmeCategory}, but minor confirmations remain`,
    'MORE INFORMATION REQUIRED': 'Abstained from final readiness — mandatory inputs missing',
    'ELIGIBILITY NOT ESTABLISHED': 'Outside active MSME classification ceilings (S.O. 1364(E))',
    'NEEDS HUMAN REVIEW': 'Automated decision paused — NEEDS HUMAN REVIEW',
  };

  const summaryMap: Record<WhyMitraDecided['reviewDisposition'], string> = {
    READY:
      'All mandatory identity, prerequisite, and composite threshold rules passed deterministically with zero high-severity contradictions.',
    'ACTION REQUIRED':
      'Composite classification passed, but at least one conditional confirmation, migration check, or medium warning should be reviewed first.',
    'MORE INFORMATION REQUIRED':
      'VyaparMitra AI refuses to guess missing business facts. Provide the missing fields to unlock deterministic classification and mock filing.',
    'ELIGIBILITY NOT ESTABLISHED':
      'At least one declared financial figure exceeds the active April 1, 2025 Medium enterprise ceiling (₹125 Cr investment or ₹500 Cr turnover).',
    'NEEDS HUMAN REVIEW':
      'Conflicting records, unverified trading benefit scope, or ambiguous supporting evidence triggered safe human escalation (CA / DIC).',
  };

  const whyDecided: WhyMitraDecided = {
    headline: headlineMap[reviewDisposition],
    summary: summaryMap[reviewDisposition],
    reviewDisposition,
    decisiveRules,
    boundaryCheck,
    statutoryNote:
      'Evaluated deterministically using S.O. 1364(E) (eff. 01.04.2025), S.O. 1055(E) (eff. 05.03.2021), and S.O. 2119(E). MSMED (Amendment) Act, 2026 Sec. 2–7, 11–17 are commenced; Sec. 8–10 remain uncommenced.',
    aiCannotOverride: true,
  };

  const recommendedNextSteps: string[] = [];
  if (overallStatus === 'HUMAN REVIEW REQUIRED') {
    recommendedNextSteps.push('Open the Human Escalation page to generate a structured review note for a CA or District Industries Centre (DIC) advisor.');
    if (contradictions.length > 0) {
      recommendedNextSteps.push(`Resolve ${contradictions.length} detected data contradiction(s) between your profile and internal supporting evidence.`);
    }
  } else if (overallStatus === 'ELIGIBILITY NOT ESTABLISHED') {
    recommendedNextSteps.push('Double-check whether export revenue, GST, or land/building costs were mistakenly included in turnover or plant & machinery WDV investment.');
    recommendedNextSteps.push('If figures exceed ₹125 Cr investment or ₹500 Cr turnover, evaluate non-MSME corporate pathways with your legal advisor.');
  } else if (overallStatus === 'MORE INFORMATION REQUIRED') {
    recommendedNextSteps.push(`Complete the ${missingFields.length} missing business profile field(s) directly or via Mitra voice chat.`);
    if (hasMissingClassification) {
      recommendedNextSteps.push('Provide both Plant & Machinery/Equipment investment and Annual Turnover figures (in INR).');
    }
  } else if (overallStatus === 'ACTION REQUIRED') {
    if (profile.exportsExcludedConfirmed !== true) {
      recommendedNextSteps.push('Confirm whether export revenue has been excluded from annual turnover.');
    }
    if (profile.existingUdyamStatus === 'Already Registered (Udyam)') {
      recommendedNextSteps.push('Update your existing registration on udyamregistration.gov.in rather than filing a new one.');
    }
    if (profile.existingUdyamStatus === 'Legacy UAM / EM-II') {
      recommendedNextSteps.push('Use the official migration/re-registration option on udyamregistration.gov.in.');
    }
    if (documents.some((d) => d.status === 'Needs correction')) {
      recommendedNextSteps.push('Review and correct flagged extracted values on the Document Verification page.');
    }
  } else {
    recommendedNextSteps.push('Review your Mock Udyam Application preview and verify every field.');
    recommendedNextSteps.push('Download the VyaparMitra AI Regulatory-Readiness Decision Pack PDF.');
    recommendedNextSteps.push('Continue independently on the official Government of India portal: https://udyamregistration.gov.in/ (free & paperless — no document uploads needed).');
  }

  return {
    id: crypto.randomUUID(),
    profileId: profile.id,
    overallStatus,
    reviewDisposition,
    msmeCategory,
    investmentTier,
    turnoverTier,
    completenessPercent: percent,
    missingFields,
    contradictions,
    ruleResults,
    requirementChecklist,
    whyDecided,
    recommendedNextSteps,
    evaluatedAt: new Date().toISOString(),
  };
}
