import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Loader2, Play, RotateCcw, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import type { DemoScenarioSummary, PageId, WorkspaceData } from '../types';
import { resolveLocalizedError } from '../utils/mitraI18n';

interface DemoLabPageProps {
  workspace: WorkspaceData;
  onWorkspaceReplace: (ws: WorkspaceData) => void;
  onNavigate: (page: PageId) => void;
}

const SUGGESTED_TARGET_PAGE: Record<string, PageId> = {
  'scenario-1-shree': 'eligibility',
  'scenario-2-greenleaf': 'profile',
  'scenario-3-technova': 'eligibility',
  'scenario-4-apex': 'eligibility',
  'scenario-5-sunrise': 'escalation',
};

const GUIDED_DEMO_STEPS = [
  {
    step: 1,
    scenarioId: 'scenario-1-shree',
    title: 'Dynamic Reclassification (Shree Enterprises)',
    target: 'eligibility' as PageId,
    talkingPoint: 'Starts as verified Micro under S.O. 1364(E). Raise turnover from ₹4.5 Cr to ₹15 Cr in the simulator to watch before/after values and affected rules update live.',
  },
  {
    step: 2,
    scenarioId: 'scenario-2-greenleaf',
    title: 'Missing Information & Paperless Checklist (GreenLeaf Foods)',
    target: 'profile' as PageId,
    talkingPoint: 'Detects incomplete fields, blocks premature mock filing, and separates official prerequisites from optional internal evidence.',
  },
  {
    step: 3,
    scenarioId: 'scenario-3-technova',
    title: 'Ambiguous Eligibility & Abstention (TechNova Services)',
    target: 'trust' as PageId,
    talkingPoint: 'Unclear export exclusion and GST status trigger NEEDS HUMAN REVIEW with Undetermined tier — the rule engine refuses to guess.',
  },
  {
    step: 4,
    scenarioId: 'scenario-4-apex',
    title: 'Threshold Exceeded (Apex Industries)',
    target: 'eligibility' as PageId,
    talkingPoint: 'Investment (₹150 Cr) and turnover (₹620 Cr) exceed S.O. 1364(E) Medium ceilings (₹125 Cr / ₹500 Cr). Exact breach delta and citation are shown.',
  },
  {
    step: 5,
    scenarioId: 'scenario-5-sunrise',
    title: 'Conflicting Records & Human Escalation (Sunrise Enterprises)',
    target: 'escalation' as PageId,
    talkingPoint: 'Profile vs sample GST filing conflicts (Proprietorship vs Partnership; ₹3.2 Cr vs ₹11.8 Cr). Generates a traceable escalation report & PDF.',
  },
];

