import PDFDocument from 'pdfkit';
import type {
  BusinessProfile,
  EligibilityAssessment,
  EscalationCase,
  UploadedDocument,
} from '../types.ts';
import { formatInrCrore } from './regulatory-engine.ts';
import { buildMockApplication } from './mock-application.ts';
import { buildPersonalizedGuidance } from './guidance.ts';
import { db } from '../db/database.ts';

const NAVY = '#0B1F3A';
const SAFFRON = '#C2640A';
const TEAL = '#0F766E';
const SLATE = '#334155';
const MUTED = '#64748B';
const BORDER = '#CBD5E1';

/**
 * Built-in PDFKit Helvetica uses WinAnsiEncoding, which cannot render ₹, ≤, ≥, or →.
 * Convert them cleanly so every generated PDF renders crisp, readable characters.
 */
function pdfSafe(input: string): string {
  return String(input ?? '')
    .replace(/₹\s?/g, 'Rs. ')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
}

function createBasePdf(title: string, subtitle: string): InstanceType<typeof PDFDocument> {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: {
      Title: pdfSafe(title),
      Author: 'VyaparMitra AI — MSME Regulatory Readiness Navigator',
      Subject: pdfSafe(subtitle),
    },
  });

  // Top Header Band
  doc.rect(0, 0, doc.page.width, 86).fill(NAVY);
  doc.rect(0, 86, doc.page.width, 4).fill(SAFFRON);

  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(18).text('VyaparMitra AI', 48, 24);
  doc.fillColor('#E2E8F0').font('Helvetica').fontSize(10).text(pdfSafe(subtitle), 48, 48);
  doc
    .fillColor('#CBD5E1')
    .font('Helvetica')
    .fontSize(8.2)
    .text(
      pdfSafe(`Generated: ${new Date().toLocaleDateString('en-IN')} | INDEPENDENT ASSISTANCE TOOL - NOT AN OFFICIAL GOVERNMENT CERTIFICATE`),
      48,
      64
    );

  doc.y = 108;
  doc.fillColor('#0F172A');
  return doc;
}

function addSectionHeader(doc: InstanceType<typeof PDFDocument>, numberLabel: string, title: string) {
  if (doc.y > 700) doc.addPage();
  doc.moveDown(0.7);
  doc.fillColor(SAFFRON).font('Helvetica-Bold').fontSize(9).text(pdfSafe(numberLabel), { continued: true });
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(11.5).text(pdfSafe(`  ${title}`));
  const y = doc.y + 3;
  doc.moveTo(48, y).lineTo(doc.page.width - 48, y).strokeColor(BORDER).lineWidth(0.75).stroke();
  doc.moveDown(0.45);
  doc.fillColor(SLATE).font('Helvetica').fontSize(9);
}

function addKeyValueRow(doc: InstanceType<typeof PDFDocument>, label: string, value: string) {
  if (doc.y > 740) doc.addPage();
  const startY = doc.y;
  doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(8.8).text(pdfSafe(label), 48, startY, { width: 175 });
  doc.fillColor('#0F172A').font('Helvetica').fontSize(9.2).text(pdfSafe(value || '-'), 230, startY, { width: doc.page.width - 278 });
  doc.moveDown(0.32);
}

function addFooterNote(doc: InstanceType<typeof PDFDocument>) {
  if (doc.y > 705) doc.addPage();
  doc.moveDown(0.9);
  const boxTop = doc.y;
  doc.rect(48, boxTop, doc.page.width - 96, 62).fillAndStroke('#F8FAFC', BORDER);
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.5).text('IMPORTANT DISCLAIMER - INDEPENDENT ASSISTANCE TOOL', 58, boxTop + 9);
  doc
    .fillColor(MUTED)
    .font('Helvetica')
    .fontSize(7.6)
    .text(
      'VyaparMitra AI is an independent regulatory-readiness guide built for EY Techathon 7.0. This report is NOT an official Government of India registration certificate, NOT a filed application, and NOT legal advice. AI explanations cannot override deterministic regulatory rules. Always verify final details and submit directly on https://udyamregistration.gov.in/ (completely free & paperless).',
      58,
      boxTop + 22,
      { width: doc.page.width - 116 }
    );
  doc.y = boxTop + 68;
}

