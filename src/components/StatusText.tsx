import { AlertTriangle, CheckCircle2, Clock, HelpCircle, Info, ShieldAlert } from 'lucide-react';
import type { DecisionStatus, DocumentStatus, RuleEvaluationResult } from '../types';

export function DecisionStatusLabel({ status }: { status: DecisionStatus }) {
  if (status === 'READY FOR MOCK APPLICATION') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Ready for Mock Application</span>
      </span>
    );
  }
  if (status === 'HUMAN REVIEW REQUIRED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B91C1C]">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>Human Review Required</span>
      </span>
    );
  }
  if (status === 'ELIGIBILITY NOT ESTABLISHED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B91C1C]">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>Eligibility Not Established</span>
      </span>
    );
  }
  if (status === 'ACTION REQUIRED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2640A]">
        <Clock className="h-4 w-4 shrink-0" />
        <span>Action Required</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A4D06]">
      <HelpCircle className="h-4 w-4 shrink-0" />
      <span>More Information Required</span>
    </span>
  );
}

export function RuleOutcomeText({ outcome }: { outcome: RuleEvaluationResult['outcome'] }) {
  const styles: Record<RuleEvaluationResult['outcome'], { cls: string; icon: typeof CheckCircle2; label: string }> = {
    PASS: { cls: 'text-[#0F766E]', icon: CheckCircle2, label: 'Satisfied' },
    FAIL: { cls: 'text-[#B91C1C]', icon: AlertTriangle, label: 'Not Met' },
    MISSING: { cls: 'text-[#C2640A]', icon: HelpCircle, label: 'Missing Info' },
    CONFLICT: { cls: 'text-[#B91C1C]', icon: ShieldAlert, label: 'Conflict' },
    UNVERIFIED: { cls: 'text-[#9A4D06]', icon: ShieldAlert, label: 'Human Check' },
    INFO: { cls: 'text-[#1D4373]', icon: Info, label: 'Notice' },
  };
  const cfg = styles[outcome];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.cls}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function DocumentStatusText({ status }: { status: DocumentStatus }) {
  let cls = 'text-slate-600';
  let Icon = Clock;
  if (status === 'Verified against available information') {
    cls = 'text-[#0F766E]';
    Icon = CheckCircle2;
  } else if (status === 'Needs correction') {
    cls = 'text-[#B91C1C]';
    Icon = AlertTriangle;
  } else if (status === 'Human verification required') {
    cls = 'text-[#B91C1C]';
    Icon = ShieldAlert;
  } else if (status === 'Missing') {
    cls = 'text-[#C2640A]';
    Icon = HelpCircle;
  }
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cls}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}
