import { Download, ExternalLink, FileText } from 'lucide-react';
import type { WorkspaceData } from '../types';
import { formatInrShort } from '../types';
import { DecisionStatusLabel, DocumentStatusText, RuleOutcomeText } from './StatusText';

interface DecisionPackPageProps {
  workspace: WorkspaceData;
}

export function DecisionPackPage({ workspace }: DecisionPackPageProps) {
  const { profile, assessment, documents, guidance, rules } = workspace;
  const clsRule = rules.find((r) => r.ruleCode === 'UDYAM-CLS-001');

  return (
    <div className="space-y-6">
      {/* Download Header */}
      <div className="bg-[#0B1F3A] text-white rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-amber-400">Deliverable Report · Traceable Regulatory Pack</p>
          <h2 className="font-display text-2xl font-bold leading-tight">
            VyaparMitra AI — MSME Regulatory Readiness Decision Pack
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Compiles your confirmed business profile, deterministic rule-by-rule evaluation, official source versions and verification dates, document checklist, contradictions, next steps, and AI limitations into a single downloadable PDF.
          </p>
        </div>

        <a
          href="/api/decision-pack/pdf"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#C2640A] rounded-lg hover:bg-[#9A4D06] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Download PDF Report</span>
        </a>
      </div>

      {/* Report Preview Paper */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
        {/* Section 1: Summary Status */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1.5">
            <p className="text-xs text-slate-500">Selected Regulatory Pathway · Udyam Registration (India)</p>
            <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
              {profile.businessName || 'Unnamed Enterprise'}
            </h3>
            <DecisionStatusLabel status={assessment.overallStatus} />
          </div>
          <div className="text-xs text-slate-600 space-y-1 sm:text-right font-mono tabular-nums">
            <p>Evaluated Category: <strong className="text-[#0B1F3A]">{assessment.msmeCategory}</strong></p>
            <p>Active Rule Version: <strong className="text-[#0B1F3A]">v{clsRule?.version || '2025.1'}</strong></p>
            <p>Profile Completeness: <strong className="text-[#0B1F3A]">{assessment.completenessPercent}%</strong></p>
            <p>Documents Attached: <strong className="text-[#0B1F3A]">{documents.length}</strong></p>
          </div>
        </div>

        {/* Section 2: Key Facts */}
        <div>
          <h4 className="font-display text-sm font-bold text-[#0B1F3A] mb-3">01. Confirmed Business Facts</h4>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-y-3 gap-x-6 text-xs">
            {[
              ['Owner / Signatory', profile.ownerName || '—'],
              ['Organization Type', profile.organizationType || '—'],
              ['Sector', profile.sectorClassification || '—'],
              ['Location', [profile.district, profile.state, profile.pinCode].filter(Boolean).join(', ') || '—'],
              ['Plant & Machinery Inv.', formatInrShort(profile.investmentInr)],
              ['Annual Turnover', formatInrShort(profile.annualTurnoverInr)],
              ['Exports Excluded', profile.exportsExcludedConfirmed === true ? 'Confirmed' : 'Pending'],
              ['PAN Readiness', profile.panAvailable === true ? 'Confirmed (Masked)' : 'Pending'],
              ['Aadhaar Prerequisite', profile.aadhaarPrerequisiteConfirmed === true ? 'Confirmed (No raw ID stored)' : 'Pending'],
            ].map(([label, value]) => (
              <div key={label} className="pb-2 border-b border-slate-100">
                <p className="text-slate-400 text-[11px]">{label}</p>
                <p className="font-medium text-slate-900 mt-0.5 tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Pathway & Why Mitra Decided This */}
        <div className="p-4 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-1.5 text-xs">
          <p className="font-semibold text-[#C2640A]">Why Mitra Decided This · Disposition: {assessment.reviewDisposition}</p>
          <p className="font-display font-bold text-sm text-[#0B1F3A]">{assessment.whyDecided.headline}</p>
          <p className="text-slate-700 leading-relaxed">{assessment.whyDecided.summary}</p>
          <p className="text-slate-600"><strong>Boundary Check:</strong> {assessment.whyDecided.boundaryCheck}</p>
          <p className="text-slate-500"><strong>Statutory Status:</strong> {assessment.whyDecided.statutoryNote}</p>
        </div>

        {/* Section 3: Rules Summary */}
        <div>
          <h4 className="font-display text-sm font-bold text-[#0B1F3A] mb-3">02. Eligibility Rule Trace &amp; Statutory Sources</h4>
          <div className="divide-y divide-slate-100 text-xs">
            {assessment.ruleResults.map((r) => (
              <div key={r.ruleId} className="py-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="space-y-0.5 max-w-2xl">
                  <p className="font-semibold text-[#0B1F3A]">
                    <span className="font-mono text-slate-500 mr-2">{r.ruleCode}</span>
                    {r.ruleName}
                    <span className={`ml-2 text-[10px] font-semibold uppercase ${r.statutoryStatus === 'uncommenced' ? 'text-[#9A4D06]' : 'text-[#0F766E]'}`}>
                      [{r.statutoryStatus}]
                    </span>
                  </p>
                  <p className="text-slate-500 text-[11px]">
                    Fact: {r.businessFactUsed} · Actual: {r.actualValue} · Limit: {r.applicableThreshold}
                  </p>
                  <p className="text-slate-700">{r.reason}</p>
                  <a
                    href={r.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#1D4373] hover:underline"
                  >
                    <span>{r.sourceReference} · v{r.version} · Eff {r.effectiveDate} · Verified {r.lastVerifiedDate}</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
                <RuleOutcomeText outcome={r.outcome} />
              </div>
            ))}
          </div>
        </div>

        {/* Section 3.5: Three-Part Requirement Separation */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <h4 className="font-display text-sm font-bold text-[#0B1F3A]">03. Official Prerequisites vs Internal Evidence vs Conditional Rules</h4>
          <p className="text-xs text-slate-500">Official Udyam Registration is paperless and requires NO scanned file uploads.</p>
          <div className="grid md:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'Official Prerequisites', key: 'official-prerequisite' as const },
              { label: 'Internal Evidence (Optional)', key: 'internal-supporting' as const },
              { label: 'Conditional / Exceptional', key: 'conditional-exceptional' as const },
            ].map((grp) => (
              <div key={grp.key} className="p-3 rounded-lg bg-[#F7F8FA] border border-slate-200 space-y-1.5">
                <p className="font-semibold text-[#0B1F3A]">{grp.label}</p>
                {assessment.requirementChecklist
                  .filter((i) => i.requirementClass === grp.key)
                  .map((item) => (
                    <p key={item.id} className="text-[11px] text-slate-700">
                      <span className="font-mono uppercase text-slate-500 mr-1">[{item.status === 'optional-not-uploaded' ? 'optional' : item.status}]</span>
                      {item.label}
                    </p>
                  ))}
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Missing / Contradictions / Next Steps */}
        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-xs">
          <div className="space-y-2">
            <h4 className="font-display text-sm font-bold text-[#0B1F3A]">04. Missing Items &amp; Conflicts</h4>
            <p className="text-slate-600">
              <strong>Missing Fields ({assessment.missingFields.length}):</strong>{' '}
              {assessment.missingFields.length > 0 ? assessment.missingFields.join(', ') : 'None.'}
            </p>
            <p className="text-slate-600">
              <strong>Contradictions ({assessment.contradictions.length}):</strong>{' '}
              {assessment.contradictions.length > 0
                ? assessment.contradictions.map((c) => `${c.field} (${c.sourceLabel})`).join('; ')
                : 'None detected.'}
            </p>
            <p className="text-slate-600">
              <strong>Human Escalations Recorded:</strong> {workspace.escalations.length}
            </p>
            <p className="text-slate-600">
              <strong>Guidance Steps Completed:</strong> {guidance.filter((s) => s.status === 'completed').length} of {guidance.length}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-display text-sm font-bold text-[#0B1F3A]">05. Recommended Next Steps</h4>
            <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
              {assessment.recommendedNextSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="p-4 rounded-lg bg-[#F7F8FA] border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
          <FileText className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Disclaimer — Independent Assistance Tool:</strong> This pack is generated solely for regulatory preparation and EY Techathon 7.0 demonstration. It is NOT an official Government of India registration certificate, NOT a submitted application, and NOT legal advice. Verify and submit independently at udyamregistration.gov.in (free &amp; paperless).
          </p>
        </div>
      </div>
    </div>
  );
}
