import { AlertTriangle, CheckCircle2, ExternalLink, FileSearch, HelpCircle, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { BusinessProfile, PageId, WorkspaceData } from '../types';
import { formatInrShort } from '../types';
import { RuleOutcomeText } from './StatusText';

interface TrustDashboardPageProps {
  workspace: WorkspaceData;
  onNavigate: (page: PageId) => void;
}

const TRACKED_FIELDS: Array<{ key: keyof BusinessProfile; label: string }> = [
  { key: 'businessName', label: 'Business Name' },
  { key: 'ownerName', label: 'Owner / Signatory' },
  { key: 'organizationType', label: 'Organization Type' },
  { key: 'sectorClassification', label: 'Sector Classification' },
  { key: 'businessActivity', label: 'Primary Activity' },
  { key: 'businessAddress', label: 'Business Address' },
  { key: 'state', label: 'State' },
  { key: 'district', label: 'District' },
  { key: 'pinCode', label: 'PIN Code' },
  { key: 'commencementDate', label: 'Commencement Date' },
  { key: 'employeeCount', label: 'Employees' },
  { key: 'investmentInr', label: 'Plant & Machinery Investment' },
  { key: 'annualTurnoverInr', label: 'Annual Turnover (Domestic)' },
  { key: 'exportsExcludedConfirmed', label: 'Exports Excluded Confirmed' },
  { key: 'panAvailable', label: 'PAN Availability' },
  { key: 'gstinStatus', label: 'GSTIN Status' },
  { key: 'aadhaarPrerequisiteConfirmed', label: 'Aadhaar e-KYC Ready' },
  { key: 'existingUdyamStatus', label: 'Existing Udyam Status' },
];

function formatValue(key: keyof BusinessProfile, val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Confirmed (Yes)' : 'No';
  if (key === 'investmentInr' || key === 'annualTurnoverInr') return formatInrShort(Number(val));
  return String(val);
}

function statutoryBadgeClass(status?: string): string {
  switch (status) {
    case 'commenced':
      return 'bg-[#F0FDFA] text-[#0F766E] border-teal-200';
    case 'uncommenced':
      return 'bg-[#FFF8EE] text-[#9A4D06] border-amber-200';
    case 'superseded':
      return 'bg-slate-100 text-slate-600 border-slate-300';
    case 'enacted':
      return 'bg-blue-50 text-[#1D4373] border-blue-200';
    default:
      return 'bg-slate-50 text-slate-600 border-slate-200';
  }
}

export function TrustDashboardPage({ workspace, onNavigate }: TrustDashboardPageProps) {
  const { profile, assessment, messages, documents, rules, knowledgeSources } = workspace;

  const confirmedFacts = TRACKED_FIELDS.filter(({ key }) => {
    const val = profile[key];
    const isPresent = val !== null && val !== undefined && String(val).trim() !== '';
    const meta = profile.fieldMeta[key];
    return isPresent && (meta?.confirmed !== false);
  }).map(({ key, label }) => ({
    key,
    label,
    value: formatValue(key, profile[key]),
    source: profile.fieldMeta[key]?.source || 'user-confirmed',
    updatedAt: profile.fieldMeta[key]?.updatedAt || profile.updatedAt,
  }));

  const unconfirmedChatFacts = messages
    .filter((m) => m.role === 'assistant' && m.confirmationState === 'pending' && m.extractedFields)
    .flatMap((m) =>
      Object.entries(m.extractedFields || {})
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => ({
          id: `${m.id}-${k}`,
          field: k,
          value: typeof v === 'number' && (k === 'investmentInr' || k === 'annualTurnoverInr') ? formatInrShort(v) : String(v),
          origin: 'Mitra Chat Extraction (Pending Confirmation)',
        }))
    );

  const pendingDocFacts = documents.filter(
    (d) => d.status === 'Uploaded' || d.status === 'Processing' || d.status === 'Human verification required' || d.status === 'Needs correction'
  );

  const pendingVerificationRules = assessment.ruleResults.filter((r) =>
    ['MISSING', 'UNVERIFIED', 'CONFLICT'].includes(r.outcome)
  );

  return (
    <div className="space-y-6">
      {/* Header & Core Principle Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#C2640A]">Auditability &amp; Governance</p>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Trust &amp; Evidence Dashboard</h2>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Separates verified business facts, unconfirmed AI extractions, cross-record conflicts, and statutory rule provenance in one traceable view.
            </p>
          </div>
          <div className="px-3.5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-xs space-y-0.5 shrink-0">
            <p className="font-semibold text-amber-300">Core Safeguard</p>
            <p>AI extraction ≠ legal eligibility. Only deterministic rules decide.</p>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-lg bg-[#F0FDFA] border border-teal-200">
            <p className="text-[11px] font-medium text-[#0F766E]">Confirmed Facts</p>
            <p className="font-mono text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{confirmedFacts.length}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#FFF8EE] border border-amber-200">
            <p className="text-[11px] font-medium text-[#9A4D06]">Unconfirmed AI Facts</p>
            <p className="font-mono text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{unconfirmedChatFacts.length}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200">
            <p className="text-[11px] font-medium text-[#B91C1C]">Conflicting Items</p>
            <p className="font-mono text-2xl font-bold text-[#B91C1C] mt-1 tabular-nums">{assessment.contradictions.length}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F7F8FA] border border-slate-200">
            <p className="text-[11px] font-medium text-slate-600">Pending Verification</p>
            <p className="font-mono text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
              {pendingVerificationRules.length + assessment.missingFields.length}
            </p>
          </div>
        </div>
      </div>

      {/* Confirmed vs AI-Extracted Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0B1F3A] inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
              <span>Confirmed Business Facts ({confirmedFacts.length})</span>
            </h3>
            <button onClick={() => onNavigate('profile')} className="text-xs font-semibold text-[#1D4373] hover:underline cursor-pointer">
              Edit Profile
            </button>
          </div>
          {confirmedFacts.length === 0 ? (
            <p className="text-xs text-slate-500">No confirmed facts yet. Complete your profile or confirm extracted details in Mitra Voice.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto text-xs">
              {confirmedFacts.map((f) => (
                <div key={f.key} className="py-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#0B1F3A]">{f.label}</p>
                    <p className="text-[11px] text-slate-500">
                      Source: {f.source} · {new Date(f.updatedAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span className="font-medium text-slate-800 text-right max-w-[180px] break-words">{f.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0B1F3A] inline-flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-[#C2640A]" />
                <span>AI-Extracted (Unconfirmed) ({unconfirmedChatFacts.length})</span>
              </h3>
              <button onClick={() => onNavigate('assistant')} className="text-xs font-semibold text-[#C2640A] hover:underline cursor-pointer">
                Review in Chat
              </button>
            </div>
            {unconfirmedChatFacts.length === 0 ? (
              <p className="text-xs text-slate-500">No unconfirmed chat extractions waiting. Nothing extracted by AI is saved without explicit confirmation.</p>
            ) : (
              <div className="space-y-1.5 text-xs">
                {unconfirmedChatFacts.map((u) => (
                  <div key={u.id} className="p-2.5 rounded-lg bg-[#FFFDF8] border border-amber-200 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0B1F3A]">{u.field}: <span className="font-normal text-slate-700">{u.value}</span></span>
                    <span className="text-[10px] font-semibold text-[#9A4D06]">Unconfirmed</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0B1F3A] inline-flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#B91C1C]" />
                <span>Conflicting Information ({assessment.contradictions.length})</span>
              </h3>
              <button onClick={() => onNavigate('escalation')} className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer">
                Escalation Desk
              </button>
            </div>
            {assessment.contradictions.length === 0 ? (
              <p className="text-xs text-slate-500">No contradictions detected between business profile and internal evidence.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {assessment.contradictions.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg bg-red-50 border border-red-200 space-y-1">
                    <p className="font-bold text-[#B91C1C]">{c.field} ({c.severity.toUpperCase()})</p>
                    <p className="text-slate-800">Profile: {c.profileValue} · Conflict: {c.conflictingValue}</p>
                    <p className="text-[11px] text-slate-600">{c.sourceLabel}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h3 className="font-display text-sm font-bold text-[#0B1F3A] inline-flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-slate-500" />
              <span>Pending Verification ({assessment.missingFields.length} fields · {pendingDocFacts.length} docs)</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Missing Fields:</strong> {assessment.missingFields.length > 0 ? assessment.missingFields.join(', ') : 'None.'}
            </p>
            {pendingDocFacts.length > 0 && (
              <p className="text-xs text-[#9A4D06]">
                <strong>Documents needing review:</strong> {pendingDocFacts.map((d) => `${d.originalName} (${d.status})`).join('; ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Applicable Regulatory Rules */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A] inline-flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#0B1F3A]" />
              <span>Applicable Regulatory Rules ({rules.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Distinguishes commenced law from enacted/uncommenced provisions.</p>
          </div>
          <span className="text-[11px] font-mono text-slate-500">Disposition: {assessment.reviewDisposition}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F8FA] border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-5">Rule</th>
                <th className="py-2.5 px-4">Statutory Status</th>
                <th className="py-2.5 px-4">Requirement Class</th>
                <th className="py-2.5 px-4">Outcome</th>
                <th className="py-2.5 px-5">Version &amp; Effective</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assessment.ruleResults.map((r) => (
                <tr key={r.ruleId} className="align-top hover:bg-slate-50/70">
                  <td className="py-3 px-5">
                    <p className="font-mono text-[11px] text-slate-500">{r.ruleCode}</p>
                    <p className="font-semibold text-[#0B1F3A]">{r.ruleName}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-semibold uppercase ${statutoryBadgeClass(r.statutoryStatus)}`}>
                      {r.statutoryStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{r.requirementClass}</td>
                  <td className="py-3 px-4"><RuleOutcomeText outcome={r.outcome} /></td>
                  <td className="py-3 px-5 text-slate-600 tabular-nums whitespace-nowrap">
                    v{r.version} · Eff {r.effectiveDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Sources Registry */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#0B1F3A] inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
            <span>Official Sources Registry ({knowledgeSources.length})</span>
          </h3>
          <span className="text-[11px] text-slate-500">Audited against Ministry of MSME &amp; eGazette</span>
        </div>
        <div className="grid md:grid-cols-2 gap-3 text-xs">
          {knowledgeSources.map((src) => (
            <div key={src.id} className="p-3.5 rounded-lg border border-slate-200 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B1F3A] hover:text-[#1D4373] inline-flex items-center gap-1"
                >
                  <span>{src.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <span className={`shrink-0 px-2 py-0.5 rounded border text-[10px] font-semibold uppercase ${statutoryBadgeClass(src.statutoryStatus)}`}>
                  {src.statutoryStatus || 'commenced'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {src.sourceReference || src.authority} · v{src.version} · Eff {src.effectiveDate} · Verified {src.lastVerifiedDate}
              </p>
              {src.hasConflictFlag && src.conflictNote && (
                <p className="text-[11px] text-[#9A4D06] inline-flex items-start gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{src.conflictNote}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
