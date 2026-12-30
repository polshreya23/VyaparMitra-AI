import crypto from 'crypto';
import { db } from '../db/database.ts';
import type { BusinessProfile, DemoScenarioDefinition, SupportedLanguage, UploadedDocument } from '../types.ts';
import { evaluateEligibility } from './regulatory-engine.ts';
import { buildEscalationCase } from './escalation.ts';
import { getScenarioGreeting } from './localization.ts';

export const DEMO_SCENARIOS: DemoScenarioDefinition[] = [
  {
    id: 'scenario-1-shree',
    number: 1,
    title: 'Change in Business Information',
    subtitle: 'Dynamic reclassification when investment or turnover shifts',
    businessName: 'Shree Enterprises',
    focusTag: 'Reclassification',
    description:
      'A fully confirmed Pune precision manufacturing business currently classified as Micro. Adjust its investment or annual turnover on the Eligibility page to watch the deterministic rule engine re-evaluate old vs. new classification live.',
    expectedBehavior: [
      'Loads complete verified Micro manufacturing profile',
      'Allows editing investment or turnover live (e.g., ₹1.2 Cr → ₹8 Cr or ₹18 Cr)',
      'Compares previous vs. updated MSME tier with rule source references',
      'Explains exactly which composite threshold triggered the shift',
    ],
    interactivePrompt: 'Try raising annual turnover from ₹4.5 Crore to ₹15 Crore in the What-If Simulator on Eligibility Assessment.',
    profileData: {
      businessName: 'Shree Enterprises',
      ownerName: 'Rajesh Kulkarni',
      organizationType: 'Proprietorship',
      businessActivity: 'Precision CNC metal components & industrial fasteners manufacturing',
      sectorClassification: 'Manufacturing',
      businessAddress: 'Plot 14, Bhosari MIDC Sector 7',
      state: 'Maharashtra',
      district: 'Pune',
      pinCode: '411026',
      commencementDate: '2021-06-15',
      employeeCount: 18,
      investmentInr: 12_000_000, // ₹1.2 Cr (Micro)
      annualTurnoverInr: 45_000_000, // ₹4.5 Cr (Micro)
      exportsExcludedConfirmed: true,
      panAvailable: true,
      panMaskedPlaceholder: 'ABCPK****M (Masked Demo)',
      gstinStatus: 'Registered',
      gstinMaskedPlaceholder: '27ABCPK****M1Z5 (Masked Demo)',
      aadhaarPrerequisiteConfirmed: true,
      existingUdyamStatus: 'None',
      preferredLanguage: 'en',
    },
    seededDocuments: [
      {
        category: 'PAN_BUSINESS',
        originalName: 'shree_enterprises_pan_redacted.pdf',
        mimeType: 'application/pdf',
        status: 'Verified against available information',
        extractedData: {
          businessName: 'Shree Enterprises',
          ownerName: 'Rajesh Kulkarni',
          organizationType: 'Proprietorship',
          panMasked: 'ABCPK****M',
        },
        discrepancies: [],
        ocrNote: 'Synthetic demo document — matches Business Profile identity fields. (Not official authenticity verification.)',
      },
      {
        category: 'GST_CERTIFICATE',
        originalName: 'shree_enterprises_gst_reg06_sample.pdf',
        mimeType: 'application/pdf',
        status: 'Verified against available information',
        extractedData: {
          businessName: 'Shree Enterprises',
          organizationType: 'Proprietorship',
          state: 'Maharashtra',
          pinCode: '411026',
          gstinMasked: '27ABCPK****M1Z5',
        },
        discrepancies: [],
        ocrNote: 'Synthetic GST REG-06 registration certificate sample — confirms business name, Proprietorship constitution, state, and PIN. (No turnover figure on registration certificate, allowing clean reclassification testing.)',
      },
    ],
  },
  {
    id: 'scenario-2-greenleaf',
    number: 2,
    title: 'Missing Information or Documents',
    subtitle: 'Incomplete enterprise profile guiding progressive data collection',
    businessName: 'GreenLeaf Foods',
    focusTag: 'Missing Data',
    description:
      'An early-stage organic spice and grain packaging business in Indore with several missing profile fields and no uploaded documents. Use Mitra Assistant or the Business Profile form to fill gaps and watch readiness climb in real time.',
    expectedBehavior: [
      'Highlights exact missing profile fields and documents',
      'Blocks premature mock application export',
      'Generates a personalized missing-item checklist PDF',
      'Recalculates readiness immediately when details are added',
    ],
    interactivePrompt: 'Ask Mitra in Hindi or English: "Mera address Indore MP hai aur investment 35 lakh hai."',
    profileData: {
      businessName: 'GreenLeaf Foods',
      ownerName: 'Ananya Sharma',
      organizationType: 'Proprietorship',
      businessActivity: 'Organic spice blending and packaged dry foods',
      sectorClassification: 'Manufacturing',
      businessAddress: '',
      state: 'Madhya Pradesh',
      district: '',
      pinCode: '',
      commencementDate: '',
      employeeCount: 7,
      investmentInr: 3_500_000, // ₹35 Lakh
      annualTurnoverInr: null,
      exportsExcludedConfirmed: null,
      panAvailable: null,
      panMaskedPlaceholder: '',
      gstinStatus: '',
      gstinMaskedPlaceholder: '',
      aadhaarPrerequisiteConfirmed: null,
      existingUdyamStatus: '',
      preferredLanguage: 'hi',
    },
    seededDocuments: [],
  },
  {
    id: 'scenario-3-technova',
    number: 3,
    title: 'Ambiguous Eligibility',
    subtitle: 'Unclear turnover, export exclusion, and GST applicability',
    businessName: 'TechNova Services',
    focusTag: 'Ambiguity',
    description:
      'A Bengaluru IT consulting & SaaS services startup unsure about export turnover exclusion, GST registration status, and exact equipment investment. The rule engine refuses to guess and marks unresolved conditions clearly.',
    expectedBehavior: [
      'Detects unresolved/ambiguous eligibility inputs',
      'Avoids issuing a definitive Micro/Small classification prematurely',
      'Flags export exclusion and GST applicability questions',
      'Shows exact evidence needed before re-evaluating',
    ],
    interactivePrompt: 'Notice how the rule engine stays in HUMAN REVIEW REQUIRED with Undetermined category rather than guessing classification.',
    profileData: {
      businessName: 'TechNova Services',
      ownerName: 'Karthik Nair',
      organizationType: 'Private Limited Company',
      businessActivity: 'Cloud software consulting and international SaaS exports',
      sectorClassification: 'Services',
      businessAddress: '2nd Floor, Indiranagar 100 Feet Road',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      pinCode: '560038',
      commencementDate: '2024-02-10',
      employeeCount: 22,
      investmentInr: 8_500_000, // ₹85 Lakh
      annualTurnoverInr: null, // Unclear due to mixed domestic/export revenue
      exportsExcludedConfirmed: false,
      panAvailable: true,
      panMaskedPlaceholder: 'AADCT****R (Masked Demo)',
      gstinStatus: 'Not Sure',
      gstinMaskedPlaceholder: '',
      aadhaarPrerequisiteConfirmed: true,
      existingUdyamStatus: 'Not Sure',
      preferredLanguage: 'en',
    },
    seededDocuments: [
      {
        category: 'OTHER_EVIDENCE',
        originalName: 'technova_draft_revenue_notes.png',
        mimeType: 'image/png',
        status: 'Human verification required',
        extractedData: {
          businessName: 'TechNova Services',
          annualTurnoverInr: null,
        },
        discrepancies: [],
        ocrNote: 'Unclear breakdown between domestic consulting billing and export receipts. Requires CA review before classification.',
      },
    ],
  },
  {
    id: 'scenario-4-apex',
    number: 4,
    title: 'Business Outside MSME Thresholds',
    subtitle: 'Enterprise exceeding verified Medium classification ceilings',
    businessName: 'Apex Industries',
    focusTag: 'Out of Scope',
    description:
      'A large fictional industrial polymer manufacturer whose declared plant & machinery investment (₹150 Cr) and annual turnover (₹620 Cr) exceed the verified April 1, 2025 Medium enterprise ceilings (₹125 Cr / ₹500 Cr).',
    expectedBehavior: [
      'Identifies the exact breached composite rule (UDYAM-CLS-001)',
      'Marks classification as ELIGIBILITY NOT ESTABLISHED',
      'Explains calculation and cites official Ministry of MSME limits',
      'Provides responsible next steps (check exclusions / non-MSME counsel)',
    ],
    interactivePrompt: 'Check the Eligibility Assessment page to inspect the threshold breach breakdown and source citation.',
    profileData: {
      businessName: 'Apex Industries',
      ownerName: 'Vikram Deshmukh',
      organizationType: 'Public Limited Company',
      businessActivity: 'Heavy industrial polymer molding and packaging sheets',
      sectorClassification: 'Manufacturing',
      businessAddress: 'GIDC Industrial Estate Phase 4, Vatva',
      state: 'Gujarat',
      district: 'Ahmedabad',
      pinCode: '382445',
      commencementDate: '2012-09-01',
      employeeCount: 410,
      investmentInr: 1_500_000_000, // ₹150 Cr (> ₹125 Cr)
      annualTurnoverInr: 6_200_000_000, // ₹620 Cr (> ₹500 Cr)
      exportsExcludedConfirmed: true,
      panAvailable: true,
      panMaskedPlaceholder: 'AABCA****P (Masked Demo)',
      gstinStatus: 'Registered',
      gstinMaskedPlaceholder: '24AABCA****P1Z8 (Masked Demo)',
      aadhaarPrerequisiteConfirmed: true,
      existingUdyamStatus: 'None',
      preferredLanguage: 'en',
    },
    seededDocuments: [
      {
        category: 'BUSINESS_PROOF',
        originalName: 'apex_audited_summary_sample.pdf',
        mimeType: 'application/pdf',
        status: 'Verified against available information',
        extractedData: {
          businessName: 'Apex Industries',
          organizationType: 'Public Limited Company',
          annualTurnoverInr: 6_200_000_000,
        },
        discrepancies: [],
        ocrNote: 'Synthetic audited financial summary confirming ₹620 Crore domestic turnover.',
      },
    ],
  },
  {
    id: 'scenario-5-sunrise',
    number: 5,
    title: 'Human Intervention & Escalation',
    subtitle: 'Contradictory records stopping automation for safe review',
    businessName: 'Sunrise Enterprises',
    focusTag: 'Escalation',
    description:
      'Profile declares Proprietorship with ₹3.2 Crore turnover, but the uploaded redacted GST sample lists Partnership Firm and ₹11.8 Crore turnover — crossing the Micro-to-Small boundary! VyaparMitra halts mock filing and creates a human escalation note.',
    expectedBehavior: [
      'Detects organization type & turnover contradictions across records',
      'Halts automated progression with HUMAN REVIEW REQUIRED',
      'Auto-generates an escalation case with exact verification questions',
      'Provides a downloadable Escalation Report PDF',
    ],
    interactivePrompt: 'Open Document Verification and Human Escalation to inspect the detected conflict and download the report.',
    profileData: {
      businessName: 'Sunrise Enterprises',
      ownerName: 'Suresh Patel',
      organizationType: 'Proprietorship',
      businessActivity: 'Commercial electrical switchgear assembly',
      sectorClassification: 'Manufacturing',
      businessAddress: 'Unit 9, Ambattur Industrial Estate',
      state: 'Tamil Nadu',
      district: 'Chennai',
      pinCode: '600058',
      commencementDate: '2019-11-20',
      employeeCount: 34,
      investmentInr: 19_000_000, // ₹1.9 Cr
      annualTurnoverInr: 32_000_000, // ₹3.2 Cr (Conflicts with doc: ₹11.8 Cr!)
      exportsExcludedConfirmed: true,
      panAvailable: true,
      panMaskedPlaceholder: 'ABFPS****K (Masked Demo)',
      gstinStatus: 'Registered',
      gstinMaskedPlaceholder: '33ABFPS****K1Z2 (Masked Demo)',
      aadhaarPrerequisiteConfirmed: true,
      existingUdyamStatus: 'None',
      preferredLanguage: 'en',
    },
    seededDocuments: [
      {
        category: 'GST_CERTIFICATE',
        originalName: 'sunrise_gst_filing_sample.pdf',
        mimeType: 'application/pdf',
        status: 'Needs correction',
        extractedData: {
          businessName: 'Sunrise Enterprises',
          ownerName: 'Suresh Patel',
          organizationType: 'Partnership Firm',
          annualTurnoverInr: 118_000_000, // ₹11.8 Cr!
        },
        discrepancies: [
          'Organization type mismatch: Document shows "Partnership Firm" while profile says "Proprietorship".',
          'Turnover mismatch: Document shows ₹11.80 Crore while profile declares ₹3.20 Crore.',
        ],
        ocrNote: 'Conflict detected between uploaded sample GST filing and business profile. Automated progression paused pending human verification.',
      },
    ],
  },
];