export function generateDecisionPackPdf(
  profile: BusinessProfile,
  assessment: EligibilityAssessment,
  documents: UploadedDocument[],
  escalations?: EscalationCase[]
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = createBasePdf(
      'VyaparMitra AI - MSME Regulatory Readiness Decision Pack',
      'MSME Regulatory Readiness Decision Pack | Udyam Registration Pathway'
    );
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const activeEscalations = escalations ?? db.listEscalations(profile.id);
    const allSources = db.listKnowledgeSources();
    const clsRule = db.listRules().find((r) => r.ruleCode === 'UDYAM-CLS-001');

    // Status Banner
    const statusColor =
      assessment.overallStatus === 'READY FOR MOCK APPLICATION'
        ? TEAL
        : assessment.overallStatus === 'HUMAN REVIEW REQUIRED' || assessment.overallStatus === 'ELIGIBILITY NOT ESTABLISHED'
        ? '#B91C1C'
        : SAFFRON;

    const bannerTop = doc.y;
    doc.rect(48, bannerTop, doc.page.width - 96, 62).fillAndStroke('#F8FAFC', BORDER);
    doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(7.8).text('DETERMINISTIC READINESS STATUS (AI CANNOT OVERRIDE)', 60, bannerTop + 9);
    doc.fillColor(statusColor).font('Helvetica-Bold').fontSize(12.5).text(pdfSafe(`${assessment.overallStatus}  [${assessment.reviewDisposition}]`), 60, bannerTop + 22);
    doc
      .fillColor(SLATE)
      .font('Helvetica')
      .fontSize(8.8)
      .text(
        pdfSafe(`Category: ${assessment.msmeCategory}  |  Completeness: ${assessment.completenessPercent}%  |  Classification Rule: v${clsRule?.version || '2025.1'} (S.O. 1364(E))`),
        60,
        bannerTop + 40
      );
    doc.y = bannerTop + 72;

    // 1. Confirmed Business Profile
    addSectionHeader(doc, '01.', 'Confirmed Business Profile');
    addKeyValueRow(doc, 'Business Name', profile.businessName || 'Not provided');
    addKeyValueRow(doc, 'Owner / Signatory', profile.ownerName || 'Not provided');
    addKeyValueRow(doc, 'Organization Type', profile.organizationType || 'Not provided');
    addKeyValueRow(doc, 'Sector & Activity', `${profile.sectorClassification || '-'} | ${profile.businessActivity || '-'}`);
    addKeyValueRow(doc, 'Address', [profile.businessAddress, profile.district, profile.state, profile.pinCode].filter(Boolean).join(', ') || 'Not provided');
    addKeyValueRow(doc, 'Commencement Date', profile.commencementDate || 'Not provided');
    addKeyValueRow(doc, 'Employees', profile.employeeCount !== null ? String(profile.employeeCount) : 'Not provided');
    addKeyValueRow(doc, 'Plant & Machinery Inv. (WDV)', formatInrCrore(profile.investmentInr));
    addKeyValueRow(doc, 'Annual Turnover (Domestic)', formatInrCrore(profile.annualTurnoverInr));
    addKeyValueRow(doc, 'Exports Excluded Confirmed', profile.exportsExcludedConfirmed === true ? 'Yes' : profile.exportsExcludedConfirmed === false ? 'No' : 'Pending confirmation');
    addKeyValueRow(doc, 'PAN Availability (Masked)', profile.panAvailable === true ? `Confirmed (${profile.panMaskedPlaceholder || 'No raw PAN stored'})` : 'Pending confirmation');
    addKeyValueRow(doc, 'Aadhaar e-KYC Prerequisite', profile.aadhaarPrerequisiteConfirmed === true ? 'Confirmed ready (number never stored)' : 'Pending confirmation');
    addKeyValueRow(doc, 'GSTIN Applicability', profile.gstinStatus || 'Not specified');
    addKeyValueRow(doc, 'Existing Udyam Status', profile.existingUdyamStatus || 'Not specified');

    // 2. Regulatory Pathway & Why Mitra Decided This
    addSectionHeader(doc, '02.', 'Regulatory Pathway & Why Mitra Decided This');
    addKeyValueRow(doc, 'Selected Pathway', 'Udyam Registration (Ministry of MSME, Government of India) - Free & Paperless');
    addKeyValueRow(doc, 'Decision Headline', assessment.whyDecided.headline);
    addKeyValueRow(doc, 'Explanation', assessment.whyDecided.summary);
    addKeyValueRow(doc, 'Boundary Check', assessment.whyDecided.boundaryCheck);
    addKeyValueRow(doc, 'Statutory Status Note', assessment.whyDecided.statutoryNote);
    addKeyValueRow(doc, 'AI Override Safeguard', 'Disabled - Gemini provides explanations/extraction only; deterministic engine decides.');

    // 3. Eligibility Rule Trace
    addSectionHeader(doc, '03.', 'Deterministic Eligibility Rule Trace');
    for (const r of assessment.ruleResults) {
      if (doc.y > 670) doc.addPage();
      doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(9).text(pdfSafe(`${r.ruleCode} - ${r.ruleName}  [${r.outcome}]`));
      doc.fillColor(SLATE).font('Helvetica').fontSize(8).text(
        pdfSafe(`Version: v${r.version}  |  Effective: ${r.effectiveDate}  |  Statutory Status: ${r.statutoryStatus.toUpperCase()}  |  Class: ${r.requirementClass}`)
      );
      doc.text(pdfSafe(`Fact Used: ${r.businessFactUsed}`));
      doc.text(pdfSafe(`Condition: ${r.evaluationCondition}`));
      doc.text(pdfSafe(`Actual Value: ${r.actualValue}  |  Threshold: ${r.applicableThreshold}`));
      doc.fillColor('#0F172A').text(pdfSafe(`Explanation: ${r.reason}`));
      doc.fillColor(MUTED).fontSize(7.8).text(pdfSafe(`Source: ${r.sourceTitle} | Ref: ${r.sourceReference} | ${r.sourceUrl} | Verified ${r.lastVerifiedDate}`));
      doc.moveDown(0.45);
    }

    // 4. Official Supporting Sources & Statutory Versions
    addSectionHeader(doc, '04.', 'Official Supporting Sources, Dates & Versions');
    for (const src of allSources) {
      if (doc.y > 700) doc.addPage();
      const statusLabel = (src.statutoryStatus || 'commenced').toUpperCase();
      doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.4).text(pdfSafe(`[${statusLabel}] ${src.title}`));
      doc.fillColor(MUTED).font('Helvetica').fontSize(7.7).text(
        pdfSafe(`${src.authority} | Ref: ${src.sourceReference || '-'} | v${src.version} | Eff: ${src.effectiveDate} | Verified: ${src.lastVerifiedDate} | ${src.url}`)
      );
      if (src.hasConflictFlag && src.conflictNote) {
        doc.fillColor(SAFFRON).text(pdfSafe(`Caution: ${src.conflictNote}`));
      }
      doc.moveDown(0.28);
    }

    // 5. Three-Part Requirement Separation (Paperless Portal Clarity)
    addSectionHeader(doc, '05.', 'Prerequisites vs Internal Supporting Evidence vs Conditional Rules');
    doc.fillColor(MUTED).fontSize(8).text(
      'Official Note: udyamregistration.gov.in is paperless and requires NO scanned document uploads. Internal supporting evidence below is strictly optional for pre-filing consistency checks.'
    );
    doc.moveDown(0.3);

    const groups: Array<{ title: string; key: 'official-prerequisite' | 'internal-supporting' | 'conditional-exceptional' }> = [
      { title: 'A. Official Registration Prerequisites (Portal Self-Declaration / OTP)', key: 'official-prerequisite' },
      { title: 'B. Internal Supporting Evidence (Optional Pre-Filing Check - NOT Portal Uploads)', key: 'internal-supporting' },
      { title: 'C. Conditional / Exceptional Requirements', key: 'conditional-exceptional' },
    ];

    for (const grp of groups) {
      if (doc.y > 690) doc.addPage();
      doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.8).text(pdfSafe(grp.title));
      const items = assessment.requirementChecklist.filter((i) => i.requirementClass === grp.key);
      for (const item of items) {
        if (doc.y > 730) doc.addPage();
        doc.fillColor(SLATE).font('Helvetica').fontSize(8.2).text(
          pdfSafe(`  - [${item.status.toUpperCase()}] ${item.label} (${item.sourceReference})`)
        );
        doc.fillColor(MUTED).fontSize(7.6).text(pdfSafe(`      ${item.note}`));
      }
      doc.moveDown(0.3);
    }

    // 6. Uploaded Internal Evidence Status
    addSectionHeader(doc, '06.', 'Internal Supporting Evidence Status');
    if (documents.length === 0) {
      doc.text('No optional sample documents uploaded. Not required for official paperless Udyam filing.');
    } else {
      for (const d of documents) {
        if (doc.y > 720) doc.addPage();
        doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.8).text(pdfSafe(`${d.category}: ${d.originalName} - ${d.status}`));
        doc.fillColor(SLATE).font('Helvetica').fontSize(8.1).text(pdfSafe(d.ocrNote || 'Pending review.'));
        doc.fillColor(MUTED).fontSize(7.6).text(pdfSafe(`Consent recorded: ${d.consentGiven ? `Yes (${d.consentTimestamp || 'Timestamped'})` : 'No'}`));
        if (d.discrepancies.length > 0) {
          doc.fillColor('#B91C1C').fontSize(8).text(pdfSafe(`Discrepancies: ${d.discrepancies.join(' | ')}`));
        }
        doc.moveDown(0.3);
      }
    }

    // 7. Missing Information & Contradictions
    addSectionHeader(doc, '07.', 'Missing Information & Detected Contradictions');
    addKeyValueRow(doc, 'Missing Profile Fields', assessment.missingFields.length > 0 ? assessment.missingFields.join(', ') : 'None - all 17 core fields present.');
    if (assessment.contradictions.length === 0) {
      addKeyValueRow(doc, 'Detected Contradictions', 'None detected.');
    } else {
      for (const c of assessment.contradictions) {
        if (doc.y > 705) doc.addPage();
        doc.fillColor('#B91C1C').font('Helvetica-Bold').fontSize(8.6).text(pdfSafe(`Conflict (${c.severity.toUpperCase()}): ${c.field}`));
        doc.fillColor(SLATE).font('Helvetica').fontSize(8.2).text(pdfSafe(`Profile: ${c.profileValue}  vs  Conflicting: ${c.conflictingValue} (${c.sourceLabel})`));
        doc.fillColor(MUTED).fontSize(8).text(pdfSafe(`Verify: ${c.questionToResolve}`));
        doc.moveDown(0.28);
      }
    }

    // 8. Mock Application Summary
    const mock = buildMockApplication(profile, assessment);
    addSectionHeader(doc, '08.', 'Mock Application Readiness Summary (NOT SUBMITTED)');
    doc.text(pdfSafe(`Banner: ${mock.banner}`));
    doc.text(pdfSafe(`Ready for Mock Export: ${mock.readyForExport ? 'Yes - all mandatory fields reviewed with no high-severity blockers.' : 'No - resolve blocking items below first.'}`));
    if (mock.blockingReasons.length > 0) {
      mock.blockingReasons.forEach((b) => doc.fillColor('#B91C1C').text(pdfSafe(`- ${b}`)));
      doc.fillColor(SLATE);
    }

    // 9. Human Escalation (If Applicable)
    if (activeEscalations.length > 0 || assessment.reviewDisposition === 'NEEDS HUMAN REVIEW') {
      addSectionHeader(doc, '09.', 'Human Escalation Summary');
      if (activeEscalations.length === 0) {
        doc.fillColor('#B91C1C').text('Status is NEEDS HUMAN REVIEW. Open the Human Escalation desk in VyaparMitra AI to generate a formal case report for a CA / DIC advisor.');
      } else {
        for (const esc of activeEscalations.slice(0, 2)) {
          if (doc.y > 685) doc.addPage();
          addKeyValueRow(doc, 'Case Code / Status', `${esc.caseCode} (${esc.status})`);
          addKeyValueRow(doc, 'Trigger Reason', esc.triggerReason);
          addKeyValueRow(doc, 'Problem Summary', esc.problemDescription);
          doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8.4).text('Questions for Human Verification:');
          esc.questionsForHuman.forEach((q, idx) => {
            doc.fillColor(SLATE).font('Helvetica').fontSize(8.1).text(pdfSafe(`  ${idx + 1}. ${q}`));
          });
          doc.moveDown(0.3);
        }
      }
    }

    // 10. Recommended Next Steps & Step Tracker
    addSectionHeader(doc, '10.', 'Recommended Next Steps & Registration Progress');
    assessment.recommendedNextSteps.forEach((step, idx) => {
      doc.fillColor('#0F172A').font('Helvetica').fontSize(8.8).text(pdfSafe(`${idx + 1}. ${step}`));
      doc.moveDown(0.18);
    });
    doc.moveDown(0.25);
    const steps = buildPersonalizedGuidance(profile, assessment, documents);
    for (const st of steps) {
      if (doc.y > 740) doc.addPage();
      doc.fillColor(SLATE).font('Helvetica').fontSize(8.2).text(pdfSafe(`Step ${st.stepNumber}: ${st.title} - [${st.status.toUpperCase()}]`));
    }

    addFooterNote(doc);
    doc.end();
  });
}

