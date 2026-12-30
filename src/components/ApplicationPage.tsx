import { useEffect, useState } from 'react';
import { Code2, Download, ExternalLink, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import type { MockApplicationPayload, PageId, WorkspaceData } from '../types';
import { resolveLocalizedError } from '../utils/mitraI18n';

interface ApplicationPageProps {
  workspace: WorkspaceData;
  onNavigate: (page: PageId) => void;
}

export function ApplicationPage({ workspace, onNavigate }: ApplicationPageProps) {
  const activeLang = workspace.profile.preferredLanguage || 'en';
  const [payload, setPayload] = useState<MockApplicationPayload | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    api
      .getMockApplication()
      .then(setPayload)
      .catch((err) => setErrorMsg(resolveLocalizedError(err, activeLang, 'appPreviewFailed')));
  }, [workspace.profile.updatedAt, workspace.assessment.overallStatus, activeLang]);

  const handleDownloadJson = () => {
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'VyaparMitra_DEMO_Mock_Udyam_Application.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (errorMsg) {
    return <div className="p-5 bg-red-50 border border-red-200 rounded-xl text-sm text-[#B91C1C]">{errorMsg}</div>;
  }

  if (!payload) {
    return <div className="p-8 text-sm text-slate-500">Preparing mock application preview...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Unmistakable DEMO Label */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-[#991B1B] tracking-wide">
            {payload.banner}
          </p>
          <p className="text-xs text-red-900 leading-relaxed max-w-2xl">
            {payload.disclaimer}
          </p>
        </div>
        <a
          href={payload.officialPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-white border border-red-300 rounded-lg hover:bg-red-50 whitespace-nowrap shrink-0"
        >
          <span>Official Portal</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Export Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Mock Udyam Application Summary</h2>
            <p className="text-xs text-slate-500 mt-1">
              Status: <strong className="text-[#0B1F3A]">{payload.sections.ruleSummary.overallStatus}</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              Category: <strong className="text-[#0B1F3A]">{payload.sections.ruleSummary.evaluatedCategory}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowJson((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>{showJson ? 'Hide JSON' : 'Inspect JSON'}</span>
            </button>
            <button
              onClick={handleDownloadJson}
              disabled={!payload.readyForExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <a
              href={payload.readyForExport ? '/api/mock-application/pdf' : undefined}
              aria-disabled={!payload.readyForExport}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-lg ${
                payload.readyForExport ? 'bg-[#0B1F3A] hover:bg-[#132F55]' : 'bg-slate-400 pointer-events-none'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download DEMO PDF</span>
            </a>
          </div>
        </div>

        {!payload.readyForExport && (
          <div className="p-4 rounded-lg bg-[#FFF8EE] border border-amber-200 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A4D06]">
              <ShieldAlert className="h-4 w-4" />
              <span>Export locked until mandatory items are reviewed</span>
            </div>
            {payload.blockingReasons.map((b, i) => (
              <p key={i} className="text-xs text-[#9A4D06]">• {b}</p>
            ))}
            <div className="pt-1 flex gap-4 text-xs font-semibold text-[#0B1F3A]">
              <button onClick={() => onNavigate('profile')} className="hover:underline cursor-pointer">Complete Profile →</button>
              <button onClick={() => onNavigate('escalation')} className="hover:underline cursor-pointer">Human Escalation →</button>
            </div>
          </div>
        )}
      </div>

      {showJson ? (
        <div className="bg-[#0B1F3A] text-slate-100 rounded-xl p-5 overflow-x-auto">
          <pre className="font-mono text-xs leading-relaxed">{JSON.stringify(payload, null, 2)}</pre>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          {[
            { title: '01. Enterprise Identity', data: payload.sections.identity },
            { title: '02. Location Details', data: payload.sections.location },
            { title: '03. Financial & Classification Details', data: payload.sections.financials },
            { title: '04. Identity Prerequisites', data: payload.sections.prerequisites },
          ].map((sec) => (
            <div key={sec.title} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0B1F3A] border-b border-slate-100 pb-2.5">{sec.title}</h3>
              <dl className="divide-y divide-slate-100 text-xs">
                {Object.entries(sec.data).map(([k, v]) => (
                  <div key={k} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className={`font-medium text-right ${v === '[MISSING]' ? 'text-[#C2640A] font-semibold' : 'text-[#0F172A]'}`}>
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
