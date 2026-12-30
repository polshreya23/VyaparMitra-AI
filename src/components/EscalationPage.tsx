import { useState } from 'react';
import { AlertOctagon, Download, ExternalLink, Loader2, Plus, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import type { EscalationCase, WorkspaceData } from '../types';
import { resolveLocalizedError } from '../utils/mitraI18n';

interface EscalationPageProps {
  workspace: WorkspaceData;
  onWorkspacePatch: (patch: Partial<WorkspaceData>) => void;
}

export function EscalationPage({ workspace, onWorkspacePatch }: EscalationPageProps) {
  const { assessment, escalations, profile } = workspace;
  const activeLang = profile.preferredLanguage || 'en';
  const [note, setNote] = useState('');
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreate = async () => {
    setCreating(true);
    setErrorMsg(null);
    try {
      const created = await api.createEscalation(note.trim() || undefined);
      onWorkspacePatch({ escalations: [created, ...escalations] });
      setNote('');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'escalationCreateFailed'));
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id: string, status: EscalationCase['status']) => {
    try {
      const updated = await api.updateEscalationStatus(id, status);
      onWorkspacePatch({
        escalations: escalations.map((e) => (e.id === id ? updated : e)),
      });
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'escalationStatusFailed'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro & Manual Escalation Creator */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Human Intervention &amp; Escalation Desk</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              VyaparMitra AI never guesses on uncertain or conflicting legal decisions. When profile data conflicts with uploaded documents, rules are unverified, or eligibility is outside scope, generate an escalation report for a Chartered Accountant or District Industries Centre (DIC).
            </p>
          </div>
          <div className="text-xs font-semibold text-[#B91C1C]">
            {assessment.contradictions.length > 0
              ? `${assessment.contradictions.length} active conflict(s) detected`
              : assessment.overallStatus === 'HUMAN REVIEW REQUIRED'
              ? 'Escalation recommended'
              : 'No blocking conflicts right now'}
          </div>
        </div>

        {/* Live Detected Contradictions */}
        {assessment.contradictions.length > 0 && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Conflicting Facts Requiring Human Verification</span>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {assessment.contradictions.map((c) => (
                <div key={c.id} className="bg-white border border-red-200 rounded-lg p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#0B1F3A]">{c.field}</p>
                    <span className="text-[10px] font-mono font-semibold text-[#B91C1C] uppercase">{c.severity}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 rounded bg-[#F7F8FA] border border-slate-200">
                      <p className="text-[10px] text-slate-500">Business Profile</p>
                      <p className="font-semibold text-[#0B1F3A] mt-0.5">{c.profileValue}</p>
                    </div>
                    <div className="p-2 rounded bg-red-50/70 border border-red-200">
                      <p className="text-[10px] text-[#B91C1C] truncate">{c.sourceLabel}</p>
                      <p className="font-semibold text-[#991B1B] mt-0.5">{c.conflictingValue}</p>
                    </div>
                  </div>
                  <p className="text-slate-600 leading-relaxed">Verify: {c.questionToResolve}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`Optional note for human reviewer regarding ${profile.businessName || 'this business'}...`}
            className="flex-1 bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
          />
          <button
            onClick={handleCreate}
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#B91C1C] rounded-lg hover:bg-red-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>{creating ? 'Generating...' : 'Generate Escalation Case'}</span>
          </button>
        </div>
        {errorMsg && <p className="text-xs text-[#B91C1C]">{errorMsg}</p>}
      </div>

      {/* Escalation Cases List */}
      <div className="space-y-4">
        <h3 className="font-display text-base font-bold text-[#0B1F3A]">
          Escalation Cases ({escalations.length})
        </h3>
        {escalations.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
            <AlertOctagon className="h-7 w-7 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No escalation notes generated yet</p>
            <p className="text-xs text-slate-500">
              Load Scenario 5 (Sunrise Enterprises) in the Demo Lab or click “Generate Escalation Case” above.
            </p>
          </div>
        ) : (
          escalations.map((esc) => (
            <div key={esc.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0B1F3A]">{esc.caseCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(esc.createdAt).toLocaleString('en-IN')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{esc.regulatoryPathway}</span>
                  </div>
                  <h4 className="font-display text-lg font-bold text-[#0B1F3A]">{esc.businessName}</h4>
                  <p className="text-xs font-medium text-[#B91C1C]">{esc.triggerReason}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={esc.status}
                    onChange={(e) => handleStatusChange(esc.id, e.target.value as EscalationCase['status'])}
                    className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 cursor-pointer"
                  >
                    <option value="Open">Open</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <a
                    href={`/api/escalations/${esc.id}/pdf`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Escalation PDF</span>
                  </a>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{esc.problemDescription}</p>

              <div className="grid md:grid-cols-2 gap-5 text-xs">
                <div className="space-y-2">
                  <p className="font-semibold text-[#0B1F3A]">Questions Requiring Human Verification</p>
                  <ul className="space-y-1.5 list-decimal pl-4 text-slate-700">
                    {esc.questionsForHuman.map((q, idx) => <li key={idx}>{q}</li>)}
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-semibold text-[#0B1F3A]">Rules &amp; Sources Reviewed</p>
                  {esc.rulesInvolved.map((r) => (
                    <p key={r.ruleCode} className="text-slate-600">
                      <span className="font-mono">{r.ruleCode}</span>: {r.ruleName} ({r.outcome})
                    </p>
                  ))}
                  <div className="pt-1 space-y-1">
                    {esc.sourcesReviewed.map((s) => (
                      <a
                        key={s.title}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] text-[#1D4373] hover:underline"
                      >
                        <span className="truncate">{s.title}</span>
                        <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
                <strong className="text-[#0B1F3A]">Recommended Next Action:</strong> {esc.recommendedAction}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
