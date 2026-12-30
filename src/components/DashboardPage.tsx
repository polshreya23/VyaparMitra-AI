import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, AlertTriangle, Download, HelpCircle, Mic, ShieldAlert } from 'lucide-react';
import type { PageId, WorkspaceData } from '../types';
import { formatInrShort } from '../types';
import { DecisionStatusLabel } from './StatusText';

interface DashboardPageProps {
  workspace: WorkspaceData;
  onNavigate: (page: PageId) => void;
}

export function DashboardPage({ workspace, onNavigate }: DashboardPageProps) {
  const { profile, assessment, documents, guidance, escalations } = workspace;

  const completedSteps = guidance.filter((s) => s.status === 'completed').length;
  const missingDocCategories = ['PAN_BUSINESS', 'GST_CERTIFICATE', 'BUSINESS_PROOF'].filter(
    (cat) => !documents.some((d) => d.category === cat)
  );
  const openEscalations = escalations.filter((e) => e.status !== 'Resolved').length;
  const passedRules = assessment.ruleResults.filter((r) => r.outcome === 'PASS').length;
  const flaggedRules = assessment.ruleResults.filter((r) => r.outcome !== 'PASS').length;
  const clsRule = workspace.rules.find((r) => r.ruleCode === 'UDYAM-CLS-001');
  const DOC_LABELS: Record<string, string> = {
    PAN_BUSINESS: 'PAN Sample',
    GST_CERTIFICATE: 'GST Summary',
    BUSINESS_PROOF: 'Business / Financial Proof',
  };

  const readinessChartData = [
    { name: 'Profile', value: assessment.completenessPercent, fill: '#0B1F3A' },
    {
      name: 'Rules Passed',
      value: assessment.ruleResults.length > 0 ? Math.round((passedRules / assessment.ruleResults.length) * 100) : 0,
      fill: '#0F766E',
    },
    {
      name: 'Guidance',
      value: guidance.length > 0 ? Math.round((completedSteps / guidance.length) * 100) : 0,
      fill: '#C2640A',
    },
    {
      name: 'Docs Checked',
      value: Math.min(100, Math.round((documents.filter((d) => d.status === 'Verified against available information').length / 2) * 100)),
      fill: '#1D4373',
    },
  ];

  const pendingActionsCount = assessment.recommendedNextSteps.length + assessment.contradictions.length;

  return (
    <div className="space-y-8">
      {/* Top Status Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span>Pathway: Udyam Registration</span>
            <span aria-hidden="true">·</span>
            <span>Category: <strong className="font-semibold text-[#0B1F3A]">{assessment.msmeCategory}</strong></span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Rule v{clsRule?.version || '2025.1'}</span>
            {profile.activeScenarioId && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C2640A] font-medium">Demo Scenario Active</span>
              </>
            )}
          </div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            {profile.businessName || 'Start Your Business Profile'}
          </h2>
          <div className="pt-0.5">
            <DecisionStatusLabel status={assessment.overallStatus} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#C2640A] rounded-lg hover:bg-[#9A4D06] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Mic className="h-4 w-4" />
            <span>Talk to Mitra</span>
          </button>
          <a
            href="/api/decision-pack/pdf"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Decision Pack PDF</span>
          </a>
        </div>
      </div>

      {/* Live Calculated KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Profile Completion</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
            {assessment.completenessPercent}%
          </p>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0B1F3A] rounded-full transition-all duration-300"
              style={{ width: `${assessment.completenessPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">{assessment.missingFields.length} field(s) missing</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Documents Uploaded</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
            {documents.length}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {missingDocCategories.length} recommended sample(s) missing
          </p>
          <button
            onClick={() => onNavigate('documents')}
            className="mt-2 text-xs font-semibold text-[#0B1F3A] hover:text-[#C2640A] cursor-pointer"
          >
            Manage files →
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Guidance Progress</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
            {completedSteps} / {guidance.length}
          </p>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
              style={{ width: `${guidance.length ? (completedSteps / guidance.length) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">{pendingActionsCount} pending action(s)</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Human Review Status</p>
          <p className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${openEscalations > 0 || assessment.contradictions.length > 0 ? 'text-[#B91C1C]' : 'text-[#0F766E]'}`}>
            {openEscalations > 0 ? `${openEscalations} Open` : assessment.contradictions.length > 0 ? 'Flagged' : 'Clear'}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {assessment.contradictions.length} conflict(s) detected
          </p>
          <button
            onClick={() => onNavigate('escalation')}
            className="mt-2 text-xs font-semibold text-[#0B1F3A] hover:text-[#C2640A] cursor-pointer"
          >
            Open review desk →
          </button>
        </div>
      </div>

      {/* Main Grid: Chart + Action Queue */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Readiness Breakdown Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">Regulatory Readiness Breakdown</h3>
              <p className="text-xs text-slate-500 mt-0.5">Calculated live from your persisted profile, rule checks, and uploaded files</p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">{passedRules} passed · {flaggedRules} flagged</span>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readinessChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Completion']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {readinessChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Financial Snapshot & Priority Actions */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A] mb-4">Priority Next Steps</h3>
            <ul className="space-y-3">
              {assessment.contradictions.slice(0, 2).map((c) => (
                <li key={c.id} className="pb-3 border-b border-slate-100 flex items-start gap-2.5 text-sm">
                  <ShieldAlert className="h-4 w-4 text-[#B91C1C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#B91C1C]">Conflict: {c.field}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{c.explanation}</p>
                  </div>
                </li>
              ))}
              {assessment.recommendedNextSteps.slice(0, 3).map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <AlertTriangle className="h-4 w-4 text-[#C2640A] shrink-0 mt-0.5" />
                  <span className="leading-snug">{step}</span>
                </li>
              ))}
            </ul>
            {(assessment.missingFields.length > 0 || missingDocCategories.length > 0) && (
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                {assessment.missingFields.length > 0 && (
                  <p className="flex items-start gap-1.5 text-[#9A4D06]">
                    <HelpCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>Missing fields:</strong> {assessment.missingFields.slice(0, 4).join(', ')}
                      {assessment.missingFields.length > 4 ? ` (+${assessment.missingFields.length - 4} more)` : ''}
                    </span>
                  </p>
                )}
                {missingDocCategories.length > 0 && (
                  <p className="flex items-start gap-1.5 text-slate-600">
                    <HelpCircle className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Optional samples not uploaded:</strong> {missingDocCategories.map((c) => DOC_LABELS[c] || c).join(', ')}
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Investment (Plant &amp; Machinery)</span>
              <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">{formatInrShort(profile.investmentInr)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Annual Turnover</span>
              <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">{formatInrShort(profile.annualTurnoverInr)}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <button
                onClick={() => onNavigate('eligibility')}
                className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] hover:text-[#C2640A] cursor-pointer"
              >
                <span>Open Eligibility Engine</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onNavigate('demo-lab')}
                className="font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
              >
                Switch Scenario
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Quick-Jump Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('profile')}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500">Step 1</p>
          <p className="font-display font-semibold text-[#0B1F3A] mt-1">Review Business Profile</p>
          <p className="text-xs text-slate-600 mt-1">Confirm 17 Udyam fields &amp; spot missing items.</p>
        </button>
        <button
          onClick={() => onNavigate('application')}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500">Step 2</p>
          <p className="font-display font-semibold text-[#0B1F3A] mt-1">Preview Mock Application</p>
          <p className="text-xs text-slate-600 mt-1">DEMO-labeled JSON &amp; PDF before official filing.</p>
        </button>
        <button
          onClick={() => onNavigate('demo-lab')}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-[#C2640A]/50 transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#C2640A] font-medium">EY Techathon 7.0</p>
          <p className="font-display font-semibold text-[#0B1F3A] mt-1">Open Hackathon Demo Lab</p>
          <p className="text-xs text-slate-600 mt-1">Load all 5 interactive evaluation scenarios.</p>
        </button>
      </div>
    </div>
  );
}
