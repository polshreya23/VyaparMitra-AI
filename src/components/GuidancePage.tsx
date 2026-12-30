import { AlertTriangle, CheckCircle2, Clock, ExternalLink, ShieldAlert } from 'lucide-react';
import type { GuidanceStep, PageId, WorkspaceData } from '../types';

interface GuidancePageProps {
  workspace: WorkspaceData;
  onNavigate: (page: PageId) => void;
}

function StepStatus({ status }: { status: GuidanceStep['status'] }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>Completed</span>
      </span>
    );
  }
  if (status === 'blocked') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] whitespace-nowrap">
        <ShieldAlert className="h-3.5 w-3.5" />
        <span>Blocked</span>
      </span>
    );
  }
  if (status === 'in-progress') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2640A] whitespace-nowrap">
        <Clock className="h-3.5 w-3.5" />
        <span>In Progress</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 whitespace-nowrap">
      <AlertTriangle className="h-3.5 w-3.5" />
      <span>Pending</span>
    </span>
  );
}

export function GuidancePage({ workspace, onNavigate }: GuidancePageProps) {
  const { guidance } = workspace;
  const doneCount = guidance.filter((s) => s.status === 'completed').length;
  const percent = guidance.length ? Math.round((doneCount / guidance.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Progress Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Personalized Udyam Registration Roadmap</h2>
            <p className="text-xs text-slate-500 mt-1">
              VyaparMitra AI prepares you step-by-step. Final official registration is completed directly on udyamregistration.gov.in.
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">{doneCount} / {guidance.length}</p>
            <p className="text-xs text-slate-500">{percent}% ready</p>
          </div>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Step Cards */}
      <div className="space-y-3">
        {guidance.map((step) => (
          <div key={step.stepNumber} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <span className="font-mono text-xs font-semibold text-[#C2640A] mt-0.5 tabular-nums w-6 shrink-0">
                  0{step.stepNumber}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B1F3A]">{step.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{step.description}</p>
                </div>
              </div>
              <StepStatus status={step.status} />
            </div>

            <div className="sm:pl-9 grid md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
              <div>
                <p className="font-semibold text-slate-700">Why it is required</p>
                <p className="text-slate-600 mt-0.5 leading-relaxed">{step.whyRequired}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Action required</p>
                <p className="text-slate-600 mt-0.5 leading-relaxed">{step.actionRequired}</p>
                {step.missingInfo.length > 0 && (
                  <p className="text-[#C2640A] font-medium mt-1">
                    Missing: {step.missingInfo.join(', ')}
                  </p>
                )}
              </div>
            </div>

            <div className="sm:pl-9 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
              <a
                href={step.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#1D4373] hover:underline font-medium"
              >
                <span>{step.officialSourceTitle}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <div className="flex items-center gap-3">
                <span className="tabular-nums">Verified {step.lastVerifiedDate}</span>
                {step.stepNumber === 2 && (
                  <button onClick={() => onNavigate('profile')} className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer">
                    Edit Profile
                  </button>
                )}
                {step.stepNumber === 7 && (
                  <button onClick={() => onNavigate('documents')} className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer">
                    Open Documents
                  </button>
                )}
                {step.stepNumber === 8 && (
                  <button onClick={() => onNavigate('application')} className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer">
                    Mock Preview
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