export function generateChecklistPdf(
  profile: BusinessProfile,
  assessment: EligibilityAssessment,
  documents: UploadedDocument[]
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = createBasePdf('VyaparMitra AI - Personalized Udyam Checklist', 'Pre-Filing Prerequisite & Evidence Checklist (Paperless Portal)');
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    addSectionHeader(doc, '01.', 'Enterprise Snapshot');
    addKeyValueRow(doc, 'Business Name', profile.businessName || 'Unnamed');
    addKeyValueRow(doc, 'Evaluated Category', assessment.msmeCategory);
    addKeyValueRow(doc, 'Readiness Disposition', `${assessment.overallStatus} (${assessment.reviewDisposition})`);

    const groups: Array<{ num: string; title: string; key: 'official-prerequisite' | 'internal-supporting' | 'conditional-exceptional' }> = [
      { num: '02.', title: 'Official Registration Prerequisites (No File Uploads Needed)', key: 'official-prerequisite' },
      { num: '03.', title: 'Internal Supporting Evidence (Optional Consistency Checks)', key: 'internal-supporting' },
      { num: '04.', title: 'Conditional / Exceptional Requirements', key: 'conditional-exceptional' },
    ];

    for (const grp of groups) {
      addSectionHeader(doc, grp.num, grp.title);
      const items = assessment.requirementChecklist.filter((i) => i.requirementClass === grp.key);
      for (const item of items) {
        if (doc.y > 725) doc.addPage();
        const color = item.status === 'satisfied' ? TEAL : item.status === 'conflict' ? '#B91C1C' : SAFFRON;
        doc.fillColor(color).font('Helvetica-Bold').fontSize(9).text(pdfSafe(`[${item.status.toUpperCase()}]  ${item.label}`));
        doc.fillColor(MUTED).font('Helvetica').fontSize(8.2).text(pdfSafe(`    ${item.note} (${item.sourceReference})`));
        doc.moveDown(0.28);
      }
    }

    addSectionHeader(doc, '05.', 'Uploaded Internal Sample Files');
    if (documents.length === 0) {
      doc.text('No optional sample documents uploaded. Official Udyam registration is paperless.');
    } else {
      documents.forEach((d) => {
        doc.fillColor('#0F172A').font('Helvetica').fontSize(8.8).text(pdfSafe(`- ${d.originalName} (${d.category}) - ${d.status}`));
      });
    }

    addFooterNote(doc);
    doc.end();
  });
}

