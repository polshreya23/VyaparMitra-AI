import type { BusinessProfile, EligibilityAssessment, GuidanceStep, UploadedDocument } from '../types.ts';
import { formatInrCrore } from './regulatory-engine.ts';

export function buildPersonalizedGuidance(
  profile: BusinessProfile,
  assessment: EligibilityAssessment,
  documents: UploadedDocument[]
): GuidanceStep[] {
  const hasDoc = (cat: string) => documents.some((d) => d.category === cat);
  const hasConflict = assessment.contradictions.length > 0;
  const panDocOk = hasDoc('PAN_BUSINESS') || profile.panAvailable === true;
  const aadhaarOk = profile.aadhaarPrerequisiteConfirmed === true;
  const gstOk = profile.gstinStatus === 'Registered' || profile.gstinStatus === 'Exempt / Below Threshold';
  const identityMissing = ['Business Name', 'Owner / Proprietor Name', 'Type of Organization', 'Business Address', 'State', 'District', 'PIN Code', 'Commencement Date'].filter((f) =>
    assessment.missingFields.includes(f)
  );
  const financialMissing = ['Investment in Plant & Machinery / Equipment', 'Annual Turnover'].filter((f) => assessment.missingFields.includes(f));

  const steps: GuidanceStep[] = [
    {
      stepNumber: 1,
      title: 'Understand Udyam Registration & Free Filing',
      description: 'Confirm this is the right pathway for your enterprise and remember official Udyam Registration is completely free and paperless on the government portal.',
      whyRequired: 'Prevents duplicate filings, third-party fee scams, and confusion between Udyam and GST/Shop Act registrations.',
      status: profile.existingUdyamStatus === 'Already Registered (Udyam)' ? 'blocked' : profile.existingUdyamStatus ? 'completed' : 'in-progress',
      missingInfo: profile.existingUdyamStatus ? [] : ['Confirm existing Udyam / UAM registration status'],
      actionRequired:
        profile.existingUdyamStatus === 'Already Registered (Udyam)'
          ? 'Use "Update Udyam Registration" on the official portal instead of submitting a new application.'
          : profile.existingUdyamStatus === 'Legacy UAM / EM-II'
          ? 'Prepare to migrate your legacy registration to Udyam on udyamregistration.gov.in.'
          : 'Confirm you have no existing Udyam certificate before continuing.',
      officialSourceTitle: 'Udyam Registration Official Portal',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-01',
    },
    {
      stepNumber: 2,
      title: 'Confirm Business Identity & Location Details',
      description: 'Verify legal business name, owner/proprietor name, organization type, sector (Manufacturing/Services/Trading), full address, PIN code, and commencement date.',
      whyRequired: 'Forms the core self-declaration identity record on the official Udyam form.',
      status:
        assessment.contradictions.some((c) => ['Business Name', 'Owner / Authorized Signatory Name', 'Type of Organization', 'PIN Code'].includes(c.field))
          ? 'blocked'
          : identityMissing.length === 0
          ? 'completed'
          : 'in-progress',
      missingInfo: identityMissing,
      actionRequired: identityMissing.length === 0 ? 'Identity details are complete. Review spelling against PAN records.' : 'Fill missing identity details in Business Profile or via Mitra Assistant.',
      officialSourceTitle: 'Udyam Registration Self-Declaration Form Fields',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-01',
    },
    {
      stepNumber: 3,
      title: 'Verify Aadhaar-Linked Prerequisite',
      description: 'Confirm the appropriate signatory (Proprietor, Managing Partner, Karta, or Authorized Signatory) can complete Aadhaar OTP authentication on the government portal.',
      whyRequired: 'Mandatory e-KYC step on the official Udyam portal. Never share your Aadhaar number in VyaparMitra AI.',
      status: aadhaarOk ? 'completed' : 'pending',
      missingInfo: aadhaarOk ? [] : ['Aadhaar-linked OTP readiness confirmation'],
      actionRequired: aadhaarOk ? 'Prerequisite confirmed (no Aadhaar number stored).' : 'Toggle confirmation once you verify Aadhaar-mobile linkage independently.',
      officialSourceTitle: 'Aadhaar Authentication Signatory Mapping',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-01',
    },
    {
      stepNumber: 4,
      title: 'Confirm PAN-Related Information',
      description: 'Confirm business or proprietor PAN availability for linking investment and turnover records across units under the same PAN.',
      whyRequired: 'All units under one PAN are aggregated together for MSME classification.',
      status: panDocOk ? 'completed' : 'pending',
      missingInfo: panDocOk ? [] : ['PAN availability confirmation'],
      actionRequired: profile.panAvailable ? 'PAN readiness confirmed. Keep the masked reference ready for official entry.' : 'Confirm PAN availability and optionally upload a redacted sample document.',
      officialSourceTitle: 'PAN & ITR Integration Guidelines (S.O. 1055(E))',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-29',
    },
    {
      stepNumber: 5,
      title: 'Determine GSTIN Applicability',
      description: 'Clarify whether your enterprise is GST-registered, exempt below CGST threshold, or awaiting GSTIN allotment.',
      whyRequired: 'Enterprises required to register under GST must provide a valid GSTIN on the official portal.',
      status: assessment.contradictions.some((c) => c.field === 'GSTIN Status vs Annual Turnover')
        ? 'blocked'
        : gstOk
        ? 'completed'
        : 'in-progress',
      missingInfo: gstOk ? [] : ['GSTIN applicability confirmation'],
      actionRequired:
        assessment.contradictions.some((c) => c.field === 'GSTIN Status vs Annual Turnover')
          ? 'Turnover suggests verifying GST applicability with a Chartered Accountant.'
          : gstOk
          ? `Recorded status: ${profile.gstinStatus}.`
          : 'Select your GSTIN applicability status in Business Profile.',
      officialSourceTitle: 'Ministry of MSME — S.O. 1055(E) GSTIN Exemption Alignment',
      officialSourceUrl: 'https://www.dcmsme.gov.in/',
      lastVerifiedDate: '2026-12-29',
    },
    {
      stepNumber: 6,
      title: 'Review Investment & Turnover (Net of Exports)',
      description: `Current inputs: Investment ${formatInrCrore(profile.investmentInr)} · Turnover ${formatInrCrore(profile.annualTurnoverInr)}. Evaluated category: ${assessment.msmeCategory}.`,
      whyRequired: 'Determines Micro / Small / Medium classification under composite thresholds effective April 1, 2025.',
      status:
        assessment.contradictions.some((c) => c.field === 'Annual Turnover' || c.field === 'Investment vs Annual Turnover')
          ? 'blocked'
          : assessment.msmeCategory === 'Outside MSME Thresholds'
          ? 'blocked'
          : financialMissing.length === 0 && profile.exportsExcludedConfirmed === true
          ? 'completed'
          : 'in-progress',
      missingInfo: [
        ...financialMissing,
        ...(profile.exportsExcludedConfirmed === true ? [] : ['Confirm whether export revenue is excluded from turnover']),
      ],
      actionRequired:
        assessment.msmeCategory === 'Outside MSME Thresholds'
          ? 'Review figures to ensure land/building or exports were not mistakenly included, or seek non-MSME legal advice.'
          : 'Verify figures against prior ITR/balance sheet excluding land, building, and export turnover.',
      officialSourceTitle: 'Ministry of MSME — Notification S.O. 1364(E) (eff. 01.04.2025)',
      officialSourceUrl: 'https://msme.gov.in/',
      lastVerifiedDate: '2026-12-29',
    },
    {
      stepNumber: 7,
      title: 'Optional Internal Supporting Evidence Check',
      description: `Uploaded ${documents.length} optional sample file(s). Official Udyam filing is completely paperless with NO document uploads — this check is strictly for internal pre-filing consistency.`,
      whyRequired: 'Catches name, organization constitution, or turnover mismatches before self-declaration on the portal.',
      status: documents.some((d) => d.status === 'Human verification required' || d.status === 'Needs correction')
        ? 'blocked'
        : documents.length >= 1
        ? 'completed'
        : 'pending',
      missingInfo: [],
      actionRequired: 'Optionally upload redacted PAN/GST/financial samples to cross-check consistency, or download your Checklist PDF.',
      officialSourceTitle: 'Udyam Paperless Self-Declaration (S.O. 2119(E))',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-29',
    },
    {
      stepNumber: 8,
      title: 'Prepare Mock Application & Decision Pack',
      description: 'Review your DEMO mock application summary and download the Regulatory-Readiness Decision Pack PDF for your records or advisor.',
      whyRequired: 'Provides a traceable, pre-verified summary referencing official rules and confirmed user facts.',
      status: hasConflict || assessment.overallStatus === 'HUMAN REVIEW REQUIRED'
        ? 'blocked'
        : assessment.overallStatus === 'READY FOR MOCK APPLICATION'
        ? 'completed'
        : 'pending',
      missingInfo: assessment.overallStatus === 'READY FOR MOCK APPLICATION' ? [] : ['Resolve pending eligibility/profile items first'],
      actionRequired:
        assessment.overallStatus === 'READY FOR MOCK APPLICATION'
          ? 'Open Application Preview and Decision Pack to download PDFs.'
          : 'Resolve pending actions or open Human Escalation if issues remain unresolved.',
      officialSourceTitle: 'VyaparMitra AI Readiness Protocol',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-01',
    },
    {
      stepNumber: 9,
      title: 'Visit the Official Udyam Portal Independently',
      description: 'VyaparMitra AI does not submit applications to the government. Take your verified summary to udyamregistration.gov.in to complete filing yourself.',
      whyRequired: 'Only the official Government of India portal issues a valid Udyam Registration Number and certificate.',
      status: 'pending',
      missingInfo: [],
      actionRequired: 'Verify URL ends in .gov.in before entering Aadhaar OTP or PAN details.',
      officialSourceTitle: 'Official Udyam Registration Portal',
      officialSourceUrl: 'https://udyamregistration.gov.in/',
      lastVerifiedDate: '2026-12-01',
    },
  ];

  return steps;
}