export function DemoLabPage({ workspace, onWorkspaceReplace, onNavigate }: DemoLabPageProps) {
  const activeLang = workspace.profile.preferredLanguage || 'en';
  const [scenarios, setScenarios] = useState<DemoScenarioSummary[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadedBanner, setLoadedBanner] = useState<string | null>(null);
  const [liveDemoActive, setLiveDemoActive] = useState(false);
  const [demoStepIndex, setDemoStepIndex] = useState(0);

  useEffect(() => {
    api
      .listScenarios()
      .then(setScenarios)
      .catch((err) => setErrorMsg(resolveLocalizedError(err, activeLang, 'scenariosLoadFailed')));
  }, [activeLang]);

  const handleLoadScenario = async (scenario: DemoScenarioSummary, autoJump = true) => {
    setLoadingId(scenario.id);
    setErrorMsg(null);
    setLoadedBanner(null);
    try {
      const res = await api.loadScenario(scenario.id, workspace.profile.preferredLanguage || 'en');
      onWorkspaceReplace(res.workspace);
      setLoadedBanner(
        `Loaded Scenario ${scenario.number}: ${scenario.businessName}.${autoJump ? ' Opening recommended view...' : ''}`
      );
      if (autoJump) {
        const target = SUGGESTED_TARGET_PAGE[scenario.id] || 'dashboard';
        setTimeout(() => onNavigate(target), 450);
      }
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'scenarioLoadFailed'));
    } finally {
      setLoadingId(null);
    }
  };

  const handleStartLiveDemo = async () => {
    setLiveDemoActive(true);
    setDemoStepIndex(0);
    const first = scenarios.find((s) => s.id === GUIDED_DEMO_STEPS[0].scenarioId);
    if (first) {
      await handleLoadScenario(first, false);
    }
  };

  const handleSelectDemoStep = async (idx: number) => {
    const step = GUIDED_DEMO_STEPS[idx];
    if (!step) return;
    setDemoStepIndex(idx);
    const scenario = scenarios.find((s) => s.id === step.scenarioId);
    if (scenario) {
      await handleLoadScenario(scenario, false);
    }
  };

  const handleResetAll = async () => {
    setLoadingId('reset');
    setErrorMsg(null);
    try {
      const fresh = await api.resetProfile();
      onWorkspaceReplace(fresh);
      setLiveDemoActive(false);
      setLoadedBanner('Demo workspace reset to a clean blank business profile.');
    } catch (err) {
      setErrorMsg(resolveLocalizedError(err, activeLang, 'resetFailed'));
    } finally {
      setLoadingId(null);
    }
  };

  const activeDemoStep = GUIDED_DEMO_STEPS[demoStepIndex];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C2640A] mb-1">EY Techathon 7.0 · AI for Every Business · Synthetic Data Only</p>
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">Judge-Friendly Demo Mode</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Reproducible five-scenario evaluation suite using fictional MSME profiles and masked placeholders — never real Aadhaar, PAN, or phone numbers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleStartLiveDemo}
            disabled={loadingId !== null || scenarios.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#C2640A] rounded-lg hover:bg-[#9A4D06] cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Start Live Demo</span>
          </button>
          <a
            href="/api/decision-pack/pdf"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Decision Pack</span>
          </a>
          <button
            onClick={handleResetAll}
            disabled={loadingId !== null}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Guided Live Demo Presenter Panel */}
      {liveDemoActive && activeDemoStep && (
        <div className="bg-[#0B1F3A] text-white rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-amber-400">
              Guided Live Demo · Step {activeDemoStep.step} of {GUIDED_DEMO_STEPS.length}
            </span>
            <button
              onClick={() => setLiveDemoActive(false)}
              className="text-slate-300 hover:text-white underline cursor-pointer"
            >
              Close Walkthrough
            </button>
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-lg font-bold">{activeDemoStep.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">{activeDemoStep.talkingPoint}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSelectDemoStep(Math.max(0, demoStepIndex - 1))}
                disabled={demoStepIndex === 0 || loadingId !== null}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              <button
                onClick={() => handleSelectDemoStep(Math.min(GUIDED_DEMO_STEPS.length - 1, demoStepIndex + 1))}
                disabled={demoStepIndex === GUIDED_DEMO_STEPS.length - 1 || loadingId !== null}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              onClick={() => onNavigate(activeDemoStep.target)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#C2640A] hover:bg-[#9A4D06] rounded-lg cursor-pointer"
            >
              <span>Inspect Step Screen</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {loadedBanner && (
        <div className="p-3.5 rounded-lg bg-[#F0FDFA] border border-teal-200 text-xs font-medium text-[#0F766E]">
          {loadedBanner}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
          {errorMsg}
        </div>
      )}

      {/* Live AI vs Simulated / Deterministic Transparency Matrix */}
      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white border border-teal-200 rounded-xl p-4 space-y-1.5">
          <p className="font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Live &amp; Deterministic Features</span>
          </p>
          <ul className="space-y-1 text-slate-600 list-disc pl-4 leading-relaxed">
            <li>Gemini multilingual assistant (8 Indian languages) &amp; confirm-before-save extraction.</li>
            <li>Deterministic MSME rule engine (S.O. 1364(E), S.O. 1055(E), MSMED 2026 status).</li>
            <li>SQLite persistence, PDF generation, and browser-native Web Speech API voice.</li>
          </ul>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <p className="font-semibold text-[#0B1F3A]">Simulated / Synthetic Components</p>
          <ul className="space-y-1 text-slate-600 list-disc pl-4 leading-relaxed">
            <li>All five business profiles and redacted PDFs use fictional synthetic demo data.</li>
            <li>Masked PAN/GSTIN placeholders only — no real Aadhaar, PAN, or phone numbers stored.</li>
            <li>Mock Udyam application never submits data to any government portal.</li>
          </ul>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="grid lg:grid-cols-2 gap-5">
        {scenarios.map((s) => {
          const isActive = workspace.profile.activeScenarioId === s.id;
          return (
            <div
              key={s.id}
              className={`bg-white border rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors ${
                isActive ? 'border-[#0B1F3A] ring-1 ring-[#0B1F3A]/10' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#C2640A]">
                    Scenario 0{s.number} · {s.focusTag}
                  </span>
                  {isActive && <span className="font-semibold text-[#0F766E]">Currently Loaded</span>}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{s.title}</h3>
                  <p className="text-xs font-medium text-slate-600 mt-0.5">{s.businessName} — {s.subtitle}</p>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-700 mb-1.5">Expected Behavior (Reproducible)</p>
                  <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                    {s.expectedBehavior.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => handleLoadScenario(s, true)}
                  disabled={loadingId !== null}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#132F55] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {loadingId === s.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{loadingId === s.id ? 'Loading...' : isActive ? 'Reload Scenario' : 'Load Scenario'}</span>
                </button>
                {isActive && (
                  <button
                    onClick={() => onNavigate(SUGGESTED_TARGET_PAGE[s.id] || 'dashboard')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2640A] hover:underline cursor-pointer"
                  >
                    <span>Jump to test view</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