export function generateMockApplicationPdf(
  profile: BusinessProfile,
  assessment: EligibilityAssessment
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const mock = buildMockApplication(profile, assessment);
    const doc = createBasePdf('DEMO - Mock Udyam Application Preview', 'DEMO - NOT AN OFFICIAL GOVERNMENT APPLICATION');
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const barY = doc.y;
    doc.rect(48, barY, doc.page.width - 96, 40).fillAndStroke('#FEF2F2', '#DC2626');
    doc.fillColor('#991B1B').font('Helvetica-Bold').fontSize(10).text(pdfSafe(mock.banner), 58, barY + 9, { align: 'center', width: doc.page.width - 116 });
    doc.font('Helvetica').fontSize(8).text('No Udyam registration number generated. No government submission performed.', 58, barY + 24, { align: 'center', width: doc.page.width - 116 });
    doc.y = barY + 52;

    addSectionHeader(doc, '01.', 'Enterprise Identity');
    Object.entries(mock.sections.identity).forEach(([k, v]) => addKeyValueRow(doc, k, v));

    addSectionHeader(doc, '02.', 'Location Details');
    Object.entries(mock.sections.location).forEach(([k, v]) => addKeyValueRow(doc, k, v));

    addSectionHeader(doc, '03.', 'Investment & Turnover Summary');
    Object.entries(mock.sections.financials).forEach(([k, v]) => addKeyValueRow(doc, k, v));

    addSectionHeader(doc, '04.', 'Identity Prerequisites');
    Object.entries(mock.sections.prerequisites).forEach(([k, v]) => addKeyValueRow(doc, k, v));

    addFooterNote(doc);
    doc.end();
  });
}