export function loadScenarioIntoProfile(
  scenarioId: string,
  targetProfileId?: string,
  preferredLanguageOverride?: SupportedLanguage
): {
  profile: BusinessProfile;
  scenario: DemoScenarioDefinition;
} {
  const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) {
    throw new Error(`Unknown demo scenario: ${scenarioId}`);
  }

  const profileId = targetProfileId || db.getState('active_profile_id') || 'default-profile';
  const existing = db.getProfile(profileId);
  const now = new Date().toISOString();

  const meta: BusinessProfile['fieldMeta'] = {};
  for (const [k, v] of Object.entries(scenario.profileData)) {
    if (v !== null && v !== undefined && String(v).trim() !== '') {
      meta[k] = { source: 'scenario-seeded', confirmed: true, updatedAt: now };
    }
  }

  const updated: BusinessProfile = {
    id: profileId,
    businessName: scenario.profileData.businessName ?? '',
    ownerName: scenario.profileData.ownerName ?? '',
    organizationType: scenario.profileData.organizationType ?? '',
    businessActivity: scenario.profileData.businessActivity ?? '',
    sectorClassification: scenario.profileData.sectorClassification ?? '',
    businessAddress: scenario.profileData.businessAddress ?? '',
    state: scenario.profileData.state ?? '',
    district: scenario.profileData.district ?? '',
    pinCode: scenario.profileData.pinCode ?? '',
    commencementDate: scenario.profileData.commencementDate ?? '',
    employeeCount: scenario.profileData.employeeCount ?? null,
    investmentInr: scenario.profileData.investmentInr ?? null,
    annualTurnoverInr: scenario.profileData.annualTurnoverInr ?? null,
    exportsExcludedConfirmed: scenario.profileData.exportsExcludedConfirmed ?? null,
    panAvailable: scenario.profileData.panAvailable ?? null,
    panMaskedPlaceholder: scenario.profileData.panMaskedPlaceholder ?? '',
    gstinStatus: scenario.profileData.gstinStatus ?? '',
    gstinMaskedPlaceholder: scenario.profileData.gstinMaskedPlaceholder ?? '',
    aadhaarPrerequisiteConfirmed: scenario.profileData.aadhaarPrerequisiteConfirmed ?? null,
    existingUdyamStatus: scenario.profileData.existingUdyamStatus ?? '',
    preferredLanguage:
      preferredLanguageOverride ?? existing?.preferredLanguage ?? scenario.profileData.preferredLanguage ?? 'en',
    activeScenarioId: scenario.id,
    fieldMeta: meta,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  db.saveProfile(updated);
  db.setState('active_profile_id', profileId);

  // Clear previous scenario state so every scenario runs cleanly and repeatably
  db.clearAssessmentHistory(profileId);
  db.clearEscalations(profileId);

  // Replace documents with scenario synthetic sample docs
  db.clearDocumentsForProfile(profileId);
  const savedDocs: UploadedDocument[] = [];
  for (const sd of scenario.seededDocuments ?? []) {
    const docRecord: UploadedDocument = {
      id: crypto.randomUUID(),
      profileId,
      category: sd.category,
      originalName: sd.originalName,
      storedFileName: `scenario-virtual-${sd.originalName}`,
      mimeType: sd.mimeType,
      sizeBytes: 128_400,
      consentGiven: true,
      consentTimestamp: now,
      status: sd.status,
      extractedData: sd.extractedData,
      userCorrections: {},
      discrepancies: sd.discrepancies,
      ocrNote: sd.ocrNote,
      uploadedAt: now,
      updatedAt: now,
    };
    db.saveDocument(docRecord);
    savedDocs.push(docRecord);
  }

  // Record fresh assessment
  const assessment = evaluateEligibility(updated, savedDocs);
  db.recordAssessment(assessment.id, profileId, assessment.overallStatus, assessment.msmeCategory, JSON.stringify(assessment), now);

  // Reset chat history with localized Mitra greeting for the loaded scenario
  db.clearMessages(profileId);
  db.saveMessage({
    id: crypto.randomUUID(),
    profileId,
    role: 'assistant',
    content: getScenarioGreeting(updated.preferredLanguage, scenario.number, scenario.businessName),
    language: updated.preferredLanguage,
    wasVoice: false,
    createdAt: now,
  });

  // For Scenario 5 (or any HUMAN REVIEW REQUIRED scenario), automatically generate a fresh escalation case
  if (assessment.overallStatus === 'HUMAN REVIEW REQUIRED') {
    const esc = buildEscalationCase(updated, assessment, savedDocs, `Auto-generated from Demo Scenario ${scenario.number}: ${scenario.title}`);
    db.saveEscalation(esc);
  }

  return { profile: updated, scenario };
}