export function generateEscalationPdf(esc: EscalationCase): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = createBasePdf(`Human Escalation Report - ${esc.caseCode}`, `Human Review & Escalation Note | Case ${esc.caseCode}`);
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    addSectionHeader(doc, '01.', 'Case Overview');
    addKeyValueRow(doc, 'Case ID', esc.caseCode);
    addKeyValueRow(doc, 'Business Name', esc.businessName);
    addKeyValueRow(doc, 'Regulatory Pathway', esc.regulatoryPathway);
    addKeyValueRow(doc, 'Status', esc.status);
    addKeyValueRow(doc, 'Trigger Reason', esc.triggerReason);
    addKeyValueRow(doc, 'Created At', new Date(esc.createdAt).toLocaleString('en-IN'));

    addSectionHeader(doc, '02.', 'Problem Description');
    doc.text(pdfSafe(esc.problemDescription));

    addSectionHeader(doc, '03.', 'Conflicting Information');
    if (esc.conflictingInfo.length === 0) {
      doc.text('No direct field conflicts recorded.');
    } else {
      esc.conflictingInfo.forEach((c) => {
        doc.fillColor('#991B1B').font('Helvetica-Bold').fontSize(9).text(pdfSafe(`${c.field} (${c.severity.toUpperCase()})`));
        doc.fillColor(SLATE).font('Helvetica').fontSize(8.5).text(pdfSafe(`Profile: ${c.profileValue}  vs  Conflicting: ${c.conflictingValue}`));
        doc.fillColor(MUTED).fontSize(8.1).text(pdfSafe(`Source: ${c.sourceLabel} - ${c.explanation}`));
        doc.moveDown(0.28);
      });
    }

    addSectionHeader(doc, '04.', 'Missing Evidence & Unresolved Fields');
    doc.text(pdfSafe(esc.missingEvidence.length > 0 ? esc.missingEvidence.join(', ') : 'None listed.'));

    addSectionHeader(doc, '05.', 'Rules & Official Sources Involved');
    esc.rulesInvolved.forEach((r) => doc.text(pdfSafe(`- ${r.ruleCode}: ${r.ruleName} [${r.outcome}]`)));
    doc.moveDown(0.25);
    esc.sourcesReviewed.forEach((s) => doc.fillColor(MUTED).fontSize(8).text(pdfSafe(`Source: ${s.title} (${s.url}) | v${s.version} | Verified ${s.lastVerifiedDate}`)));
    doc.fillColor(SLATE).fontSize(9);

    addSectionHeader(doc, '06.', 'Questions Requiring Human Verification');
    esc.questionsForHuman.forEach((q, idx) => {
      doc.fillColor('#0F172A').text(pdfSafe(`${idx + 1}. ${q}`));
      doc.moveDown(0.18);
    });

    addSectionHeader(doc, '07.', 'Recommended Next Action');
    doc.fillColor(NAVY).font('Helvetica-Bold').text(pdfSafe(esc.recommendedAction));

    addFooterNote(doc);
    doc.end();
  });
}
